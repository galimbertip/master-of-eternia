/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: collection.js — profilo, collezione, bustine, Polvere di
 *  Eternia, Scelta della Maga e mazzi personali (v0.4.0)
 *  Nessun DOM: si può testare in node.
 * ============================================================
 */
(function (MOE) {
  'use strict';

  const CARDS = MOE.CARDS;
  const STORE_KEY = 'moe.profile';
  const DAY = 24 * 60 * 60 * 1000;

  const RARITIES = ['comune', 'non comune', 'rara', 'leggendaria'];
  // Polvere ottenuta sciogliendo un doppione / costo per creare la carta
  const DUST_VALUE = { 'comune': 5, 'non comune': 10, 'rara': 25, 'leggendaria': 100 };
  const CRAFT_COST = { 'comune': 20, 'non comune': 40, 'rara': 100, 'leggendaria': 400 };
  const HOLO_CHANCE = 0.06; // versione Grayskull olografica, solo estetica
  const DECK_SIZE = 30;
  const FIRST_GIFT_PACKS = 3;

  MOE.RARITIES = RARITIES;
  MOE.DUST_VALUE = DUST_VALUE;
  MOE.CRAFT_COST = CRAFT_COST;
  MOE.DECK_SIZE = DECK_SIZE;

  const allIds = () => Object.keys(CARDS);
  MOE.maxCopies = (id) => (CARDS[id].legend ? 1 : 3);

  // ---------------------------------------------------------
  // profilo
  // ---------------------------------------------------------
  function starterCollection() {
    const coll = {};
    for (const k in MOE.STARTER_DECKS) {
      const list = MOE.STARTER_DECKS[k].list;
      for (const id in list) coll[id] = { n: Math.max(coll[id] ? coll[id].n : 0, list[id]), holo: 0 };
    }
    return coll;
  }

  function newProfile() {
    return {
      v: 2,
      name: 'Giocatore',
      gloria: 0, wins: 0, losses: 0,
      collection: starterCollection(),
      dust: 0,
      packs: FIRST_GIFT_PACKS,
      lastDailyPack: 0,
      lastMagaPick: 0,
      decks: [],
      activeDeck: { eroi: 'starter-eroi', malvagi: 'starter-malvagi' },
      opened: 0
    };
  }

  /** porta un profilo vecchio (v0.3.0) al formato attuale */
  MOE.migrateProfile = function (p) {
    if (!p || typeof p !== 'object') return newProfile();
    if (p.v === 2) {
      // nuove carte del set base aggiunte in futuro: nessuna azione
      return p;
    }
    const fresh = newProfile();
    fresh.name = p.name || fresh.name;
    fresh.gloria = p.gloria || 0;
    fresh.wins = p.wins || 0;
    fresh.losses = p.losses || 0;
    return fresh;
  };

  MOE.loadProfile = function (storage) {
    try {
      const raw = storage && storage.getItem(STORE_KEY);
      if (raw) return MOE.migrateProfile(JSON.parse(raw));
    } catch (e) { /* storage non disponibile o dati rovinati */ }
    return newProfile();
  };

  MOE.saveProfile = function (storage, p) {
    try { storage && storage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) { /* ignora */ }
  };

  MOE.newProfile = newProfile;

  MOE.owned = (p, id) => (p.collection[id] ? p.collection[id].n : 0);

  // ---------------------------------------------------------
  // bustine
  // ---------------------------------------------------------
  function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
  function byRarity(r) { return allIds().filter((id) => CARDS[id].rarity === r); }

  /** 5 carte: 3 comuni, 1 non comune, 1 rara (20% leggendaria) */
  MOE.rollPack = function (rng) {
    rng = rng || Math.random;
    const slots = ['comune', 'comune', 'comune', 'non comune', rng() < 0.2 ? 'leggendaria' : 'rara'];
    return slots.map((r) => ({ id: pick(byRarity(r), rng), holo: rng() < HOLO_CHANCE }));
  };

  /**
   * aggiunge carte alla collezione; le copie oltre il massimo utile
   * si sciolgono in Polvere di Eternia (le olografiche restano: sono estetica)
   */
  MOE.addCards = function (p, cards) {
    const out = [];
    for (const c of cards) {
      const rec = p.collection[c.id] || (p.collection[c.id] = { n: 0, holo: 0 });
      const isNew = rec.n === 0;
      let dust = 0;
      if (c.holo) rec.holo++;
      if (rec.n < MOE.maxCopies(c.id)) rec.n++;
      else { dust = DUST_VALUE[CARDS[c.id].rarity]; p.dust += dust; }
      out.push({ id: c.id, holo: !!c.holo, isNew, dust });
    }
    return out;
  };

  MOE.openPack = function (p, rng) {
    if (p.packs <= 0) return null;
    p.packs--;
    p.opened = (p.opened || 0) + 1;
    return MOE.addCards(p, MOE.rollPack(rng));
  };

  MOE.dailyPackReady = (p, now) => (now || Date.now()) - (p.lastDailyPack || 0) >= DAY;
  MOE.claimDailyPack = function (p, now) {
    now = now || Date.now();
    if (!MOE.dailyPackReady(p, now)) return false;
    p.lastDailyPack = now;
    p.packs++;
    return true;
  };
  MOE.msUntilDaily = (p, now) => Math.max(0, DAY - ((now || Date.now()) - (p.lastDailyPack || 0)));

  // ---------------------------------------------------------
  // Scelta della Maga: 5 carte coperte, ne scegli una al giorno
  // ---------------------------------------------------------
  MOE.magaReady = (p, now) => (now || Date.now()) - (p.lastMagaPick || 0) >= DAY;
  MOE.magaDeal = function (rng) { return MOE.shuffle(MOE.rollPack(rng)); };
  MOE.magaTake = function (p, dealt, index, now) {
    if (!MOE.magaReady(p, now)) return null;
    p.lastMagaPick = now || Date.now();
    return MOE.addCards(p, [dealt[index]])[0];
  };

  // ---------------------------------------------------------
  // creazione con la Polvere
  // ---------------------------------------------------------
  MOE.craftCost = (id) => CRAFT_COST[CARDS[id].rarity];
  MOE.canCraft = (p, id) => MOE.owned(p, id) < MOE.maxCopies(id) && p.dust >= MOE.craftCost(id);
  MOE.craft = function (p, id) {
    if (!MOE.canCraft(p, id)) return false;
    p.dust -= MOE.craftCost(id);
    MOE.addCards(p, [{ id, holo: false }]);
    return true;
  };

  // ---------------------------------------------------------
  // mazzi
  // ---------------------------------------------------------
  /** la carta può stare in un mazzo di quella fazione e quelle Vie? */
  MOE.cardFitsDeck = function (id, faction, vie) {
    const c = CARDS[id];
    if (c.faction !== 'neutrale' && c.faction !== faction) return false;
    return c.vie.every((v) => vie.includes(v));
  };

  MOE.allowedVie = (faction) => Object.keys(MOE.VIE).filter((v) => !(faction === 'eroi' && v === 'O') && !(faction === 'malvagi' && v === 'G'));

  MOE.deckCount = (d) => Object.values(d.list).reduce((s, n) => s + n, 0);

  /** elenco problemi del mazzo (vuoto = valido) */
  MOE.validateDeck = function (p, d) {
    const errs = [];
    if (!d.vie.length || d.vie.length > 2) errs.push('Servono 1 o 2 Vie del Potere');
    const allowed = MOE.allowedVie(d.faction);
    if (d.vie.some((v) => !allowed.includes(v))) errs.push('Via non disponibile per questa fazione');
    const n = MOE.deckCount(d);
    if (n !== DECK_SIZE) errs.push('Il mazzo ha ' + n + ' carte su ' + DECK_SIZE);
    for (const id in d.list) {
      const k = d.list[id];
      if (!CARDS[id]) { errs.push('Carta sconosciuta: ' + id); continue; }
      if (!MOE.cardFitsDeck(id, d.faction, d.vie)) errs.push(CARDS[id].name + ' non è adatta a questo mazzo');
      if (k > MOE.maxCopies(id)) errs.push(CARDS[id].name + ': troppe copie');
      if (p && !d.starter && k > MOE.owned(p, id)) errs.push(CARDS[id].name + ': ne possiedi solo ' + MOE.owned(p, id));
    }
    return errs;
  };

  MOE.starterDeckEntry = function (faction) {
    const s = MOE.STARTER_DECKS[faction];
    return { id: 'starter-' + faction, name: s.name, faction, vie: s.vie.slice(), list: Object.assign({}, s.list), starter: true };
  };

  /** tutti i mazzi giocabili per una fazione (iniziale + personali) */
  MOE.decksFor = function (p, faction) {
    return [MOE.starterDeckEntry(faction)].concat(p.decks.filter((d) => d.faction === faction));
  };

  MOE.findDeck = function (p, id) {
    if (id === 'starter-eroi') return MOE.starterDeckEntry('eroi');
    if (id === 'starter-malvagi') return MOE.starterDeckEntry('malvagi');
    return p.decks.find((d) => d.id === id) || null;
  };

  MOE.saveDeck = function (p, d) {
    if (d.starter) return false;
    for (const id in d.list) if (!d.list[id]) delete d.list[id];
    const i = p.decks.findIndex((x) => x.id === d.id);
    if (i >= 0) p.decks[i] = d; else p.decks.push(d);
    return true;
  };

  MOE.deleteDeck = function (p, id) {
    p.decks = p.decks.filter((d) => d.id !== id);
    for (const f in p.activeDeck) if (p.activeDeck[f] === id) p.activeDeck[f] = 'starter-' + f;
  };

  MOE.newDeck = function (faction) {
    return {
      id: 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      name: faction === 'eroi' ? 'Nuovo mazzo Eroi' : 'Nuovo mazzo Malvagi',
      faction,
      vie: faction === 'eroi' ? ['G'] : ['O'],
      list: {}
    };
  };

  /** il mazzo pronto per il motore di gioco */
  MOE.deckForGame = function (d) {
    return { name: d.name, faction: d.faction, vie: d.vie.slice(), list: Object.assign({}, d.list) };
  };
})(globalThis.MOE = globalThis.MOE || {});
