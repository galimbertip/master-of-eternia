/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: ai.js — avversario CPU (euristiche semplici, livello "Guerriero")
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const CARDS = MOE.CARDS;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  class CpuController {
    constructor(opts = {}) {
      this.delay = opts.delay != null ? opts.delay : 0;
    }

    async wait() { if (this.delay) await pause(this.delay); }

    value(g, u) {
      const s = g.stats(u);
      let v = s.atk + s.def;
      if (s.kw.has('volo')) v += 1;
      if (s.kw.has('travolgere')) v += 1;
      if (CARDS[u.cardId].legend) v += 3;
      if (u.cardId === 'adam' && !u.transformed) v += 4;
      return v;
    }

    // ---------------- scelte di base ----------------
    async keepHand(g, p, k) {
      if (k >= 1) return true;
      const cheap = p.hand.filter((h) => MOE.cmc(CARDS[h.id].costObj) <= 3 && CARDS[h.id].type !== 'luogo').length;
      return cheap >= 2;
    }

    async chooseBottom(g, p, k) {
      return p.hand.slice().sort((a, b) => MOE.cmc(CARDS[b.id].costObj) - MOE.cmc(CARDS[a.id].costObj)).slice(0, k);
    }

    async chooseVia(g, p, vie) {
      const have = {};
      for (const c of p.crystals) have[c.via] = (have[c.via] || 0) + 1;
      let best = vie[0], bestScore = -Infinity;
      for (const v of vie) {
        let need = 0;
        for (const h of p.hand) need = Math.max(need, CARDS[h.id].costObj.colors[v] || 0);
        let demand = 0;
        for (const h of p.hand) demand += CARDS[h.id].costObj.colors[v] || 0;
        const score = (need - (have[v] || 0)) * 10 + demand - (have[v] || 0);
        if (score > bestScore) { bestScore = score; best = v; }
      }
      return best;
    }

    async peekTop(g, p, top) {
      const c = CARDS[top.id];
      return MOE.cmc(c.costObj) > p.crystals.length + 2 || (c.type === 'luogo' && g.luogo && g.luogo.owner === p);
    }

    async orderCards(g, p, { cards }) {
      return cards.slice().sort((a, b) => MOE.cmc(CARDS[a.id].costObj) - MOE.cmc(CARDS[b.id].costObj));
    }

    async chooseDiscard(g, p) {
      return p.hand.slice().sort((a, b) => MOE.cmc(CARDS[b.id].costObj) - MOE.cmc(CARDS[a.id].costObj))[0];
    }

    async chooseMode(g, p, { modes }) {
      const o = g.opp(p);
      if (o.board.some((u) => g.stats(u).def <= 2)) return 'mostro';
      if (p.hand.length <= 2) return 'uomo';
      return 'robot';
    }

    async askCounter(g, p, spell) {
      return ['ombre', 'fulmine', 'potere'].includes(spell.id);
    }

    async answerShout(g, p, stake) {
      const o = g.opp(p);
      const myPow = p.board.reduce((s, u) => s + g.stats(u).atk, 0);
      const opPow = o.board.reduce((s, u) => s + g.stats(u).atk, 0);
      if (p.life <= 4 && opPow >= p.life && myPow < o.life) return false;
      return true;
    }

    // ---------------- bersagli ----------------
    async chooseTarget(g, p, req) {
      const o = g.opp(p);
      const opts = req.options || [];
      if (!opts.length) return null;
      const mine = opts.filter((u) => p.board.includes(u));
      const theirs = opts.filter((u) => o.board.includes(u));
      const byValue = (arr) => arr.slice().sort((a, b) => this.value(g, b) - this.value(g, a));
      switch (req.purpose) {
        case 'equip': {
          const pool = mine.length ? mine : opts;
          // preferisci Adam con la Spada, poi chi può attaccare, poi il più forte
          if (req.card && req.card.id === 'spada') {
            const adam = pool.find((u) => u.cardId === 'adam' && !u.transformed);
            if (adam) return adam;
          }
          if (req.card && req.card.grants && req.card.grants.includes('volo')) {
            const noFly = pool.filter((u) => !g.hasKw(u, 'volo'));
            if (noFly.length) return byValue(noFly)[0];
          }
          return byValue(pool)[0];
        }
        case 'damage':
        case 'corrupt': {
          const n = req.amount || 2;
          const pool = theirs.length ? theirs : [];
          const killable = pool.filter((u) => g.stats(u).def - u.damage <= n);
          if (killable.length) return byValue(killable)[0];
          return byValue(pool)[0] || null;
        }
        case 'bounce':
          return byValue(theirs)[0] || null;
        case 'copy':
          return byValue(opts)[0] || null;
        case 'buff':
        case 'pump':
        case 'shield': {
          const pool = mine;
          const fighting = pool.filter((u) => u.attacking || u.blocking);
          if (req.purpose === 'pump') {
            const adam = pool.find((u) => u.cardId === 'adam' && !u.transformed);
            if (adam) return adam;
          }
          return byValue(fighting.length ? fighting : pool)[0] || null;
        }
      }
      return opts[0];
    }

    async chooseOption(g, p, req) {
      const o = g.opp(p);
      const opts = req.options || [];
      if (!opts.length) return null;
      if (req.purpose === 'destroyEquip') {
        const enemy = opts.filter((x) => o.board.includes(x.unit));
        return enemy[0] || (req.optional ? null : opts[0]);
      }
      if (req.purpose === 'bolt') {
        const face = opts.find((x) => x.player);
        if (face && o.life <= 3) return face;
        const killable = opts.filter((x) => x.unit && o.board.includes(x.unit) && g.stats(x.unit).def - x.unit.damage <= 3);
        if (killable.length) {
          killable.sort((a, b) => this.value(g, b.unit) - this.value(g, a.unit));
          return killable[0];
        }
        return req.optional ? null : face;
      }
      return opts[0];
    }

    // ---------------- fase principale ----------------
    async mainPhase(g, p, phase) {
      let guard = 0;
      while (!g.over && guard++ < 25) {
        const acted = await this.bestAction(g, p, phase);
        if (!acted) break;
        await this.wait();
      }
      // grido se nettamente in vantaggio
      if (phase === 'main1' && g.canShout(p)) {
        const o = g.opp(p);
        const myPow = p.board.reduce((s, u) => s + g.stats(u).atk, 0);
        if ((p.life - o.life >= 8) || (o.life <= 6 && myPow >= o.life)) {
          await g.shout(p);
        }
      }
    }

    async bestAction(g, p, phase) {
      const o = g.opp(p);
      const hand = p.hand.filter((h) => g.canPlay(p, h, 'main'));

      // 1. trasforma Adam
      for (const u of p.board) {
        if (g.canTransformAdam(p, u) && phase === 'main1') { await g.transformAdam(p, u); return true; }
      }

      // 2. Luogo
      const luoghi = hand.filter((h) => CARDS[h.id].type === 'luogo');
      if (luoghi.length) {
        const legend = luoghi.find((h) => CARDS[h.id].legend);
        const cur = g.luogo;
        const want = legend && (!cur || cur.inst.id !== legend.id) ? legend
          : (!cur || cur.owner !== p) ? luoghi.find((h) => this.luogoGood(g, p, h.id)) : null;
        if (want && !(cur && cur.owner === p && CARDS[cur.inst.id].legend)) {
          if (await g.playCard(p, want, 'main')) return true;
        }
      }

      // 3. Magie di rimozione
      for (const h of hand) {
        const c = CARDS[h.id];
        if (c.id === 'ombre') {
          const kills = o.board.filter((u) => g.stats(u).def - u.damage <= 2).length;
          if (kills >= 2 || (kills >= 1 && o.board.length === 1)) { if (await g.playCard(p, h, 'main')) return true; }
        }
        if (c.id === 'fulmine') {
          const lethal = o.life <= 3;
          const target = o.board.some((u) => g.stats(u).def - u.damage <= 3 && this.value(g, u) >= 6);
          if (lethal || target) { if (await g.playCard(p, h, 'main')) return true; }
        }
      }

      // 4. Guerrieri, dal più caro
      const units = hand.filter((h) => CARDS[h.id].type === 'guerriero')
        .sort((a, b) => MOE.cmc(CARDS[b.id].costObj) - MOE.cmc(CARDS[a.id].costObj));
      for (const h of units) {
        if (h.id === 'faker' && !g.allUnits().some((u) => CARDS[u.cardId].faction === 'eroi')) continue;
        if (await g.playCard(p, h, 'main')) return true;
      }

      // 5. equipaggiamento
      const eq = hand.filter((h) => ['arma', 'mezzo'].includes(CARDS[h.id].type));
      for (const h of eq) { if (await g.playCard(p, h, 'main')) return true; }
      for (const e of p.armeria.slice()) { if (await g.reEquip(p, e)) return true; }

      return false;
    }

    luogoGood(g, p, id) {
      const o = g.opp(p);
      if (id === 'valle') return o.board.filter((u) => g.stats(u).def <= 2).length > p.board.filter((u) => g.stats(u).def <= 2).length;
      if (id === 'palazzo') return p.board.filter((u) => MOE.cmc(CARDS[u.cardId].costObj) <= 2).length >= 2;
      return true;
    }

    // ---------------- combattimento ----------------
    async declareAttackers(g, p, candidates) {
      await this.wait();
      const o = g.opp(p);
      const blockers = o.board.filter((b) => !b.exhausted);
      const totalPow = candidates.reduce((s, u) => s + g.stats(u).atk, 0);
      // attacco totale se letale anche con blocchi
      const sorted = candidates.slice().sort((a, b) => g.stats(b).atk - g.stats(a).atk);
      const unblockedEstimate = sorted.slice(blockers.length).reduce((s, u) => s + g.stats(u).atk, 0);
      if (unblockedEstimate >= o.life || (blockers.length === 0 && totalPow > 0)) return candidates;

      const out = [];
      for (const a of candidates) {
        const sa = g.stats(a);
        if (sa.atk <= 0) continue;
        const able = blockers.filter((b) => g.canBlock(b, a));
        if (!able.length) { out.push(a); continue; }
        const killers = able.filter((b) => g.stats(b).atk >= sa.def);
        if (!killers.length) { out.push(a); continue; }
        // attacca se ogni possibile killer muore nello scambio e vale almeno quanto noi
        const goodTrade = killers.every((b) => sa.atk >= g.stats(b).def && this.value(g, b) >= this.value(g, a));
        if (goodTrade) out.push(a);
      }
      return out;
    }

    async declareBlocks(g, p, attackers, possible) {
      await this.wait();
      const blocks = [];
      const used = new Set();
      const sorted = attackers.slice().sort((a, b) => g.stats(b).atk - g.stats(a).atk);
      let incoming = sorted.reduce((s, a) => s + g.stats(a).atk, 0);

      for (const a of sorted) {
        const sa = g.stats(a);
        const able = (possible.get(a) || []).filter((b) => !used.has(b));
        if (!able.length) continue;
        // 1. blocco che uccide e sopravvive
        let pick = able.find((b) => g.stats(b).atk >= sa.def && g.stats(b).def > sa.atk);
        // 2. blocco che sopravvive
        if (!pick) pick = able.find((b) => g.stats(b).def > sa.atk);
        // 3. scambio favorevole
        if (!pick) pick = able.find((b) => g.stats(b).atk >= sa.def && this.value(g, b) < this.value(g, a));
        // 4. blocco disperato se il danno è letale
        if (!pick && incoming >= p.life) {
          pick = able.slice().sort((x, y) => this.value(g, x) - this.value(g, y))[0];
        }
        if (pick) {
          used.add(pick);
          blocks.push({ blocker: pick, attacker: a });
          if (!sa.kw.has('travolgere')) incoming -= sa.atk;
        }
      }
      return blocks;
    }

    async respond(g, p) {
      await this.wait();
      let guard = 0;
      while (!g.over && guard++ < 4) {
        let acted = false;
        // trasforma Adam se è in combattimento
        for (const u of p.board) {
          if ((u.attacking || u.blocking) && g.canTransformAdam(p, u)) { await g.transformAdam(p, u); acted = true; break; }
        }
        if (acted) continue;
        const threatened = this.threatenedUnits(g, p);
        // Maga
        const maga = p.board.find((u) => g.canMagaShield(p, u));
        if (maga && threatened.length) { await g.magaShield(p, maga); continue; }
        // Per il potere
        const pot = p.hand.find((h) => h.id === 'potere' && g.canPlay(p, h, 'response'));
        if (pot && threatened.length) { await g.playCard(p, pot, 'response'); continue; }
        // Fulmine su un nemico in combattimento
        const bolt = p.hand.find((h) => h.id === 'fulmine' && g.canPlay(p, h, 'response'));
        if (bolt) {
          const o = g.opp(p);
          const target = o.board.find((u) => (u.attacking || u.blocking) && g.stats(u).def - u.damage <= 3 && this.value(g, u) >= 5);
          if (target || o.life <= 3) { await g.playCard(p, bolt, 'response'); continue; }
        }
        break;
      }
    }

    threatenedUnits(g, p) {
      if (!g.combat) return [];
      const out = [];
      for (const [a, bs] of g.combat.blocks) {
        if (p.board.includes(a)) {
          const dmg = bs.reduce((s, b) => s + g.stats(b).atk, 0);
          if (dmg >= g.stats(a).def - a.damage) out.push(a);
        } else {
          const sa = g.stats(a);
          for (const b of bs) if (p.board.includes(b) && sa.atk >= g.stats(b).def - b.damage) out.push(b);
        }
      }
      return out;
    }
  }

  MOE.CpuController = CpuController;
})(globalThis.MOE = globalThis.MOE || {});
