/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: engine.js — regole del duello (regolamento v0.2.0)
 *  Il motore non tocca il DOM: parla con due "controller"
 *  (umano = interfaccia, CPU = ai.js) tramite promesse.
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const CARDS = MOE.CARDS;
  const MAX_CRYSTALS = 10;
  const MAX_HAND = 7;
  const MAX_BOARD = 7;
  const START_LIFE = 20;

  class GameOver extends Error {
    constructor(winner, reason) { super(reason); this.winner = winner; this.reason = reason; }
  }

  let uidSeq = 1;
  const nextUid = () => uidSeq++;

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function buildDeck(deckDef) {
    const cards = [];
    for (const id in deckDef.list) {
      for (let i = 0; i < deckDef.list[id]; i++) cards.push({ uid: nextUid(), id });
    }
    return shuffle(cards);
  }

  class Game {
    /**
     * @param {object} opts
     *  decks: [deckDef0, deckDef1]
     *  controllers: [ctrl0, ctrl1]
     *  names: [n0, n1]
     *  onUpdate(game) facoltativo
     */
    constructor(opts) {
      this.controllers = opts.controllers;
      this.onUpdate = opts.onUpdate || function () {};
      this.onLog = opts.onLog || function () {};
      this.players = [0, 1].map((i) => {
        const d = opts.decks[i];
        return {
          index: i,
          name: opts.names ? opts.names[i] : 'Giocatore ' + (i + 1),
          faction: d.faction,
          vie: d.vie.slice(),
          deckName: d.name,
          life: START_LIFE,
          deck: buildDeck(d),
          hand: [],
          grave: [],
          armeria: [], // Armi/Mezzi rimasti senza Guerriero
          board: [],
          crystals: [],
          lockNext: 0,
          shoutUsed: false,
          mulligans: 0
        };
      });
      this.luogo = null; // {inst, owner, counters}
      this.turn = 0;
      this.active = 0;
      this.phase = 'setup';
      this.stake = 1;
      this.firstPlayer = 0;
      this.over = false;
      this.result = null;
      this.combat = null;
      this.logLines = [];
    }

    // ---------------------------------------------------------
    // utilità
    // ---------------------------------------------------------
    opp(p) { return this.players[1 - p.index]; }
    ctrl(p) { return this.controllers[p.index]; }
    card(x) { return CARDS[x.id || x.cardId || x]; }

    log(msg) {
      this.logLines.push(msg);
      if (this.logLines.length > 200) this.logLines.shift();
      this.onLog(msg);
    }

    update() { this.onUpdate(this); }

    allUnits() { return this.players[0].board.concat(this.players[1].board); }
    ownerOf(u) { return this.players[0].board.includes(u) ? this.players[0] : this.players[1]; }

    unitName(u) {
      const c = CARDS[u.cardId];
      return u.transformed && c.back ? c.back.name : c.name;
    }

    isHeMan(u) { return u.cardId === 'adam' && u.transformed; }
    controls(p, pred) { return p.board.some(pred); }

    unitFaction(u) { return CARDS[u.cardId].faction; }
    unitVia(u) { return CARDS[u.cardId].mainVia; }

    luogoId() { return this.luogo ? this.luogo.inst.id : null; }
    waterInPlay() { return !!(this.luogo && CARDS[this.luogo.inst.id].water); }

    // ---------------------------------------------------------
    // statistiche calcolate (base + equip + costanti + luogo + temp)
    // ---------------------------------------------------------
    stats(u) {
      const c = CARDS[u.cardId];
      const face = u.transformed && c.back ? c.back : c;
      let atk = face.atk, def = face.def;
      if (u.copy) { atk = u.copy.atk; def = u.copy.def; }
      const kw = new Set(face.kw || c.kw || []);
      if (u.transformed && c.back) for (const k of c.kw) if (k !== 'carica') kw.add(k);
      atk += u.permAtk || 0; def += u.permDef || 0;

      const lid = this.luogoId();
      for (const e of u.equips) {
        const ec = CARDS[e.id];
        atk += ec.atk || 0; def += ec.def || 0;
        if (ec.grants) for (const g of ec.grants) kw.add(g);
        if (lid === 'foresta' && ec.type === 'mezzo') { atk += 1; def += 1; }
      }

      const owner = this.ownerOf(u);
      const enemy = this.opp(owner);
      const fac = c.faction;

      for (const s of owner.board) {
        if (s === u) continue;
        if (this.isHeMan(s) && fac === 'eroi') { atk += 1; def += 1; }
        if (s.cardId === 'beastman' && c.mainVia === 'B') atk += 1;
        if (s.cardId === 'randor') { def += 1; kw.add('vigilanza'); }
        if (s.cardId === 'panthor' && s.transformed && u.cardId === 'skeletor') atk += 2;
        if (s.cardId === 'cringer' && s.transformed && this.isHeMan(u) && s.attacking && u.attacking) atk += 2;
      }
      for (const s of enemy.board) {
        if (s.cardId === 'skeletor') { atk -= 1; def -= 1; }
      }
      if (kw.has('squadra')) {
        const allies = owner.board.filter((x) => x !== u && CARDS[x.cardId].faction === fac).length;
        if (allies >= 2) { atk += 1; def += 1; }
      }
      if (lid === 'castello' && fac === 'eroi') def += 1;
      if (lid === 'snakemtn' && fac === 'malvagi') atk += 1;
      if (lid === 'palazzo' && MOE.cmc(c.costObj) <= 2) { atk += 1; def += 1; }
      if (lid === 'palude' && !kw.has('volo')) atk -= 1;
      if (u.cardId === 'merman' && this.waterInPlay()) atk += 2;

      atk += u.tmpAtk || 0; def += u.tmpDef || 0;
      return { atk: Math.max(0, atk), def, kw };
    }

    hasKw(u, k) { return this.stats(u).kw.has(k); }

    // ---------------------------------------------------------
    // costi e Cristalli
    // ---------------------------------------------------------
    costFor(p, card) {
      const base = card.costObj;
      const cost = { generic: base.generic, colors: Object.assign({}, base.colors) };
      if (card.type === 'arma' || card.type === 'mezzo') {
        const n = p.board.filter((u) => u.cardId === 'manatarms').length;
        cost.generic = Math.max(0, cost.generic - n);
      }
      if ((card.type === 'magia' || card.type === 'rapida') && this.luogoId() === 'lago') cost.generic += 1;
      return cost;
    }

    readyCrystals(p) { return p.crystals.filter((c) => !c.exhausted); }

    canPay(p, cost) {
      const ready = this.readyCrystals(p);
      const counts = {};
      for (const c of ready) counts[c.via] = (counts[c.via] || 0) + 1;
      let used = 0;
      for (const v in cost.colors) {
        if ((counts[v] || 0) < cost.colors[v]) return false;
        used += cost.colors[v];
      }
      return ready.length - used >= cost.generic;
    }

    pay(p, cost) {
      if (!this.canPay(p, cost)) return false;
      const ready = this.readyCrystals(p);
      for (const v in cost.colors) {
        let need = cost.colors[v];
        for (const c of ready) {
          if (need === 0) break;
          if (!c.exhausted && c.via === v) { c.exhausted = true; need--; }
        }
      }
      // generico: usa prima i Cristalli della Via meno richiesta dalla mano
      const demand = {};
      for (const h of p.hand) {
        const co = CARDS[h.id].costObj.colors;
        for (const v in co) demand[v] = (demand[v] || 0) + co[v];
      }
      let need = cost.generic;
      const rest = ready.filter((c) => !c.exhausted).sort((a, b) => (demand[a.via] || 0) - (demand[b.via] || 0));
      for (const c of rest) {
        if (need === 0) break;
        c.exhausted = true; need--;
      }
      return true;
    }

    // ---------------------------------------------------------
    // pesca / mazzo
    // ---------------------------------------------------------
    draw(p, n = 1) {
      for (let i = 0; i < n; i++) {
        if (p.deck.length === 0) {
          this.endGame(this.opp(p), p.name + ' deve pescare ma il mazzo è vuoto');
        }
        p.hand.push(p.deck.shift());
      }
    }

    // ---------------------------------------------------------
    // fine partita
    // ---------------------------------------------------------
    endGame(winner, reason, stakeOverride) {
      if (this.over) throw new GameOver(this.result.winner, this.result.reason);
      this.over = true;
      const stake = stakeOverride != null ? stakeOverride : this.stake;
      this.result = { winner: winner.index, reason, stake };
      this.log('🏆 ' + winner.name + ' vince: ' + reason);
      this.update();
      throw new GameOver(winner.index, reason);
    }

    checkWin() {
      for (const p of this.players) {
        if (p.life <= 0) this.endGame(this.opp(p), p.name + ' è a 0 punti vita');
      }
      if (this.luogo) {
        const id = this.luogo.inst.id;
        if (id === 'castello' && this.luogo.counters >= 4) this.endGame(this.luogo.owner, 'quattro segnalini Assedio al Castello Grayskull');
        if (id === 'snakemtn' && this.luogo.counters >= 3) this.endGame(this.luogo.owner, 'tre segnalini Conquista a Snake Mountain');
      }
    }

    // ---------------------------------------------------------
    // stato: morti e trasformazioni automatiche
    // ---------------------------------------------------------
    checkState() {
      let changed = true;
      let guard = 0;
      while (changed && guard++ < 20) {
        changed = false;
        // trasformazioni gratuite
        for (const p of this.players) {
          for (const u of p.board) {
            if (u.transformed) continue;
            if (u.cardId === 'cringer' && this.controls(p, (x) => this.isHeMan(x))) {
              this.transform(u, true); changed = true;
            } else if (u.cardId === 'panthor' && this.controls(p, (x) => x.cardId === 'skeletor')) {
              this.transform(u, true); changed = true;
            } else if (u.cardId === 'adam' && u.equips.some((e) => e.id === 'spada')) {
              this.transform(u, true); changed = true;
            }
          }
        }
        // morti
        for (const p of this.players) {
          const dead = p.board.filter((u) => {
            const s = this.stats(u);
            return s.def <= 0 || u.damage >= s.def;
          });
          for (const u of dead) { this.killUnit(u, false); changed = true; }
        }
      }
      this.checkWin();
    }

    transform(u, free) {
      u.transformed = true;
      if (u.cardId === 'adam') this.log('⚡ "Per il potere di Grayskull!" Adam diventa He-Man' + (free ? '' : ''));
      else this.log('✨ ' + CARDS[u.cardId].name + ' diventa ' + CARDS[u.cardId].back.name);
    }

    killUnit(u, silent) {
      const p = this.ownerOf(u);
      const i = p.board.indexOf(u);
      if (i < 0) return;
      p.board.splice(i, 1);
      for (const e of u.equips) p.armeria.push(e);
      p.grave.push(u.inst);
      if (!silent) this.log('💀 ' + this.unitName(u) + ' muore');
    }

    bounceUnit(u) {
      const p = this.ownerOf(u);
      const i = p.board.indexOf(u);
      if (i < 0) return;
      p.board.splice(i, 1);
      for (const e of u.equips) p.armeria.push(e);
      if (p.hand.length < 10) p.hand.push(u.inst); else p.grave.push(u.inst);
      this.log('↩️ ' + this.unitName(u) + ' torna in mano');
    }

    // ---------------------------------------------------------
    // azioni giocabili
    // ---------------------------------------------------------
    /** carta giocabile ora? timing: 'main' | 'response' */
    canPlay(p, inst, timing) {
      if (this.over) return false;
      const c = CARDS[inst.id];
      if (!p.hand.includes(inst)) return false;
      if (c.responseOnly) return false;
      if (timing !== 'main' && c.type !== 'rapida') return false;
      if (c.type === 'guerriero' && p.board.length >= MAX_BOARD) return false;
      if ((c.type === 'arma' || c.type === 'mezzo') && p.board.length === 0) return false;
      if (c.id === 'potere' && p.board.length === 0) return false;
      return this.canPay(p, this.costFor(p, c));
    }

    canTransformAdam(p, u) {
      return !this.over && u.cardId === 'adam' && !u.transformed && p.board.includes(u) && this.canPay(p, MOE.parseCost('3G'));
    }

    canMagaShield(p, u) {
      return !this.over && u.cardId === 'maga' && p.board.includes(u) && !u.exhausted;
    }

    canReEquip(p, e) {
      return !this.over && p.armeria.includes(e) && p.board.length > 0 && this.canPay(p, { generic: CARDS[e.id].equip || 0, colors: {} });
    }

    async playCard(p, inst, timing) {
      if (!this.canPlay(p, inst, timing)) return false;
      const c = CARDS[inst.id];
      const ctrl = this.ctrl(p);
      const cost = this.costFor(p, c);

      if (c.type === 'guerriero') {
        this.pay(p, cost);
        this.removeFromHand(p, inst);
        const u = {
          uid: nextUid(), cardId: c.id, inst, damage: 0, exhausted: false,
          summonSick: !c.kw.includes('carica'), equips: [], transformed: false,
          tmpAtk: 0, tmpDef: 0, permAtk: 0, permDef: 0, shield: 0, attacking: false
        };
        p.board.push(u);
        this.log('🃏 ' + p.name + ' schiera ' + c.name);
        this.update();
        await this.onEnter(p, u);
      } else if (c.type === 'arma' || c.type === 'mezzo') {
        const t = await ctrl.chooseTarget(this, p, { purpose: 'equip', card: c, options: p.board.slice(), optional: true,
          prompt: 'Su quale Guerriero attacchi ' + c.name + '?' });
        if (!t || !p.board.includes(t)) return false;
        this.pay(p, cost);
        this.removeFromHand(p, inst);
        t.equips.push(inst);
        this.log('🗡️ ' + p.name + ' equipaggia ' + c.name + ' su ' + this.unitName(t));
        if (c.id === 'roton') await this.destroyEquip(p, 'mezzo');
      } else if (c.type === 'magia' || c.type === 'rapida') {
        const plan = await this.chooseSpellTargets(p, c);
        if (!plan) return false;
        this.pay(p, cost);
        this.removeFromHand(p, inst);
        this.log('🔮 ' + p.name + ' lancia ' + c.name);
        this.update();
        const countered = await this.offerCounter(this.opp(p), c);
        p.grave.push(inst);
        if (!countered) await this.resolveSpell(p, c, plan);
      } else if (c.type === 'luogo') {
        this.pay(p, cost);
        this.removeFromHand(p, inst);
        if (this.luogo) {
          this.luogo.owner.grave.push(this.luogo.inst);
          this.log('🏚️ ' + CARDS[this.luogo.inst.id].name + ' lascia il campo');
        }
        this.luogo = { inst, owner: p, counters: 0 };
        this.log('🏰 ' + p.name + ' porta la battaglia a ' + c.name);
      }
      this.checkState();
      this.update();
      return true;
    }

    removeFromHand(p, inst) {
      const i = p.hand.indexOf(inst);
      if (i >= 0) p.hand.splice(i, 1);
    }

    async transformAdam(p, u) {
      if (!this.canTransformAdam(p, u)) return false;
      this.pay(p, MOE.parseCost('3G'));
      this.transform(u, false);
      this.checkState();
      this.update();
      return true;
    }

    async magaShield(p, u) {
      if (!this.canMagaShield(p, u)) return false;
      const t = await this.ctrl(p).chooseTarget(this, p, { purpose: 'shield', options: p.board.slice(), optional: true,
        prompt: 'Quale tuo Guerriero protegge La Maga?' });
      if (!t) return false;
      u.exhausted = true;
      t.shield = (t.shield || 0) + 1;
      this.log('🛡️ La Maga protegge ' + this.unitName(t));
      this.update();
      return true;
    }

    async reEquip(p, e) {
      if (!this.canReEquip(p, e)) return false;
      const t = await this.ctrl(p).chooseTarget(this, p, { purpose: 'equip', card: CARDS[e.id], options: p.board.slice(), optional: true,
        prompt: 'Su quale Guerriero sposti ' + CARDS[e.id].name + '?' });
      if (!t) return false;
      this.pay(p, { generic: CARDS[e.id].equip || 0, colors: {} });
      p.armeria.splice(p.armeria.indexOf(e), 1);
      t.equips.push(e);
      this.log('🗡️ ' + p.name + ' riequipaggia ' + CARDS[e.id].name + ' su ' + this.unitName(t));
      this.checkState();
      this.update();
      return true;
    }

    // ---------------------------------------------------------
    // effetti di Entrata
    // ---------------------------------------------------------
    async onEnter(p, u) {
      const o = this.opp(p);
      const ctrl = this.ctrl(p);
      switch (u.cardId) {
        case 'orko': {
          const r = Math.floor(Math.random() * 3);
          if (r === 0) { this.log('🎩 Orko: pesca 1'); this.draw(p, 1); }
          else if (r === 1) {
            const opts = this.allUnits();
            this.log('🎩 Orko: 2 danni a un Guerriero');
            const t = await ctrl.chooseTarget(this, p, { purpose: 'damage', amount: 2, options: opts, prompt: 'Orko: a chi infliggi 2 danni?' });
            if (t) this.dealDamage(t, 2);
          } else {
            this.log('🎩 Orko: +2/+2 a un tuo Guerriero');
            const t = await ctrl.chooseTarget(this, p, { purpose: 'buff', options: p.board.slice(), prompt: 'Orko: chi riceve +2/+2?' });
            if (t) { t.tmpAtk += 2; t.tmpDef += 2; }
          }
          break;
        }
        case 'manefaces': {
          const mode = await ctrl.chooseMode(this, p, {
            prompt: 'Man-E-Faces: scegli la faccia',
            modes: [{ id: 'uomo', label: 'Uomo: pesca 1' }, { id: 'robot', label: 'Robot: +2/+2' }, { id: 'mostro', label: 'Mostro: Corruzione 2' }]
          });
          if (mode === 'uomo') this.draw(p, 1);
          else if (mode === 'robot') { u.permAtk += 2; u.permDef += 2; }
          else {
            const t = await ctrl.chooseTarget(this, p, { purpose: 'corrupt', amount: 2, options: o.board.slice(), prompt: 'Corruzione 2 su chi?' });
            if (t) this.corrupt(t, 2);
          }
          break;
        }
        case 'evillyn': {
          const t = await ctrl.chooseTarget(this, p, { purpose: 'corrupt', amount: 3, options: o.board.slice(), prompt: 'Evil-Lyn: Corruzione 3 su chi?' });
          if (t) this.corrupt(t, 3);
          break;
        }
        case 'trapjaw':
          await this.destroyEquip(p, 'any');
          break;
        case 'faker': {
          const heroes = this.allUnits().filter((x) => CARDS[x.cardId].faction === 'eroi');
          const t = await ctrl.chooseTarget(this, p, { purpose: 'copy', options: heroes, prompt: 'Faker: quale Eroe copi?' });
          if (t) {
            const c = CARDS[t.cardId];
            const face = t.transformed && c.back ? c.back : c;
            u.copy = { atk: face.atk, def: face.def };
            this.log('🎭 Faker copia ' + this.unitName(t) + ' (' + face.atk + '/' + face.def + ')');
          } else {
            this.log('🎭 Faker non trova Eroi da copiare');
          }
          break;
        }
        case 'whiplash': {
          const t = await ctrl.chooseTarget(this, p, { purpose: 'bounce', options: o.board.slice(), prompt: 'Whiplash: quale Guerriero rimandi in mano?' });
          if (t) this.bounceUnit(t);
          break;
        }
        case 'triklops': {
          const top = p.deck.slice(0, 3);
          if (top.length) {
            const order = await ctrl.orderCards(this, p, { cards: top, prompt: 'Tri-Klops: scegli l\'ordine (la prima toccata va in cima)' });
            p.deck.splice(0, top.length, ...order);
            this.log('👁️ Tri-Klops riordina le prime ' + top.length + ' carte');
          }
          break;
        }
        case 'clawful':
          o.lockNext += 1;
          this.log('🦀 Clawful blocca un Cristallo di ' + o.name);
          break;
      }
      this.checkState();
      this.update();
    }

    async destroyEquip(p, kind) {
      const o = this.opp(p);
      const opts = [];
      for (const pl of [o, p]) {
        for (const u of pl.board) {
          for (const e of u.equips) {
            const t = CARDS[e.id].type;
            if (kind === 'any' || t === kind) opts.push({ unit: u, equip: e, label: CARDS[e.id].name + ' (su ' + this.unitName(u) + ')' });
          }
        }
      }
      if (!opts.length) return;
      const t = await this.ctrl(p).chooseOption(this, p, { purpose: 'destroyEquip', options: opts, optional: false,
        prompt: 'Quale ' + (kind === 'mezzo' ? 'Mezzo' : 'Arma o Mezzo') + ' distruggi?' });
      if (!t) return;
      const i = t.unit.equips.indexOf(t.equip);
      if (i >= 0) {
        t.unit.equips.splice(i, 1);
        this.ownerOf(t.unit).grave.push(t.equip);
        this.log('💥 Distrutto ' + CARDS[t.equip.id].name);
      }
      this.checkState();
    }

    corrupt(u, n) {
      u.tmpAtk -= n; u.tmpDef -= n;
      this.log('☠️ Corruzione ' + n + ' su ' + this.unitName(u));
    }

    dealDamage(u, n) {
      if (u.shield > 0) { u.shield--; this.log('🛡️ Danno prevenuto su ' + this.unitName(u)); return 0; }
      u.damage += n;
      return n;
    }

    // ---------------------------------------------------------
    // Magie
    // ---------------------------------------------------------
    async chooseSpellTargets(p, c) {
      const ctrl = this.ctrl(p);
      const o = this.opp(p);
      switch (c.id) {
        case 'fulmine': {
          const opts = this.allUnits().map((u) => ({ unit: u, label: this.unitName(u) }));
          opts.unshift({ player: o, label: o.name + ' (giocatore)' });
          const t = await ctrl.chooseOption(this, p, { purpose: 'bolt', amount: 3, options: opts, optional: true, prompt: 'Fulmine Oscuro: 3 danni a chi?' });
          return t || null;
        }
        case 'potere': {
          const t = await ctrl.chooseTarget(this, p, { purpose: 'pump', options: p.board.slice(), optional: true, prompt: 'Quale tuo Guerriero riceve il potere di Grayskull?' });
          return t ? { unit: t } : null;
        }
        case 'ombre':
          return { all: true };
      }
      return {};
    }

    async offerCounter(o, spellCard) {
      const inst = o.hand.find((h) => h.id === 'incanto');
      if (!inst) return false;
      const cost = this.costFor(o, CARDS.incanto);
      if (!this.canPay(o, cost)) return false;
      const yes = await this.ctrl(o).askCounter(this, o, spellCard);
      if (!yes) return false;
      this.pay(o, cost);
      this.removeFromHand(o, inst);
      o.grave.push(inst);
      this.log('🚫 ' + o.name + ' annulla ' + spellCard.name + ' con Incanto Respinto');
      return true;
    }

    async resolveSpell(p, c, plan) {
      const o = this.opp(p);
      switch (c.id) {
        case 'fulmine':
          if (plan.player) { plan.player.life -= 3; this.log('⚡ 3 danni a ' + plan.player.name); }
          else if (plan.unit && this.allUnits().includes(plan.unit)) { this.dealDamage(plan.unit, 3); this.log('⚡ 3 danni a ' + this.unitName(plan.unit)); }
          break;
        case 'potere':
          if (plan.unit && p.board.includes(plan.unit)) {
            plan.unit.tmpAtk += 3; plan.unit.tmpDef += 3;
            if (plan.unit.cardId === 'adam' && !plan.unit.transformed) this.transform(plan.unit, true);
            this.log('✨ ' + this.unitName(plan.unit) + ' +3/+3');
          }
          this.checkState();
          if (!p.shoutUsed) await this.shout(p);
          break;
        case 'ombre':
          for (const u of o.board) { u.tmpAtk -= 2; u.tmpDef -= 2; }
          this.log('🌑 Tutti i Guerrieri di ' + o.name + ' -2/-2');
          break;
      }
      this.checkState();
    }

    // ---------------------------------------------------------
    // il grido "Per il potere di Grayskull!"
    // ---------------------------------------------------------
    canShout(p) { return !this.over && !p.shoutUsed && this.stake < 4; }

    async shout(p) {
      if (!this.canShout(p)) return false;
      p.shoutUsed = true;
      const before = this.stake;
      this.stake = Math.min(4, this.stake * 2);
      this.log('📣 ' + p.name + ' grida "Per il potere di Grayskull!" La posta sale a ' + this.stake + ' Gloria');
      this.update();
      const o = this.opp(p);
      const accept = await this.ctrl(o).answerShout(this, o, this.stake);
      if (!accept) {
        this.log('🏳️ ' + o.name + ' si ritira');
        this.endGame(p, o.name + ' si è ritirato dopo il grido', before);
      }
      this.log('⚔️ ' + o.name + ' accetta la sfida');
      this.update();
      return true;
    }

    surrender(p) {
      if (this.over) return;
      this.log('🏳️ ' + p.name + ' si arrende');
      this.endGame(this.opp(p), p.name + ' si è arreso');
    }

    // ---------------------------------------------------------
    // combattimento
    // ---------------------------------------------------------
    canAttack(u) {
      return !u.exhausted && (!u.summonSick || this.hasKw(u, 'carica'));
    }

    canBlock(blocker, attacker) {
      if (blocker.exhausted) return false;
      if (this.hasKw(attacker, 'volo') && !this.hasKw(blocker, 'volo')) return false;
      return true;
    }

    async runCombat(p) {
      const o = this.opp(p);
      const candidates = p.board.filter((u) => this.canAttack(u));
      if (!candidates.length) return;
      this.phase = 'attacco';
      this.update();
      let attackers = await this.ctrl(p).declareAttackers(this, p, candidates);
      attackers = (attackers || []).filter((u) => candidates.includes(u) && p.board.includes(u));
      if (!attackers.length) return;
      for (const a of attackers) {
        a.attacking = true;
        if (!this.hasKw(a, 'vigilanza')) a.exhausted = true;
      }
      this.log('⚔️ ' + p.name + ' attacca con ' + attackers.map((a) => this.unitName(a)).join(', '));
      this.combat = { attackers, blocks: new Map() };
      this.phase = 'blocco';
      this.update();

      const possible = new Map();
      for (const a of attackers) possible.set(a, o.board.filter((b) => this.canBlock(b, a)));
      const blocks = (await this.ctrl(o).declareBlocks(this, o, attackers, possible)) || [];
      const used = new Set();
      for (const bl of blocks) {
        const { blocker, attacker } = bl;
        if (!attackers.includes(attacker) || used.has(blocker) || !o.board.includes(blocker)) continue;
        if (!this.canBlock(blocker, attacker)) continue;
        used.add(blocker);
        if (!this.combat.blocks.has(attacker)) this.combat.blocks.set(attacker, []);
        this.combat.blocks.get(attacker).push(blocker);
        blocker.blocking = true;
      }
      for (const [a, bs] of this.combat.blocks) {
        this.log('🛡️ ' + bs.map((b) => this.unitName(b)).join(' + ') + ' blocca ' + this.unitName(a));
      }
      this.update();

      // finestre di risposta: prima chi difende, poi chi attacca
      this.phase = 'risposta';
      await this.responseWindow(o);
      await this.responseWindow(p);

      // danni
      this.phase = 'danni';
      this.resolveDamage(p, o);
      for (const u of this.allUnits()) { u.attacking = false; u.blocking = false; }
      this.combat = null;
      this.checkState();
      this.update();
    }

    async responseWindow(p) {
      if (this.over) return;
      if (!this.hasResponse(p)) return;
      this.responder = p.index;
      this.update();
      await this.ctrl(p).respond(this, p);
      this.responder = null;
      this.checkState();
      this.update();
    }

    hasResponse(p) {
      if (p.hand.some((h) => this.canPlay(p, h, 'response'))) return true;
      if (p.board.some((u) => this.canTransformAdam(p, u) || this.canMagaShield(p, u))) return true;
      return false;
    }

    resolveDamage(p, o) {
      const atks = this.combat.attackers.filter((a) => p.board.includes(a));
      const pending = []; // {unit, n, source}
      let toPlayer = 0;
      for (const a of atks) {
        const sa = this.stats(a);
        const bs = (this.combat.blocks.get(a) || []).filter((b) => o.board.includes(b));
        const wasBlocked = this.combat.blocks.has(a);
        if (!wasBlocked) { toPlayer += sa.atk; continue; }
        let left = sa.atk;
        for (const b of bs) {
          const sb = this.stats(b);
          const lethal = Math.max(0, sb.def - b.damage);
          const d = Math.min(left, lethal);
          if (d > 0) pending.push({ unit: b, n: d, source: a });
          left -= d;
          pending.push({ unit: a, n: sb.atk, source: b });
        }
        if (left > 0) {
          if (bs.length && !sa.kw.has('travolgere')) pending.push({ unit: bs[bs.length - 1], n: left, source: a });
          else if (sa.kw.has('travolgere') || !bs.length) {
            if (sa.kw.has('travolgere')) toPlayer += left;
          }
        }
      }
      for (const d of pending) {
        if (d.n <= 0) continue;
        const dealt = this.dealDamage(d.unit, d.n);
        if (dealt > 0 && d.source.equips.some((e) => e.id === 'havoc')) {
          d.unit.tmpAtk -= 1; d.unit.tmpDef -= 1;
        }
      }
      if (toPlayer > 0) {
        o.life -= toPlayer;
        this.log('💥 ' + o.name + ' subisce ' + toPlayer + ' danni (' + o.life + ' PV)');
      }
    }

    // ---------------------------------------------------------
    // turno
    // ---------------------------------------------------------
    async runTurn(p) {
      this.turn++;
      this.active = p.index;
      const o = this.opp(p);
      const ctrl = this.ctrl(p);
      this.log('— Turno ' + this.turn + ': ' + p.name + ' —');

      // 1. Ripristino
      this.phase = 'ripristino';
      for (const c of p.crystals) c.exhausted = false;
      for (const u of p.board) { u.exhausted = false; u.summonSick = false; }
      if (p.lockNext > 0) {
        let n = p.lockNext;
        for (const c of p.crystals) { if (n === 0) break; c.exhausted = true; n--; }
        p.lockNext = 0;
      }

      // inizio turno: Luoghi
      if (this.luogo && this.luogo.owner === p) {
        const id = this.luogo.inst.id;
        if (id === 'castello' && p.board.length > o.board.length) {
          this.luogo.counters++;
          this.log('🏰 Segnalino Assedio ' + this.luogo.counters + '/4');
        }
        if (id === 'snakemtn' && o.life <= 10) {
          this.luogo.counters++;
          this.log('🐍 Segnalino Conquista ' + this.luogo.counters + '/3');
        }
        this.checkWin();
      }
      if (this.luogoId() === 'pointdread' && p.deck.length) {
        const top = p.deck[0];
        const bottom = await ctrl.peekTop(this, p, top);
        if (bottom) { p.deck.push(p.deck.shift()); this.log('🗼 ' + p.name + ' mette in fondo la prima carta'); }
      }

      // 2. Pesca
      this.phase = 'pesca';
      if (!(this.turn === 1)) this.draw(p, 1);

      // 3. Cristallo
      this.phase = 'cristallo';
      if (p.crystals.length < MAX_CRYSTALS) {
        this.update();
        const via = await ctrl.chooseVia(this, p, p.vie.slice());
        const v = p.vie.includes(via) ? via : p.vie[0];
        p.crystals.push({ via: v, exhausted: false });
      }
      this.update();

      // 4. Fase principale
      this.phase = 'main1';
      this.update();
      await ctrl.mainPhase(this, p, 'main1');
      this.checkState();

      // 5. Combattimento
      await this.runCombat(p);

      // 6. Seconda fase principale
      if (!this.over) {
        this.phase = 'main2';
        this.update();
        await ctrl.mainPhase(this, p, 'main2');
        this.checkState();
      }

      // 7. Fine turno
      this.phase = 'fine';
      if (this.luogoId() === 'valle') {
        const victims = this.allUnits().filter((u) => this.stats(u).def <= 1);
        for (const u of victims) this.killUnit(u);
        if (victims.length) this.log('🌋 La Valle del Terrore reclama ' + victims.length + ' Guerrieri');
      }
      for (const u of this.allUnits()) { u.damage = 0; u.tmpAtk = 0; u.tmpDef = 0; u.shield = 0; }
      this.checkState();
      while (p.hand.length > MAX_HAND) {
        const d = await ctrl.chooseDiscard(this, p);
        const inst = p.hand.includes(d) ? d : p.hand[p.hand.length - 1];
        this.removeFromHand(p, inst);
        p.grave.push(inst);
        this.log('🗑️ ' + p.name + ' scarta ' + CARDS[inst.id].name);
      }
      this.update();
    }

    async mulligan(p) {
      const ctrl = this.ctrl(p);
      p.hand = []; this.draw(p, 7);
      let k = 0;
      while (k < 3) {
        this.update();
        const keep = await ctrl.keepHand(this, p, k);
        if (keep) break;
        k++;
        p.deck.push(...p.hand); p.hand = [];
        shuffle(p.deck);
        this.draw(p, 7);
        this.log('🔁 ' + p.name + ' fa mulligan (' + k + ')');
      }
      if (k > 0) {
        const bottom = await ctrl.chooseBottom(this, p, k);
        for (const inst of bottom.slice(0, k)) {
          this.removeFromHand(p, inst);
          p.deck.push(inst);
        }
        while (p.hand.length > 7 - k) p.deck.push(p.hand.pop());
      }
      p.mulligans = k;
    }

    async run() {
      try {
        this.firstPlayer = Math.random() < 0.5 ? 0 : 1;
        this.log('🎲 Inizia ' + this.players[this.firstPlayer].name);
        for (const p of this.players) await this.mulligan(p);
        let idx = this.firstPlayer;
        let safety = 0;
        while (!this.over && safety++ < 200) {
          await this.runTurn(this.players[idx]);
          idx = 1 - idx;
        }
        if (!this.over) {
          const [a, b] = this.players;
          this.endGame(a.life >= b.life ? a : b, 'limite di turni raggiunto');
        }
      } catch (e) {
        if (!(e instanceof GameOver)) throw e;
      }
      return this.result;
    }
  }

  MOE.Game = Game;
  MOE.GameOver = GameOver;
  MOE.shuffle = shuffle;
})(globalThis.MOE = globalThis.MOE || {});
