/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: main.js — schermate (avvio, menu, bustine, Scelta della
 *  Maga, album, mazzi, partita, fine) e PWA
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const CARDS = MOE.CARDS;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[c]));
  const store = (typeof localStorage !== 'undefined') ? (() => { try { return localStorage; } catch (e) { return null; } })() : null;
  const TYPE_LABEL = { guerriero: 'Guerriero', arma: 'Arma', mezzo: 'Mezzo', magia: 'Magia', rapida: 'Magia Rapida', luogo: 'Luogo' };
  const FACTION_LABEL = { eroi: 'Eroi', malvagi: 'Malvagi', neutrale: 'Neutrale' };

  function viaColor(c) { return c.mainVia ? MOE.VIE[c.mainVia].color : '#9a9aa8'; }

  function hours(ms) {
    const h = Math.floor(ms / 3600000), m = Math.ceil((ms % 3600000) / 60000);
    return h ? h + ' h ' + m + ' min' : m + ' min';
  }

  /** carta piccola usata fuori dalla partita */
  function card(id, opts) {
    opts = opts || {};
    const c = CARDS[id];
    const cls = ['hcard', 'mini', 'scard', MOE.frameClass(c)];
    if (opts.missing) cls.push('missing');
    if (opts.holo) cls.push('holo');
    if (opts.cls) cls.push(opts.cls);
    const attrs = opts.attrs || '';
    return '<div class="' + cls.join(' ') + '" ' + attrs + ' style="--via:' + viaColor(c) + '">' +
      (opts.badge ? '<b class="ord">' + opts.badge + '</b>' : '') +
      MOE.cardFace(c, c.costObj) +
      (opts.foot ? '<div class="sfoot">' + opts.foot + '</div>' : '') +
      '</div>';
  }

  function cardBack(attrs) {
    return '<div class="hcard mini cardback" ' + (attrs || '') + '>' + MOE.GP_LOGO_SVG(34) + '<span>Eternia</span></div>';
  }

  const App = {
    root: null,
    profile: MOE.loadProfile(store),
    lastDeckId: null,
    editing: null,
    albumFilter: 'tutte',
    reveal: null,
    maga: null,

    save() { MOE.saveProfile(store, this.profile); },

    init() {
      this.root = document.getElementById('app');
      this.root.addEventListener('click', (e) => this.onNav(e));
      this.root.addEventListener('input', (e) => {
        if (e.target.id === 'deckname' && this.editing) this.editing.name = e.target.value.slice(0, 32);
      });
      this.showSplash();
      this.registerSW();
    },

    onNav(e) {
      const el = e.target.closest('[data-nav]');
      if (!el) return;
      const nav = el.dataset.nav;
      const id = el.dataset.id;
      const p = this.profile;
      switch (nav) {
        case 'menu': this.showMenu(); break;
        case 'rules': this.showRules(); break;
        case 'side': this.chooseSide(id); break;
        case 'play': this.startGame(id); break;
        case 'rematch': this.startGame(this.lastDeckId); break;
        case 'packs': this.showPacks(); break;
        case 'claim': MOE.claimDailyPack(p); this.save(); this.showPacks(); break;
        case 'open': this.openPack(); break;
        case 'flip': this.flip(parseInt(id, 10)); break;
        case 'flipall': this.flipAll(); break;
        case 'maga': this.showMaga(); break;
        case 'magapick': this.magaPick(parseInt(id, 10)); break;
        case 'album': this.showAlbum(); break;
        case 'filter': this.albumFilter = id; this.showAlbum(); break;
        case 'cardinfo': this.showCardInfo(id); break;
        case 'craft':
          if (MOE.craft(p, id)) { this.save(); }
          if (this.current === 'editor') this.renderEditor(true);
          else if (this.current === 'album') this.showAlbum();
          this.showCardInfo(id);
          this.toast('Creata: ' + CARDS[id].name);
          break;
        case 'closemodal': this.closeModal(); break;
        case 'decks': this.showDecks(); break;
        case 'newdeck': this.editDeck(MOE.newDeck(id)); break;
        case 'editdeck': {
          const d = MOE.findDeck(p, id);
          if (d && d.starter) {
            const copy = MOE.newDeck(d.faction);
            copy.name = d.name + ' (copia)'; copy.vie = d.vie.slice(); copy.list = Object.assign({}, d.list);
            this.editDeck(copy);
          } else if (d) this.editDeck(JSON.parse(JSON.stringify(d)));
          break;
        }
        case 'via': this.toggleVia(id); break;
        case 'add': this.changeCount(id, +1); break;
        case 'sub': this.changeCount(id, -1); break;
        case 'savedeck': this.saveDeck(); break;
        case 'deldeck': this.confirmDelete(); break;
        case 'deldeckyes': MOE.deleteDeck(p, this.editing.id); this.save(); this.editing = null; this.showDecks(); break;
        case 'deckfilter': this.editorFilter = id; this.renderEditor(); break;
      }
    },

    // ---------------------------------------------------------
    // comuni
    // ---------------------------------------------------------
    brandFooter() {
      return '<footer class="brandfoot">' + MOE.GP_LOGO_SVG(22) + '<span>' + MOE.GP_BRAND + ' · ' + MOE.versionLabel() + '</span></footer>';
    },

    topbar(title, back) {
      const p = this.profile;
      return '<header class="topbar"><button class="btn ghost small" data-nav="' + (back || 'menu') + '">‹ Indietro</button>' +
        '<h2>' + esc(title) + '</h2><div class="wallet">' + MOE.icon('polvere') + p.dust + '</div></header>';
    },

    screen(cls, html) {
      this.current = cls;
      this.root.innerHTML = '<div class="screen ' + cls + '">' + html + '</div><div id="smodal" class="modal hidden"></div><div id="stoast" class="toast"></div>';
    },

    modal(html) {
      const m = this.root.querySelector('#smodal');
      if (!m) return;
      m.innerHTML = '<div class="mbox">' + html + '</div>';
      m.classList.remove('hidden');
    },

    closeModal() {
      const m = this.root.querySelector('#smodal');
      if (m) { m.classList.add('hidden'); m.innerHTML = ''; }
    },

    toast(msg) {
      const t = this.root.querySelector('#stoast');
      if (!t) return;
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(this.tt);
      this.tt = setTimeout(() => t.classList.remove('show'), 1800);
    },

    // ---------------------------------------------------------
    // avvio e menu
    // ---------------------------------------------------------
    showSplash() {
      this.root.innerHTML =
        '<div class="screen splash" data-nav="menu">' +
        '<div class="splash-logo">' + MOE.GP_LOGO_SVG(140) + '</div>' +
        '<div class="gp-present">GPverse presenta</div>' +
        '<h1>Masters of Eternia</h1><div class="subtitle">Trading Card Game</div>' +
        '<div class="tap">Tocca per iniziare</div>' +
        '<div class="ver">' + MOE.versionLabel() + '</div></div>';
    },

    showMenu() {
      const p = this.profile;
      const dailyReady = MOE.dailyPackReady(p);
      const magaReady = MOE.magaReady(p);
      const deckName = (f) => { const d = MOE.findDeck(p, p.activeDeck[f]) || MOE.starterDeckEntry(f); return esc(d.name); };
      const owned = Object.keys(CARDS).filter((id) => MOE.owned(p, id) > 0).length;
      this.screen('menu',
        '<header class="mhead">' + MOE.GP_LOGO_SVG(44) + '<div><h2>Masters of Eternia</h2>' +
        '<div class="gloria">' + MOE.icon('coppa') + p.gloria + ' Gloria · ' + p.wins + 'V ' + p.losses + 'S · ' + MOE.icon('polvere') + p.dust + ' Polvere</div></div></header>' +
        '<p class="pick">Scegli da che parte stare</p>' +
        '<div class="sides">' +
        '<button class="side eroi" data-nav="side" data-id="eroi">' + MOE.art('adam_b') + '<b>Eroi</b><span>' + deckName('eroi') + '</span></button>' +
        '<button class="side malvagi" data-nav="side" data-id="malvagi">' + MOE.art('skeletor') + '<b>Malvagi</b><span>' + deckName('malvagi') + '</span></button>' +
        '</div>' +
        '<div class="mgrid">' +
        '<button class="mtile" data-nav="packs"><span class="ti"><i class="busta"></i></span><b>Bustine</b><span>' + p.packs + ' da aprire</span>' +
        (dailyReady ? '<i class="dot">regalo</i>' : '') + '</button>' +
        '<button class="mtile" data-nav="maga"><span class="ti">' + MOE.art('maga') + '</span><b>Scelta della Maga</b><span>' + (magaReady ? 'Pronta' : 'tra ' + hours(MOE.msUntilDaily({ lastDailyPack: p.lastMagaPick }))) + '</span>' +
        (magaReady ? '<i class="dot">!</i>' : '') + '</button>' +
        '<button class="mtile" data-nav="album"><span class="ti">' + MOE.art('castello') + '</span><b>Album</b><span>' + owned + '/' + Object.keys(CARDS).length + ' carte</span></button>' +
        '<button class="mtile" data-nav="decks"><span class="ti"><i class="dorso"></i><i class="dorso"></i><i class="dorso"></i></span><b>Mazzi</b><span>' + p.decks.length + ' personali</span></button>' +
        '</div>' +
        '<button class="btn ghost wide" data-nav="rules">' + MOE.icon('regole') + 'Regole rapide</button>' +
        this.brandFooter());
    },

    chooseSide(faction) {
      const p = this.profile;
      const decks = MOE.decksFor(p, faction).filter((d) => !MOE.validateDeck(p, d).length);
      if (decks.length === 1) { this.startGame(decks[0].id); return; }
      const rows = decks.map((d) =>
        '<button class="deckrow' + (p.activeDeck[faction] === d.id ? ' active' : '') + '" data-nav="play" data-id="' + esc(d.id) + '">' +
        '<b>' + esc(d.name) + '</b><span class="svie">' + this.viePips(d.vie) + '</span><span>' + (d.starter ? 'Mazzo iniziale' : 'Personale') + '</span></button>').join('');
      this.screen('decks', this.topbar('Mazzo ' + (faction === 'eroi' ? 'Eroi' : 'Malvagi')) +
        '<p class="pick">Con quale mazzo giochi?</p><div class="decklist">' + rows + '</div>' + this.brandFooter());
    },

    viePips(vie) {
      return vie.map((v) => '<i class="pip" style="background:' + MOE.VIE[v].color + '">' + v + '</i>').join('');
    },

    showRules() {
      this.screen('rules', '<h2>Regole rapide</h2>' +
        '<ul>' +
        '<li><b>Obiettivo:</b> porta l\'avversario da 20 a 0 punti vita.</li>' +
        '<li><b>Cristalli:</b> ogni turno ne ricevi uno nuovo (max 10) e scegli la sua Via. I costi si leggono come in Magic: <code>2G</code> = 2 qualsiasi + 1 Grayskull.</li>' +
        '<li><b>Turno:</b> Ripristino → Pesca → Cristallo → Fase principale → Combattimento → Seconda fase → Fine.</li>' +
        '<li><b>Attacco:</b> tocca i tuoi Guerrieri che attaccano. Un Guerriero appena schierato non attacca, salvo Carica.</li>' +
        '<li><b>Blocco:</b> tocca un tuo Guerriero, poi l\'attaccante da bloccare. Chi ha Volo si blocca solo con Volo.</li>' +
        '<li><b>Magie Rapide</b> e la Trasformazione di Adam si usano anche durante il combattimento.</li>' +
        '<li><b>Grido:</b> una volta a partita raddoppi la posta in Gloria; l\'avversario accetta o si ritira.</li>' +
        '<li><b>Luoghi:</b> ne resta in gioco uno solo. Castello Grayskull e Snake Mountain danno vittorie alternative.</li>' +
        '<li><b>Collezione:</b> 1 bustina al giorno e 1 per ogni vittoria. I doppioni oltre il massimo diventano Polvere di Eternia, con cui crei le carte che ti mancano. La rarità non rende una carta più forte.</li>' +
        '<li><b>Mazzi:</b> 30 carte, una fazione, 1 o 2 Vie, max 3 copie (1 per le Leggendarie).</li>' +
        '</ul><button class="btn primary wide" data-nav="menu">Indietro</button>' + this.brandFooter());
    },

    // ---------------------------------------------------------
    // bustine
    // ---------------------------------------------------------
    showPacks() {
      const p = this.profile;
      const ready = MOE.dailyPackReady(p);
      this.screen('packs', this.topbar('Bustine') +
        '<div class="packhero' + (p.packs ? '' : ' vuoto') + '">' + (p.packs > 1 ? '<i class="busta b2"></i>' : '') + (p.packs > 2 ? '<i class="busta b3"></i>' : '') +
        '<i class="busta">' + MOE.GP_LOGO_SVG(34) + '</i><div class="packcount">' + p.packs + '</div></div>' +
        '<p class="pick center-t">' + (p.packs ? 'Hai ' + p.packs + ' bustin' + (p.packs === 1 ? 'a' : 'e') + ' da aprire' : 'Nessuna bustina: vinci una partita o torna domani') + '</p>' +
        '<div class="mbtns col">' +
        (p.packs ? '<button class="btn primary" data-nav="open">Apri una bustina</button>' : '') +
        (ready ? '<button class="btn shout" data-nav="claim">' + MOE.icon('dono') + 'Ritira la bustina del giorno</button>'
          : '<p class="note">Prossima bustina gratis tra ' + hours(MOE.msUntilDaily(p)) + '</p>') +
        '</div><p class="note">Ogni bustina: 3 comuni, 1 non comune, 1 rara o leggendaria. Le copie oltre il massimo diventano Polvere di Eternia.</p>' +
        this.brandFooter());
    },

    openPack() {
      const res = MOE.openPack(this.profile);
      if (!res) { this.showPacks(); return; }
      this.save();
      this.reveal = { cards: res, flipped: res.map(() => false) };
      this.renderReveal();
    },

    renderReveal() {
      const r = this.reveal;
      const all = r.flipped.every(Boolean);
      const cards = r.cards.map((c, i) => {
        if (!r.flipped[i]) return cardBack('data-nav="flip" data-id="' + i + '"');
        const tag = c.isNew ? 'NUOVA' : c.dust ? '+' + c.dust + MOE.icon('polvere') : '';
        return '<div class="revealed' + (r.fresh === i || r.fresh === 'all' ? ' fresh' : '') + ' r-' + CARDS[c.id].rarity.replace(' ', '') + '">' +
          card(c.id, { holo: c.holo, attrs: 'data-nav="cardinfo" data-id="' + c.id + '"', foot: tag }) + '</div>';
      }).join('');
      const dust = r.cards.reduce((s, c) => s + c.dust, 0);
      this.screen('reveal', this.topbar('Bustina di Eternia', 'packs') +
        '<div class="revealgrid">' + cards + '</div>' +
        (all ? '<p class="center-t">' + r.cards.filter((c) => c.isNew).length + ' nuove' + (dust ? ' · +' + dust + ' Polvere' : '') +
          (r.cards.some((c) => c.holo) ? ' · ✦ olografica Grayskull!' : '') + '</p>' : '<p class="center-t note">Tocca le carte per girarle</p>') +
        '<div class="mbtns col">' +
        (all ? (this.profile.packs ? '<button class="btn primary" data-nav="open">Apri un\'altra (' + this.profile.packs + ')</button>' : '') +
          '<button class="btn ghost" data-nav="packs">Fatto</button>'
          : '<button class="btn ghost" data-nav="flipall">Girale tutte</button>') +
        '</div>' + this.brandFooter());
    },

    flip(i) { if (this.reveal) { this.reveal.flipped[i] = true; this.reveal.fresh = i; this.renderReveal(); } },
    flipAll() { if (this.reveal) { this.reveal.flipped = this.reveal.flipped.map(() => true); this.reveal.fresh = 'all'; this.renderReveal(); } },

    // ---------------------------------------------------------
    // Scelta della Maga
    // ---------------------------------------------------------
    showMaga() {
      const p = this.profile;
      if (!MOE.magaReady(p) && !(this.maga && this.maga.taken != null)) {
        this.screen('maga', this.topbar('Scelta della Maga') +
          '' + MOE.art('maga', 'magahero') + '<p class="center-t">La Maga sta riposando. Torna tra ' + hours(MOE.msUntilDaily({ lastDailyPack: p.lastMagaPick })) + '.</p>' +
          this.brandFooter());
        return;
      }
      if (!this.maga || this.maga.taken != null && MOE.magaReady(p)) this.maga = { cards: MOE.magaDeal(), taken: null, result: null };
      const m = this.maga;
      const cards = m.cards.map((c, i) => {
        if (m.taken == null) return cardBack('data-nav="magapick" data-id="' + i + '"');
        return '<div class="revealed fresh ' + (i === m.taken ? 'chosen' : 'notchosen') + '">' + card(c.id, { holo: c.holo, foot: i === m.taken ? 'TUA' : '' }) + '</div>';
      }).join('');
      const res = m.result;
      this.screen('maga', this.topbar('Scelta della Maga') +
        '<p class="pick center-t">' + (m.taken == null ? 'La Maga ha mescolato 5 carte. Scegline una.' : 'Hai scelto ' + esc(CARDS[res.id].name) +
          (res.isNew ? ' — nuova!' : res.dust ? ' — copia in più: +' + res.dust + ' Polvere' : '') + '. Torna domani.') + '</p>' +
        '<div class="revealgrid">' + cards + '</div>' +
        (m.taken != null ? '<div class="mbtns"><button class="btn primary" data-nav="menu">Menu</button></div>' : '') +
        this.brandFooter());
    },

    magaPick(i) {
      const m = this.maga;
      if (!m || m.taken != null) return;
      const res = MOE.magaTake(this.profile, m.cards, i);
      if (!res) return;
      m.taken = i; m.result = res;
      this.save();
      this.showMaga();
    },

    // ---------------------------------------------------------
    // album e creazione
    // ---------------------------------------------------------
    showAlbum() {
      const p = this.profile;
      const f = this.albumFilter;
      const pass = (c) => f === 'tutte' || (f === 'luoghi' ? c.type === 'luogo' : c.faction === f && c.type !== 'luogo');
      const ids = Object.keys(CARDS).filter((id) => pass(CARDS[id]));
      const tabs = [['tutte', 'Tutte'], ['eroi', 'Eroi'], ['malvagi', 'Malvagi'], ['neutrale', 'Neutrali'], ['luoghi', 'Luoghi']]
        .map(([k, l]) => '<button class="tab' + (k === f ? ' on' : '') + '" data-nav="filter" data-id="' + k + '">' + l + '</button>').join('');
      const grid = ids.map((id) => {
        const n = MOE.owned(p, id);
        const rec = p.collection[id] || { holo: 0 };
        return card(id, { missing: n === 0, holo: rec.holo > 0, attrs: 'data-nav="cardinfo" data-id="' + id + '"', foot: n + '/' + MOE.maxCopies(id) });
      }).join('');
      const owned = Object.keys(CARDS).filter((id) => MOE.owned(p, id) > 0).length;
      this.screen('album', this.topbar('Album') +
        '<p class="pick">' + owned + ' carte diverse su ' + Object.keys(CARDS).length + ' · ' + MOE.icon('polvere') + p.dust + ' Polvere di Eternia</p>' +
        '<div class="tabs">' + tabs + '</div><div class="cardgrid">' + grid + '</div>' + this.brandFooter());
    },

    showCardInfo(id) {
      const p = this.profile;
      const c = CARDS[id];
      const n = MOE.owned(p, id);
      const rec = p.collection[id] || { holo: 0 };
      const cost = MOE.craftCost(id);
      const canCraft = MOE.canCraft(p, id);
      const full = n >= MOE.maxCopies(id);
      this.modal(
        '<div class="dcard ' + MOE.frameClass(c) + (n ? '' : ' nonposs') + '" style="--via:' + viaColor(c) + '">' +
        '<div class="dhead"><span class="dname">' + esc(c.name) + '</span>' + MOE.costHTML(c.costObj) + '</div>' +
        MOE.art(id, 'dart') +
        '<div class="dtype">' + MOE.typeMark(c) + TYPE_LABEL[c.type] + ' · ' + FACTION_LABEL[c.faction] + ' · ' + c.rarity + MOE.rarityMark(c) + '</div>' +
        '<div class="dtext">' + esc(c.text) + '</div>' +
        (c.back ? '<div class="dline dim">Retro: ' + esc(c.back.name) + ' ' + c.back.atk + '/' + c.back.def + ' — ' + esc(c.back.text) + '</div>' : '') +
        (c.type === 'guerriero' ? '<div class="dstat">' + c.atk + '/' + c.def + '</div>' : '') +
        '<div class="dline">Possiedi ' + n + '/' + MOE.maxCopies(id) + (rec.holo ? ' · ✦ ' + rec.holo + ' olografica Grayskull' : '') + '</div>' +
        '<div class="dback">' + MOE.GP_LOGO_SVG(16) + ' GPverse</div></div>' +
        '<div class="mbtns">' +
        (full ? '' : '<button class="btn primary" data-nav="craft" data-id="' + id + '"' + (canCraft ? '' : ' disabled') + '>Crea · ' + cost + MOE.icon('polvere') + '</button>') +
        '<button class="btn ghost" data-nav="closemodal">Chiudi</button></div>' +
        (!full && !canCraft ? '<p class="note center-t">Ti servono ' + (cost - p.dust) + ' Polvere in più</p>' : ''));
    },

    // ---------------------------------------------------------
    // mazzi
    // ---------------------------------------------------------
    showDecks() {
      const p = this.profile;
      const section = (f) => {
        const rows = MOE.decksFor(p, f).map((d) => {
          const errs = MOE.validateDeck(p, d);
          return '<button class="deckrow' + (errs.length ? ' invalid' : '') + '" data-nav="editdeck" data-id="' + esc(d.id) + '">' +
            '<b>' + esc(d.name) + '</b><span class="svie">' + this.viePips(d.vie) + '</span>' +
            '<span>' + (d.starter ? 'Iniziale · tocca per copiarlo' : MOE.deckCount(d) + '/30' + (errs.length ? ' · da completare' : ' · pronto')) + '</span></button>';
        }).join('');
        return '<h3 class="dsec">' + MOE.art(f === 'eroi' ? 'adam_b' : 'skeletor') + (f === 'eroi' ? 'Eroi' : 'Malvagi') + '</h3><div class="decklist">' + rows + '</div>' +
          '<button class="btn ghost wide" data-nav="newdeck" data-id="' + f + '">+ Nuovo mazzo ' + (f === 'eroi' ? 'Eroi' : 'Malvagi') + '</button>';
      };
      this.screen('decks', this.topbar('Mazzi') + section('eroi') + section('malvagi') + this.brandFooter());
    },

    editDeck(d) {
      this.editing = d;
      this.editorFilter = 'tutte';
      this.renderEditor();
    },

    toggleVia(v) {
      const d = this.editing;
      if (!d || !MOE.allowedVie(d.faction).includes(v)) return;
      if (d.vie.includes(v)) {
        if (d.vie.length === 1) { this.toast('Serve almeno una Via'); return; }
        d.vie = d.vie.filter((x) => x !== v);
      } else {
        if (d.vie.length >= 2) { this.toast('Massimo 2 Vie: togline una'); return; }
        d.vie.push(v);
      }
      let removed = 0;
      for (const id in d.list) if (!MOE.cardFitsDeck(id, d.faction, d.vie)) { removed += d.list[id]; delete d.list[id]; }
      if (removed) this.toast('Tolte ' + removed + ' carte fuori dalle Vie scelte');
      this.renderEditor();
    },

    changeCount(id, delta) {
      const d = this.editing;
      if (!d) return;
      const cur = d.list[id] || 0;
      const max = Math.min(MOE.maxCopies(id), MOE.owned(this.profile, id));
      const next = cur + delta;
      if (next < 0) return;
      if (next > max) { this.toast(max < MOE.maxCopies(id) ? 'Ne possiedi solo ' + max : 'Massimo ' + max + ' copi' + (max === 1 ? 'a' : 'e')); return; }
      if (delta > 0 && MOE.deckCount(d) >= MOE.DECK_SIZE) { this.toast('Il mazzo è già a 30 carte'); return; }
      if (next === 0) delete d.list[id]; else d.list[id] = next;
      this.renderEditor(true);
    },

    renderEditor(keepScroll) {
      const d = this.editing;
      const p = this.profile;
      const scroller = this.root.querySelector('.edlist');
      const y = keepScroll && scroller ? scroller.scrollTop : 0;
      const count = MOE.deckCount(d);
      const errs = MOE.validateDeck(p, d);
      const vieBtns = MOE.allowedVie(d.faction).map((v) =>
        '<button class="viebtn' + (d.vie.includes(v) ? ' on' : '') + '" data-nav="via" data-id="' + v + '" style="--c:' + MOE.VIE[v].color + '">' +
        v + ' · ' + MOE.VIE[v].name + '</button>').join('');
      const f = this.editorFilter;
      const ids = Object.keys(CARDS)
        .filter((id) => MOE.cardFitsDeck(id, d.faction, d.vie) && MOE.owned(p, id) > 0)
        .filter((id) => f !== 'mazzo' || d.list[id])
        .sort((a, b) => MOE.cmc(CARDS[a].costObj) - MOE.cmc(CARDS[b].costObj) || CARDS[a].name.localeCompare(CARDS[b].name));
      const rows = ids.map((id) => {
        const c = CARDS[id];
        const k = d.list[id] || 0;
        return '<div class="edrow' + (k ? ' in' : '') + '">' +
          '<span class="edicon" data-nav="cardinfo" data-id="' + id + '">' + MOE.art(id) + '</span>' +
          '<span class="edname" data-nav="cardinfo" data-id="' + id + '"><b>' + esc(c.name) + '</b><small>' + TYPE_LABEL[c.type] +
          (c.type === 'guerriero' ? ' ' + c.atk + '/' + c.def : '') + ' · possiedi ' + MOE.owned(p, id) + '</small></span>' +
          MOE.costHTML(c.costObj) +
          '<button class="cnt" data-nav="sub" data-id="' + id + '">−</button><b class="k">' + k + '</b>' +
          '<button class="cnt" data-nav="add" data-id="' + id + '">+</button></div>';
      }).join('') || '<p class="note center-t">Nessuna carta: cambia le Vie o apri bustine.</p>';
      const tabs = [['tutte', 'Disponibili'], ['mazzo', 'Nel mazzo']]
        .map(([k, l]) => '<button class="tab' + (k === f ? ' on' : '') + '" data-nav="deckfilter" data-id="' + k + '">' + l + '</button>').join('');
      this.screen('editor', this.topbar(d.faction === 'eroi' ? 'Mazzo Eroi' : 'Mazzo Malvagi', 'decks') +
        '<input id="deckname" class="deckname" maxlength="32" value="' + esc(d.name) + '" aria-label="Nome del mazzo">' +
        '<div class="viebar">' + vieBtns + '</div>' +
        '<div class="edhead"><span class="edcount' + (count === 30 ? ' ok' : '') + '">' + count + '/30</span>' +
        '<span class="ederr">' + (errs.length ? esc(errs[0]) : 'Pronto per giocare') + '</span></div>' +
        '<div class="tabs">' + tabs + '</div>' +
        '<div class="edlist">' + rows + '</div>' +
        '<div class="mbtns edbtns">' +
        '<button class="btn primary" data-nav="savedeck">Salva</button>' +
        (p.decks.some((x) => x.id === d.id) ? '<button class="btn danger" data-nav="deldeck">Elimina</button>' : '') +
        '</div>');
      const sc = this.root.querySelector('.edlist');
      if (sc && y) sc.scrollTop = y;
    },

    saveDeck() {
      const d = this.editing;
      if (!d) return;
      d.name = (d.name || '').trim() || 'Mazzo senza nome';
      MOE.saveDeck(this.profile, d);
      const errs = MOE.validateDeck(this.profile, d);
      if (!errs.length) this.profile.activeDeck[d.faction] = d.id;
      this.save();
      this.toast(errs.length ? 'Salvato (da completare)' : 'Salvato e scelto per giocare');
      this.renderEditor(true);
    },

    confirmDelete() {
      this.modal('<h3>Eliminare il mazzo?</h3><p>' + esc(this.editing.name) + ' verrà cancellato. Le carte restano nella collezione.</p>' +
        '<div class="mbtns"><button class="btn danger" data-nav="deldeckyes">Elimina</button><button class="btn ghost" data-nav="closemodal">Annulla</button></div>');
    },

    // ---------------------------------------------------------
    // partita
    // ---------------------------------------------------------
    startGame(deckId) {
      const p = this.profile;
      const d = MOE.findDeck(p, deckId) || MOE.starterDeckEntry('eroi');
      if (MOE.validateDeck(p, d).length) { this.showDecks(); return; }
      this.lastDeckId = d.id;
      p.activeDeck[d.faction] = d.id;
      this.save();
      const enemySide = d.faction === 'eroi' ? 'malvagi' : 'eroi';
      this.root.innerHTML = '<div class="screen game" id="game"></div>';
      const ui = new MOE.GameUI(document.getElementById('game'));
      const human = new MOE.HumanController(ui);
      const cpu = new MOE.CpuController({ delay: 550 });
      const game = new MOE.Game({
        decks: [MOE.deckForGame(d), MOE.STARTER_DECKS[enemySide]],
        controllers: [human, cpu],
        names: [p.name || 'Giocatore', enemySide === 'eroi' ? 'CPU · Eroi' : 'CPU · Malvagi'],
        onUpdate: () => ui.render(),
        onLog: () => {}
      });
      ui.start(game, human);
      game.run().then((res) => this.onGameEnd(game, ui, res)).catch((e) => {
        console.error(e);
        ui.showModal('<h3>Errore</h3><p>' + esc(String(e && e.message)) + '</p><div class="mbtns"><button class="btn primary" data-nav="menu">Menu</button></div>');
      });
    },

    onGameEnd(game, ui, res) {
      const won = res.winner === 0;
      const pr = this.profile;
      if (won) { pr.gloria += res.stake; pr.wins++; pr.packs++; } else { pr.gloria = Math.max(0, pr.gloria - res.stake); pr.losses++; }
      this.save();
      ui.render();
      ui.showModal(
        '<div class="endbox ' + (won ? 'win' : 'lose') + '">' + MOE.GP_LOGO_SVG(56) +
        '<h2>' + (won ? 'Vittoria!' : 'Sconfitta') + '</h2>' +
        '<p>' + esc(res.reason) + '</p>' +
        '<p class="gl">' + (won ? '+' : '−') + res.stake + ' Gloria · totale ' + pr.gloria + '</p>' +
        (won ? '<p class="gl">' + MOE.icon('dono') + '+1 bustina</p>' : '') +
        '<div class="mbtns col"><button class="btn primary" data-nav="rematch">Rivincita</button>' +
        (won ? '<button class="btn shout" data-nav="packs">Apri le bustine</button>' : '') +
        '<button class="btn ghost" data-nav="menu">Menu</button></div></div>');
    },

    registerSW() {
      try {
        if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
          navigator.serviceWorker.register('sw.js').catch(() => {});
        }
      } catch (e) { /* ambiente senza service worker */ }
    }
  };

  MOE.App = App;
  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => App.init());
  }
})(globalThis.MOE = globalThis.MOE || {});
