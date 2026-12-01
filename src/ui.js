/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: ui.js — interfaccia touch e controller del giocatore umano
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const CARDS = MOE.CARDS;

  const ICONS = {
    adam: '🤴', adam_b: '💪', cringer: '🐅', cringer_b: '🐯', orko: '🎩', teela: '🏹', buzzoff: '🐝',
    manatarms: '🔧', stratos: '🦅', manefaces: '🎭', ramman: '🐏', maga: '🦉', randor: '👑',
    spada: '🗡️', windraider: '🛩️', battleram: '🚀', potere: '⚡', incanto: '🚫',
    panthor: '🐈‍⬛', panthor_b: '🐆', clawful: '🦀', beastman: '🦍', triklops: '👁️', evillyn: '🔮',
    trapjaw: '🦾', merman: '🐟', faker: '🤖', whiplash: '🦎', skeletor: '💀', havoc: '🪄', roton: '⚙️',
    ombre: '🌑', fulmine: '🌩️', guardia: '🛡️', mercenario: '⚔️',
    castello: '🏰', snakemtn: '🐍', palazzo: '🏛️', palude: '🌿', lago: '🌊', foresta: '🌲', pointdread: '🗼', valle: '🌋'
  };

  const TYPE_LABEL = { guerriero: 'Guerriero', arma: 'Arma', mezzo: 'Mezzo', magia: 'Magia', rapida: 'Magia Rapida', luogo: 'Luogo' };
  const KW_LABEL = { volo: 'Volo', travolgere: 'Travolgere', carica: 'Carica', vigilanza: 'Vigilanza', squadra: 'Squadra' };
  const PHASE_LABEL = {
    setup: 'Preparazione', ripristino: 'Ripristino', pesca: 'Pesca', cristallo: 'Cristallo', main1: 'Fase principale',
    attacco: 'Attacco', blocco: 'Blocco', risposta: 'Risposte', danni: 'Danni', main2: 'Seconda fase principale', fine: 'Fine turno'
  };

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  MOE.GP_LOGO_SVG = function (size) {
    const s = size || 64;
    return '<svg class="gp-logo" width="' + s + '" height="' + s + '" viewBox="0 0 100 100" aria-label="GP">' +
      '<defs><linearGradient id="gpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe38a"/><stop offset="1" stop-color="#b8860b"/></linearGradient></defs>' +
      '<path d="M50 4 L92 18 L88 58 Q82 84 50 96 Q18 84 12 58 L8 18 Z" fill="#2a1446" stroke="url(#gpg)" stroke-width="6"/>' +
      '<text x="50" y="66" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="40" fill="url(#gpg)">GP</text></svg>';
  };

  function costHTML(cost) {
    let h = '<span class="cost">';
    if (cost.generic || !Object.keys(cost.colors).length) h += '<i class="pip g0">' + cost.generic + '</i>';
    for (const v in cost.colors) {
      for (let i = 0; i < cost.colors[v]; i++) h += '<i class="pip" style="background:' + MOE.VIE[v].color + '">' + v + '</i>';
    }
    return h + '</span>';
  }

  function viaColor(c) {
    return c.mainVia ? MOE.VIE[c.mainVia].color : '#9a9aa8';
  }

  // =====================================================================
  //  Controller umano
  // =====================================================================
  class HumanController {
    constructor(ui) {
      this.ui = ui;
      this.mode = null;
      this.actionResolve = null;
      this.attackSel = new Set();
      this.blockMap = new Map(); // blocker -> attacker
      this.blockPick = null;
      this.target = null;
    }

    // --- coda azioni per fase principale e risposte ---
    nextAction() { return new Promise((r) => { this.actionResolve = r; }); }
    submit(action) {
      if (this.actionResolve) { const r = this.actionResolve; this.actionResolve = null; r(action); }
    }

    async loop(g, p, timing) {
      while (!g.over) {
        this.ui.render();
        const a = await this.nextAction();
        if (!a || a.type === 'pass') break;
        if (a.type === 'play') await g.playCard(p, a.inst, timing);
        else if (a.type === 'transform') await g.transformAdam(p, a.unit);
        else if (a.type === 'shield') await g.magaShield(p, a.unit);
        else if (a.type === 'reequip') await g.reEquip(p, a.equip);
        else if (a.type === 'shout') await g.shout(p);
        else if (a.type === 'surrender') g.surrender(p);
      }
    }

    async mainPhase(g, p, phase) {
      this.mode = 'main';
      this.phase = phase;
      await this.loop(g, p, 'main');
      this.mode = null;
    }

    async respond(g, p) {
      this.mode = 'respond';
      this.ui.toast('Puoi rispondere prima dei danni');
      await this.loop(g, p, 'response');
      this.mode = null;
    }

    async declareAttackers(g, p, candidates) {
      this.mode = 'attack';
      this.attackCandidates = new Set(candidates);
      this.attackSel = new Set();
      this.ui.render();
      const res = await this.nextAction();
      this.mode = null;
      if (res && res.type === 'surrender') g.surrender(p);
      return candidates.filter((u) => this.attackSel.has(u));
    }

    async declareBlocks(g, p, attackers, possible) {
      this.mode = 'block';
      this.blockPossible = possible;
      this.blockAttackers = attackers;
      this.blockMap = new Map();
      this.blockPick = null;
      this.ui.render();
      const res = await this.nextAction();
      this.mode = null;
      if (res && res.type === 'surrender') g.surrender(p);
      const out = [];
      for (const [b, a] of this.blockMap) out.push({ blocker: b, attacker: a });
      return out;
    }

    // --- scelte ---
    async chooseVia(g, p, vie) {
      const have = {};
      for (const c of p.crystals) have[c.via] = (have[c.via] || 0) + 1;
      return this.ui.modalChoice({
        title: 'Nuovo Cristallo di Potere',
        text: 'Scegli la Via del Cristallo di questo turno.',
        choices: vie.map((v) => ({ id: v, label: MOE.VIE[v].name + ' (' + (have[v] || 0) + ')', color: MOE.VIE[v].color }))
      });
    }

    chooseTarget(g, p, req) {
      const opts = req.options || [];
      if (!opts.length) return Promise.resolve(null);
      return new Promise((resolve) => {
        this.target = { options: new Set(opts), prompt: req.prompt, optional: req.optional !== false && !!req.optional, resolve, prevMode: this.mode };
        this.mode = 'target';
        this.ui.closeModal();
        this.ui.render();
      });
    }

    resolveTarget(u) {
      const t = this.target;
      if (!t) return;
      this.target = null;
      this.mode = t.prevMode;
      t.resolve(u);
      this.ui.render();
    }

    async chooseOption(g, p, req) {
      const opts = req.options || [];
      if (!opts.length) return null;
      const id = await this.ui.modalChoice({
        title: 'Scegli', text: req.prompt,
        choices: opts.map((o, i) => ({ id: String(i), label: o.label })).concat(req.optional ? [{ id: 'x', label: 'Annulla', ghost: true }] : [])
      });
      return id === 'x' ? null : opts[parseInt(id, 10)];
    }

    async chooseMode(g, p, req) {
      return this.ui.modalChoice({ title: 'Scegli', text: req.prompt, choices: req.modes.map((m) => ({ id: m.id, label: m.label })) });
    }

    async keepHand(g, p, k) {
      const id = await this.ui.modalChoice({
        title: k ? 'Mano dopo ' + k + ' mulligan' : 'La tua mano iniziale',
        text: k ? 'Se tieni, metterai ' + k + ' carte in fondo al mazzo.' : 'Tieni queste 7 carte o fai mulligan?',
        cards: p.hand,
        choices: [{ id: 'keep', label: 'Tengo' }].concat(k < 3 ? [{ id: 'mull', label: 'Mulligan', ghost: true }] : [])
      });
      return id === 'keep';
    }

    async chooseBottom(g, p, k) {
      return this.ui.modalPick({ title: 'Metti in fondo', text: 'Scegli ' + k + ' carte da mettere in fondo al mazzo.', cards: p.hand, count: k });
    }

    async chooseDiscard(g, p) {
      const r = await this.ui.modalPick({ title: 'Troppe carte', text: 'Hai più di 7 carte: scegline 1 da scartare.', cards: p.hand, count: 1 });
      return r[0];
    }

    async orderCards(g, p, req) {
      return this.ui.modalPick({ title: 'Tri-Klops', text: req.prompt, cards: req.cards, count: req.cards.length, ordered: true });
    }

    async peekTop(g, p, top) {
      const id = await this.ui.modalChoice({
        title: 'Torre di Point Dread', text: 'La prima carta del tuo mazzo:', cards: [top],
        choices: [{ id: 'keep', label: 'Lascia in cima' }, { id: 'bottom', label: 'Metti in fondo', ghost: true }]
      });
      return id === 'bottom';
    }

    async askCounter(g, p, spell) {
      const id = await this.ui.modalChoice({
        title: 'Incanto Respinto', text: 'L\'avversario lancia ' + spell.name + '. Vuoi annullarla?',
        choices: [{ id: 'y', label: 'Annulla la magia' }, { id: 'n', label: 'Lascia stare', ghost: true }]
      });
      return id === 'y';
    }

    async answerShout(g, p, stake) {
      const id = await this.ui.modalChoice({
        title: '📣 Per il potere di Grayskull!',
        text: 'L\'avversario raddoppia la posta: ora vale ' + stake + ' Gloria. Accetti, o ti ritiri perdendo ' + (stake / 2) + '?',
        choices: [{ id: 'y', label: 'Accetto la sfida' }, { id: 'n', label: 'Mi ritiro', ghost: true }]
      });
      return id === 'y';
    }
  }

  // =====================================================================
  //  Interfaccia
  // =====================================================================
  class GameUI {
    constructor(root) {
      this.root = root;
      this.game = null;
      this.human = null;
      this.modalResolve = null;
      this.detail = null;
      this.toastTimer = null;
      root.addEventListener('click', (e) => this.onClick(e));
    }

    start(game, human) {
      this.game = game;
      this.human = human;
      this.root.innerHTML =
        '<div id="board"></div><div id="toast" class="toast"></div><div id="modal" class="modal hidden"></div>';
      this.render();
    }

    toast(msg) {
      const t = this.root.querySelector('#toast');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
    }

    // ---------------------------------------------------------
    render() {
      const g = this.game;
      if (!g) return;
      const el = this.root.querySelector('#board');
      if (!el) return;
      const me = g.players[0], op = g.players[1];
      const h = this.human;
      const myTurn = g.active === 0;

      el.innerHTML =
        this.playerBar(op, false) +
        '<div class="row board-row opp">' + this.boardHTML(op) + '</div>' +
        this.centerHTML() +
        '<div class="row board-row me">' + this.boardHTML(me) + '</div>' +
        this.playerBar(me, true) +
        '<div class="hand">' + me.hand.map((c) => this.handCard(c)).join('') + '</div>' +
        this.actionBar();
      el.className = myTurn ? 'my-turn' : 'their-turn';
      if (this.detail) this.renderDetail();
      void h;
    }

    playerBar(p, mine) {
      const g = this.game;
      const crystals = p.crystals.map((c) =>
        '<i class="crys' + (c.exhausted ? ' used' : '') + '" style="background:' + MOE.VIE[c.via].color + '"></i>').join('');
      const arm = mine && p.armeria.length ? '<button class="chip" data-act="armeria">🗡️ ' + p.armeria.length + '</button>' : '';
      return '<div class="pbar ' + (mine ? 'me' : 'opp') + (g.active === p.index ? ' active' : '') + '">' +
        '<div class="pname">' + esc(p.name) + (p.shoutUsed ? ' <span title="grido usato">📣</span>' : '') + '</div>' +
        '<div class="life">❤️ ' + Math.max(0, p.life) + '</div>' +
        '<div class="crystals">' + crystals + '</div>' +
        '<div class="meta">✋' + p.hand.length + ' 📚' + p.deck.length + ' 🪦' + p.grave.length + arm + '</div>' +
        '</div>';
    }

    centerHTML() {
      const g = this.game;
      const l = g.luogo;
      const lHTML = l
        ? '<div class="luogo" data-act="luogo"><span class="licon">' + ICONS[l.inst.id] + '</span><span class="lname">' + esc(CARDS[l.inst.id].name) +
          (l.counters ? ' · ' + l.counters : '') + '</span><span class="lowner">di ' + esc(l.owner.name) + '</span></div>'
        : '<div class="luogo empty">Nessun Luogo</div>';
      const last = g.logLines.slice(-2).map(esc).join('<br>');
      return '<div class="center">' + lHTML +
        '<div class="info"><div class="phase">' + (g.active === 0 ? 'Tuo turno' : 'Turno CPU') + ' · ' + (PHASE_LABEL[g.phase] || '') + '</div>' +
        '<div class="stake">Posta: ' + g.stake + ' Gloria</div></div>' +
        '<div class="log" data-act="log">' + last + '</div></div>';
    }

    boardHTML(p) {
      if (!p.board.length) return '<div class="empty-board">—</div>';
      return p.board.map((u) => this.unitCard(u)).join('');
    }

    unitCard(u) {
      const g = this.game, h = this.human;
      const c = CARDS[u.cardId];
      const s = g.stats(u);
      const name = g.unitName(u);
      const icon = ICONS[u.cardId + (u.transformed ? '_b' : '')] || ICONS[u.cardId];
      const cls = ['unit'];
      if (u.exhausted) cls.push('exhausted');
      if (u.attacking) cls.push('attacking');
      if (u.blocking) cls.push('blocking');
      if (u.transformed) cls.push('transformed');
      if (h.mode === 'attack' && h.attackCandidates && h.attackCandidates.has(u)) cls.push('selectable');
      if (h.mode === 'attack' && h.attackSel.has(u)) cls.push('selected');
      if (h.mode === 'block') {
        if (h.blockPick === u) cls.push('selected');
        if (h.blockMap.has(u)) cls.push('assigned');
        if (h.blockAttackers.includes(u)) cls.push('target-attacker');
        if (g.players[0].board.includes(u) && !u.exhausted) cls.push('selectable');
      }
      if (h.mode === 'target' && h.target && h.target.options.has(u)) cls.push('targetable');
      const kws = [...s.kw].filter((k) => KW_LABEL[k]).map((k) => KW_LABEL[k][0]).join('');
      const eq = u.equips.length ? '<span class="eq">' + u.equips.map((e) => ICONS[e.id]).join('') + '</span>' : '';
      const sick = u.summonSick && !s.kw.has('carica') && g.players[0].board.includes(u) && g.active === 0 ? '<span class="zzz">z</span>' : '';
      const blockTag = h.mode === 'block' && h.blockMap.has(u) ? '<span class="btag">🛡️→' + esc(g.unitName(h.blockMap.get(u)).split(' ')[0]) + '</span>' : '';
      const dmg = u.damage ? '<span class="dmg">-' + u.damage + '</span>' : '';
      const sh = u.shield ? '<span class="shield">🛡️</span>' : '';
      return '<div class="' + cls.join(' ') + '" data-act="unit" data-uid="' + u.uid + '" style="--via:' + viaColor(c) + '">' +
        '<div class="uname">' + esc(name) + '</div>' +
        '<div class="uicon">' + icon + '</div>' +
        '<div class="ukw">' + kws + '</div>' + eq + sick + dmg + sh + blockTag +
        '<div class="ustat">' + s.atk + '/' + (s.def - u.damage) + '</div></div>';
    }

    handCard(inst) {
      const g = this.game, h = this.human;
      const c = CARDS[inst.id];
      const me = g.players[0];
      const timing = h.mode === 'main' ? 'main' : h.mode === 'respond' ? 'response' : null;
      const playable = timing && g.canPlay(me, inst, timing);
      return '<div class="hcard' + (playable ? ' playable' : '') + '" data-act="hand" data-uid="' + inst.uid + '" style="--via:' + viaColor(c) + '">' +
        '<div class="htop">' + costHTML(g.costFor(me, c)) + '</div>' +
        '<div class="hicon">' + ICONS[c.id] + '</div>' +
        '<div class="hname">' + esc(c.name) + '</div>' +
        (c.type === 'guerriero' ? '<div class="hstat">' + c.atk + '/' + c.def + '</div>' : '<div class="htype">' + TYPE_LABEL[c.type] + '</div>') +
        '</div>';
    }

    actionBar() {
      const g = this.game, h = this.human;
      const me = g.players[0];
      let prompt = '', buttons = '';
      const shoutBtn = g.canShout(me) && (h.mode === 'main') ? '<button class="btn shout" data-act="btn" data-id="shout">📣 Grido</button>' : '';
      const menuBtn = '<button class="btn ghost small" data-act="btn" data-id="menu">⋯</button>';
      if (g.over) {
        prompt = 'Partita finita';
      } else if (h.mode === 'main') {
        prompt = h.phase === 'main1' ? 'Gioca carte, poi vai all\'attacco' : 'Seconda fase principale';
        buttons = shoutBtn + (h.phase === 'main1'
          ? '<button class="btn primary" data-act="btn" data-id="pass">⚔️ Combattimento</button>'
          : '<button class="btn primary" data-act="btn" data-id="pass">Fine turno ▶</button>');
      } else if (h.mode === 'respond') {
        prompt = 'Risposta: Magie Rapide, Trasformazione, La Maga';
        buttons = '<button class="btn primary" data-act="btn" data-id="pass">Passa</button>';
      } else if (h.mode === 'attack') {
        prompt = 'Tocca i Guerrieri che attaccano';
        buttons = '<button class="btn primary" data-act="btn" data-id="confirm">' + (h.attackSel.size ? 'Attacca con ' + h.attackSel.size : 'Nessun attacco') + '</button>';
      } else if (h.mode === 'block') {
        prompt = h.blockPick ? 'Ora tocca l\'attaccante da bloccare' : 'Tocca un tuo Guerriero, poi l\'attaccante';
        buttons = '<button class="btn primary" data-act="btn" data-id="confirm">' + (h.blockMap.size ? 'Conferma ' + h.blockMap.size + ' blocchi' : 'Nessun blocco') + '</button>';
      } else if (h.mode === 'target') {
        prompt = h.target.prompt;
        buttons = h.target.optional ? '<button class="btn ghost" data-act="btn" data-id="cancelTarget">Annulla</button>' : '';
      } else {
        prompt = g.active === 0 ? '…' : 'La CPU sta giocando…';
      }
      return '<div class="actionbar"><div class="prompt">' + esc(prompt) + '</div><div class="btns">' + buttons + menuBtn + '</div>' +
        '<div class="brand">' + MOE.GP_LOGO_SVG(18) + '<span>' + MOE.versionLabel() + '</span></div></div>';
    }

    // ---------------------------------------------------------
    findUnit(uid) { return this.game.allUnits().find((u) => u.uid === uid); }
    findHand(uid) { return this.game.players[0].hand.find((c) => c.uid === uid); }

    onClick(e) {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      const act = el.dataset.act;
      const h = this.human;
      const g = this.game;
      if (act.startsWith('modal')) return this.onModalClick(el);
      if (!g) return;
      if (act === 'btn') {
        const id = el.dataset.id;
        if (id === 'pass') h.submit({ type: 'pass' });
        else if (id === 'confirm') h.submit({ type: 'confirm' });
        else if (id === 'shout') h.submit({ type: 'shout' });
        else if (id === 'cancelTarget') h.resolveTarget(null);
        else if (id === 'menu') this.openMenu();
        this.render();
        return;
      }
      if (act === 'hand') {
        const inst = this.findHand(parseInt(el.dataset.uid, 10));
        if (inst) this.openDetail({ inst });
        return;
      }
      if (act === 'unit') {
        const u = this.findUnit(parseInt(el.dataset.uid, 10));
        if (!u) return;
        if (h.mode === 'target') {
          if (h.target.options.has(u)) h.resolveTarget(u);
          return;
        }
        if (h.mode === 'attack') {
          if (h.attackCandidates.has(u)) { h.attackSel.has(u) ? h.attackSel.delete(u) : h.attackSel.add(u); this.render(); }
          else this.openDetail({ unit: u });
          return;
        }
        if (h.mode === 'block') {
          const me = g.players[0];
          if (me.board.includes(u)) {
            if (h.blockMap.has(u)) { h.blockMap.delete(u); h.blockPick = null; }
            else if (!u.exhausted) h.blockPick = h.blockPick === u ? null : u;
          } else if (h.blockPick && h.blockAttackers.includes(u)) {
            const ok = (h.blockPossible.get(u) || []).includes(h.blockPick);
            if (ok) { h.blockMap.set(h.blockPick, u); h.blockPick = null; }
            else this.toast('Non può bloccarlo (Volo?)');
          } else this.openDetail({ unit: u });
          this.render();
          return;
        }
        this.openDetail({ unit: u });
        return;
      }
      if (act === 'luogo' && g.luogo) { this.openDetail({ inst: g.luogo.inst, luogo: true }); return; }
      if (act === 'log') { this.openLog(); return; }
      if (act === 'armeria') { this.openArmeria(); return; }
    }

    // ---------------------------------------------------------
    // dettaglio carta
    // ---------------------------------------------------------
    openDetail(d) { this.detail = d; this.renderDetail(); }

    renderDetail() {
      const g = this.game, h = this.human, d = this.detail;
      if (!d) return;
      const me = g.players[0];
      let c, face, statsLine = '', actions = '', extra = '';
      if (d.unit) {
        const u = d.unit;
        if (!g.allUnits().includes(u)) { this.detail = null; this.closeModal(); return; }
        c = CARDS[u.cardId];
        face = u.transformed && c.back ? Object.assign({}, c, c.back, { text: c.back.text }) : c;
        const s = g.stats(u);
        statsLine = 'Ora: ' + s.atk + '/' + s.def + (u.damage ? ' (danni ' + u.damage + ')' : '') +
          ([...s.kw].length ? ' · ' + [...s.kw].map((k) => KW_LABEL[k] || k).join(', ') : '');
        if (u.equips.length) extra += '<div class="dline">Equipaggiato: ' + u.equips.map((e) => esc(CARDS[e.id].name)).join(', ') + '</div>';
        if (u.transformed && c.back) extra += '<div class="dline dim">Lato frontale: ' + esc(c.name) + ' — ' + esc(c.text) + '</div>';
        else if (c.back) extra += '<div class="dline dim">Retro: ' + esc(c.back.name) + ' ' + c.back.atk + '/' + c.back.def + ' — ' + esc(c.back.text) + '</div>';
        if (h.mode === 'main' || h.mode === 'respond') {
          if (g.canTransformAdam(me, u)) actions += '<button class="btn primary" data-act="modal-do" data-do="transform">⚡ Trasforma (3G)</button>';
          if (g.canMagaShield(me, u)) actions += '<button class="btn primary" data-act="modal-do" data-do="shield">🛡️ Proteggi</button>';
        }
      } else {
        c = CARDS[d.inst.id];
        face = c;
        if (c.back) extra += '<div class="dline dim">Retro: ' + esc(c.back.name) + ' ' + c.back.atk + '/' + c.back.def + ' — ' + esc(c.back.text) + '</div>';
        const timing = h.mode === 'main' ? 'main' : h.mode === 'respond' ? 'response' : null;
        if (!d.luogo && timing && g.canPlay(me, d.inst, timing)) actions += '<button class="btn primary" data-act="modal-do" data-do="play">Gioca</button>';
        else if (!d.luogo && me.hand.includes(d.inst)) {
          const why = c.responseOnly ? 'Si gioca solo in risposta a una magia avversaria' :
            !timing ? 'Non è il momento di giocare' :
            (timing === 'response' && c.type !== 'rapida') ? 'In risposta si giocano solo Magie Rapide' :
            !g.canPay(me, g.costFor(me, c)) ? 'Cristalli insufficienti' : 'Non giocabile ora';
          extra += '<div class="dline warn">' + why + '</div>';
        }
      }
      const name = face.name;
      const icon = d.unit ? (ICONS[c.id + (d.unit.transformed ? '_b' : '')] || ICONS[c.id]) : ICONS[c.id];
      const html =
        '<div class="dcard" style="--via:' + viaColor(c) + '">' +
        '<div class="dhead"><span class="dname">' + esc(name) + '</span>' + costHTML(g.costFor(me, c)) + '</div>' +
        '<div class="dicon">' + icon + '</div>' +
        '<div class="dtype">' + TYPE_LABEL[c.type] + ' · ' + (c.faction === 'neutrale' ? 'Neutrale' : c.faction === 'eroi' ? 'Eroi' : 'Malvagi') + ' · ' + c.rarity + '</div>' +
        '<div class="dtext">' + esc(face.text) + '</div>' +
        (c.type === 'guerriero' ? '<div class="dstat">' + face.atk + '/' + face.def + '</div>' : '') +
        (statsLine ? '<div class="dline">' + esc(statsLine) + '</div>' : '') + extra +
        '<div class="dback">' + MOE.GP_LOGO_SVG(16) + ' GPverse</div>' +
        '</div><div class="mbtns">' + actions + '<button class="btn ghost" data-act="modal-close">Chiudi</button></div>';
      this.showModal(html);
    }

    // ---------------------------------------------------------
    // modali
    // ---------------------------------------------------------
    showModal(html) {
      const m = this.root.querySelector('#modal');
      m.innerHTML = '<div class="mbox">' + html + '</div>';
      m.classList.remove('hidden');
    }

    closeModal() {
      const m = this.root.querySelector('#modal');
      if (m) { m.classList.add('hidden'); m.innerHTML = ''; }
    }

    miniCard(inst, extraCls, idx, badge) {
      const c = CARDS[inst.id];
      return '<div class="hcard mini ' + (extraCls || '') + '" data-act="modal-pick" data-idx="' + idx + '" style="--via:' + viaColor(c) + '">' +
        (badge ? '<b class="ord">' + badge + '</b>' : '') +
        '<div class="htop">' + costHTML(c.costObj) + '</div><div class="hicon">' + ICONS[c.id] + '</div>' +
        '<div class="hname">' + esc(c.name) + '</div>' +
        (c.type === 'guerriero' ? '<div class="hstat">' + c.atk + '/' + c.def + '</div>' : '<div class="htype">' + TYPE_LABEL[c.type] + '</div>') + '</div>';
    }

    modalChoice(opts) {
      this.detail = null;
      return new Promise((resolve) => {
        this.modalResolve = resolve;
        this.modalState = { kind: 'choice' };
        const cards = opts.cards ? '<div class="mcards">' + opts.cards.map((c, i) => this.miniCard(c, 'static', i)).join('') + '</div>' : '';
        const btns = opts.choices.map((ch) =>
          '<button class="btn ' + (ch.ghost ? 'ghost' : 'primary') + '" data-act="modal-choice" data-id="' + esc(ch.id) + '"' +
          (ch.color ? ' style="background:' + ch.color + ';color:#111"' : '') + '>' + esc(ch.label) + '</button>').join('');
        this.showModal('<h3>' + esc(opts.title) + '</h3><p>' + esc(opts.text || '') + '</p>' + cards + '<div class="mbtns col">' + btns + '</div>');
      });
    }

    modalPick(opts) {
      this.detail = null;
      return new Promise((resolve) => {
        this.modalResolve = resolve;
        this.modalState = { kind: 'pick', opts, sel: [] };
        this.renderPick();
      });
    }

    renderPick() {
      const st = this.modalState;
      const o = st.opts;
      const cards = o.cards.map((c, i) => {
        const pos = st.sel.indexOf(i);
        return this.miniCard(c, pos >= 0 ? 'picked' : '', i, pos >= 0 && o.ordered ? String(pos + 1) : '');
      }).join('');
      const ready = st.sel.length === o.count;
      this.showModal('<h3>' + esc(o.title) + '</h3><p>' + esc(o.text) + '</p><div class="mcards">' + cards + '</div>' +
        '<div class="mbtns"><button class="btn primary" data-act="modal-pickok"' + (ready ? '' : ' disabled') + '>Conferma (' + st.sel.length + '/' + o.count + ')</button>' +
        (st.sel.length ? '<button class="btn ghost" data-act="modal-pickreset">Ricomincia</button>' : '') + '</div>');
    }

    onModalClick(el) {
      const act = el.dataset.act;
      const h = this.human;
      if (act === 'modal-close') { this.detail = null; this.closeModal(); return; }
      if (act === 'modal-do') {
        const d = this.detail;
        this.detail = null;
        this.closeModal();
        if (!d) return;
        if (el.dataset.do === 'play') h.submit({ type: 'play', inst: d.inst });
        else if (el.dataset.do === 'transform') h.submit({ type: 'transform', unit: d.unit });
        else if (el.dataset.do === 'shield') h.submit({ type: 'shield', unit: d.unit });
        return;
      }
      if (act === 'modal-choice') {
        const r = this.modalResolve; this.modalResolve = null;
        this.closeModal();
        if (r) r(el.dataset.id);
        this.render();
        return;
      }
      if (act === 'modal-pick') {
        const st = this.modalState;
        if (!st || st.kind !== 'pick') return;
        const i = parseInt(el.dataset.idx, 10);
        const pos = st.sel.indexOf(i);
        if (pos >= 0) st.sel.splice(pos, 1);
        else if (st.sel.length < st.opts.count) st.sel.push(i);
        this.renderPick();
        return;
      }
      if (act === 'modal-pickreset') { this.modalState.sel = []; this.renderPick(); return; }
      if (act === 'modal-pickok') {
        const st = this.modalState;
        if (st.sel.length !== st.opts.count) return;
        const r = this.modalResolve; this.modalResolve = null;
        this.closeModal();
        if (r) r(st.sel.map((i) => st.opts.cards[i]));
        this.render();
        return;
      }
      if (act === 'modal-reequip') {
        const e = this.game.players[0].armeria[parseInt(el.dataset.idx, 10)];
        this.closeModal();
        if (e) h.submit({ type: 'reequip', equip: e });
        return;
      }
      if (act === 'modal-surrender') {
        this.closeModal();
        h.submit({ type: 'surrender' });
        return;
      }
    }

    openLog() {
      const lines = this.game.logLines.slice(-60).reverse().map((l) => '<div class="lline">' + esc(l) + '</div>').join('');
      this.detail = null;
      this.showModal('<h3>Registro</h3><div class="logbox">' + lines + '</div><div class="mbtns"><button class="btn ghost" data-act="modal-close">Chiudi</button></div>');
    }

    openArmeria() {
      const g = this.game, me = g.players[0], h = this.human;
      const rows = me.armeria.map((e, i) => {
        const c = CARDS[e.id];
        const can = (h.mode === 'main') && g.canReEquip(me, e);
        return '<div class="arow">' + ICONS[e.id] + ' ' + esc(c.name) + ' (Equipaggia ' + (c.equip || 0) + ')' +
          (can ? ' <button class="btn primary small" data-act="modal-reequip" data-idx="' + i + '">Sposta</button>' : '') + '</div>';
      }).join('');
      this.detail = null;
      this.showModal('<h3>Armeria</h3><p>Armi e Mezzi rimasti senza Guerriero.</p>' + rows +
        '<div class="mbtns"><button class="btn ghost" data-act="modal-close">Chiudi</button></div>');
    }

    openMenu() {
      const canSurrender = !this.game.over && ['main', 'attack', 'block', 'respond'].includes(this.human.mode);
      this.detail = null;
      this.showModal('<h3>' + MOE.GP_LOGO_SVG(28) + ' ' + esc(MOE.APP_NAME) + '</h3><p>' + MOE.GP_BRAND + ' · ' + MOE.versionLabel() + ' · regole v' + MOE.RULES_VERSION + '</p>' +
        '<div class="mbtns col">' +
        '<button class="btn ghost" data-act="modal-close">Torna alla partita</button>' +
        (canSurrender ? '<button class="btn danger" data-act="modal-surrender">🏳️ Arrenditi (perdi ' + this.game.stake + ' Gloria)</button>' : '') +
        '</div>');
    }
  }

  MOE.GameUI = GameUI;
  MOE.HumanController = HumanController;
  MOE.ICONS = ICONS;
  MOE.costHTML = costHTML;
})(globalThis.MOE = globalThis.MOE || {});
