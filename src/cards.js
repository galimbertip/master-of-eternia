/*
 * ============================================================
 *  GPverse — Masters of Eternia TCG
 *  File: cards.js — set base (regolamento v0.2.0 + 2 neutrali)
 * ============================================================
 */
(function (MOE) {
  'use strict';

  // Vie del Potere
  MOE.VIE = {
    G: { name: 'Grayskull', color: '#e8c547' },
    A: { name: 'Arcano', color: '#4d8fe0' },
    B: { name: 'Bestia', color: '#4caf50' },
    T: { name: 'Tecnologia', color: '#e0623a' },
    O: { name: 'Ombra', color: '#8e5bc7' }
  };

  // type: guerriero | arma | mezzo | magia | rapida | luogo
  const C = [
    // ---------------- EROI ----------------
    { id: 'adam', name: 'Principe Adam', faction: 'eroi', type: 'guerriero', cost: '1G', atk: 1, def: 1, rarity: 'leggendaria', legend: true,
      text: 'Trasformazione 3G, in qualsiasi momento; gratis con la Spada del Potere.',
      back: { name: 'He-Man', atk: 6, def: 6, kw: ['travolgere'], text: 'Travolgere. Costante: gli altri tuoi Eroi +1/+1.' } },
    { id: 'cringer', name: 'Cringer', faction: 'eroi', type: 'guerriero', cost: '1B', atk: 1, def: 2, rarity: 'rara',
      text: 'Trasformazione gratis se controlli He-Man.',
      back: { name: 'Battle Cat', atk: 4, def: 4, kw: ['carica'], text: 'Carica. Quando attacca insieme a He-Man, He-Man ha +2/+0.' } },
    { id: 'orko', name: 'Orko', faction: 'eroi', type: 'guerriero', cost: '1A', atk: 0, def: 2, kw: ['volo'], rarity: 'non comune',
      text: 'Volo. Entrata: effetto a caso tra pesca 1, 2 danni a un Guerriero, un tuo Guerriero +2/+2 fino a fine turno.' },
    { id: 'teela', name: 'Teela', faction: 'eroi', type: 'guerriero', cost: '2G', atk: 2, def: 2, kw: ['squadra', 'vigilanza'], rarity: 'comune',
      text: 'Squadra. Vigilanza.' },
    { id: 'buzzoff', name: 'Buzz-Off', faction: 'eroi', type: 'guerriero', cost: '2B', atk: 2, def: 1, kw: ['volo'], rarity: 'comune',
      text: 'Volo.' },
    { id: 'manatarms', name: 'Man-At-Arms', faction: 'eroi', type: 'guerriero', cost: '3T', atk: 2, def: 4, rarity: 'non comune',
      text: 'Costante: le tue Armi e i tuoi Mezzi costano 1 in meno.' },
    { id: 'stratos', name: 'Stratos', faction: 'eroi', type: 'guerriero', cost: '3B', atk: 3, def: 2, kw: ['volo'], rarity: 'comune',
      text: 'Volo.' },
    { id: 'manefaces', name: 'Man-E-Faces', faction: 'eroi', type: 'guerriero', cost: '3A', atk: 3, def: 3, rarity: 'rara',
      text: 'Entrata: scegli Uomo (pesca 1), Robot (+2/+2) o Mostro (Corruzione 2).' },
    { id: 'ramman', name: 'Ram Man', faction: 'eroi', type: 'guerriero', cost: '4T', atk: 4, def: 5, kw: ['travolgere'], rarity: 'comune',
      text: 'Travolgere.' },
    { id: 'maga', name: 'La Maga', faction: 'eroi', type: 'guerriero', cost: '4A', atk: 1, def: 4, kw: ['volo'], rarity: 'rara',
      text: 'Volo. Esaurisci: previeni il prossimo danno a un tuo Guerriero in questo turno.' },
    { id: 'randor', name: 'Re Randor', faction: 'eroi', type: 'guerriero', cost: '5G', atk: 4, def: 5, rarity: 'rara',
      text: 'Costante: gli altri tuoi Guerrieri hanno +0/+1 e Vigilanza.' },
    { id: 'spada', name: 'Spada del Potere', faction: 'eroi', type: 'arma', cost: '2G', atk: 3, def: 0, equip: 2, rarity: 'leggendaria', legend: true,
      text: '+3/+0. Equipaggia 2. Su Adam: Trasformazione gratis.' },
    { id: 'windraider', name: 'Wind Raider', faction: 'eroi', type: 'mezzo', cost: '2T', atk: 1, def: 0, equip: 1, grants: ['volo'], rarity: 'comune',
      text: '+1/+0. Equipaggia 1. Il Guerriero equipaggiato ha Volo.' },
    { id: 'battleram', name: 'Battle Ram', faction: 'eroi', type: 'mezzo', cost: '3T', atk: 2, def: 2, equip: 2, grants: ['travolgere'], rarity: 'non comune',
      text: '+2/+2. Equipaggia 2. Il Guerriero equipaggiato ha Travolgere.' },
    { id: 'potere', name: 'Per il potere di Grayskull!', faction: 'eroi', type: 'rapida', cost: '1G', rarity: 'leggendaria', legend: true,
      text: 'Un tuo Guerriero +3/+3 fino a fine turno; se è Adam, si trasforma subito. Conta come il tuo grido.' },
    { id: 'incanto', name: 'Incanto Respinto', faction: 'eroi', type: 'rapida', cost: '2A', rarity: 'non comune', responseOnly: true,
      text: 'Annulla una Magia o Magia Rapida.' },

    // ---------------- MALVAGI ----------------
    { id: 'panthor', name: 'Panthor', faction: 'malvagi', type: 'guerriero', cost: '1B', atk: 1, def: 1, rarity: 'rara',
      text: 'Trasformazione gratis se controlli Skeletor.',
      back: { name: 'Panthor Scatenato', atk: 4, def: 3, kw: ['carica'], text: 'Carica. Costante: Skeletor ha +2/+0.' } },
    { id: 'clawful', name: 'Clawful', faction: 'malvagi', type: 'guerriero', cost: '2T', atk: 3, def: 2, rarity: 'comune',
      text: 'Entrata: un Cristallo dell\'avversario resta esausto nel suo prossimo turno.' },
    { id: 'beastman', name: 'Beast Man', faction: 'malvagi', type: 'guerriero', cost: '2B', atk: 2, def: 2, rarity: 'comune',
      text: 'Costante: gli altri tuoi Guerrieri di Via Bestia hanno +1/+0.' },
    { id: 'triklops', name: 'Tri-Klops', faction: 'malvagi', type: 'guerriero', cost: '2T', atk: 2, def: 2, rarity: 'non comune',
      text: 'Entrata: guarda le prime 3 carte del tuo mazzo e rimettile nell\'ordine che vuoi.' },
    { id: 'evillyn', name: 'Evil-Lyn', faction: 'malvagi', type: 'guerriero', cost: '3A', atk: 2, def: 3, rarity: 'rara',
      text: 'Entrata: Corruzione 3.' },
    { id: 'trapjaw', name: 'Trap Jaw', faction: 'malvagi', type: 'guerriero', cost: '3T', atk: 3, def: 3, rarity: 'non comune',
      text: 'Entrata: distruggi un\'Arma o un Mezzo.' },
    { id: 'merman', name: 'Mer-Man', faction: 'malvagi', type: 'guerriero', cost: '3A', atk: 3, def: 3, rarity: 'comune',
      text: 'Costante: +2/+0 se è in gioco un Luogo d\'acqua.' },
    { id: 'faker', name: 'Faker', faction: 'malvagi', type: 'guerriero', cost: '4O', atk: 0, def: 0, rarity: 'rara',
      text: 'Entrata: diventa una copia dell\'Attacco/Difesa di un Eroe in campo.' },
    { id: 'whiplash', name: 'Whiplash', faction: 'malvagi', type: 'guerriero', cost: '4B', atk: 4, def: 4, rarity: 'non comune',
      text: 'Entrata: fai tornare in mano al proprietario un Guerriero avversario.' },
    { id: 'skeletor', name: 'Skeletor', faction: 'malvagi', type: 'guerriero', cost: '4OO', atk: 5, def: 5, rarity: 'leggendaria', legend: true,
      text: 'Costante: i Guerrieri avversari hanno -1/-1.' },
    { id: 'havoc', name: 'Bastone di Havoc', faction: 'malvagi', type: 'arma', cost: '2O', atk: 2, def: 1, equip: 2, rarity: 'leggendaria', legend: true,
      text: '+2/+1. Equipaggia 2. Quando il Guerriero equipaggiato infligge danno a un Guerriero: Corruzione 1 su di lui.' },
    { id: 'roton', name: 'Roton', faction: 'malvagi', type: 'mezzo', cost: '3T', atk: 2, def: 1, equip: 2, rarity: 'non comune',
      text: '+2/+1. Equipaggia 2. Entrata: distruggi un Mezzo.' },
    { id: 'ombre', name: 'Ombre di Snake Mountain', faction: 'malvagi', type: 'magia', cost: '3O', rarity: 'rara',
      text: 'Tutti i Guerrieri avversari -2/-2 fino a fine turno.' },
    { id: 'fulmine', name: 'Fulmine Oscuro', faction: 'malvagi', type: 'rapida', cost: '1O', rarity: 'comune',
      text: '3 danni a un Guerriero o al giocatore.' },

    // ---------------- NEUTRALI (aggiunte v0.3.0) ----------------
    { id: 'guardia', name: 'Guardia di Eternos', faction: 'neutrale', type: 'guerriero', cost: '2', atk: 2, def: 2, kw: ['vigilanza'], rarity: 'comune',
      text: 'Vigilanza.' },
    { id: 'mercenario', name: 'Mercenario di Eternia', faction: 'neutrale', type: 'guerriero', cost: '3', atk: 3, def: 3, rarity: 'comune',
      text: 'Nessuna abilità.' },

    // ---------------- LUOGHI ----------------
    { id: 'castello', name: 'Castello Grayskull', faction: 'eroi', type: 'luogo', cost: '4G', rarity: 'leggendaria', legend: true,
      text: 'Eroi +0/+1. Inizio del tuo turno: se controlli più Guerrieri dell\'avversario, 1 segnalino Assedio. A 4 vinci.' },
    { id: 'snakemtn', name: 'Snake Mountain', faction: 'malvagi', type: 'luogo', cost: '4O', rarity: 'leggendaria', legend: true,
      text: 'Malvagi +1/+0. Inizio del tuo turno: se l\'avversario ha 10 PV o meno, 1 segnalino Conquista. A 3 vinci.' },
    { id: 'palazzo', name: 'Palazzo Reale di Eternos', faction: 'neutrale', type: 'luogo', cost: '2', rarity: 'non comune',
      text: 'I Guerrieri di costo 2 o meno hanno +1/+1.' },
    { id: 'palude', name: 'Palude di Vine', faction: 'neutrale', type: 'luogo', cost: '2', water: true, rarity: 'comune',
      text: 'I Guerrieri senza Volo hanno -1/-0. Luogo d\'acqua.' },
    { id: 'lago', name: 'Lago Mistico', faction: 'neutrale', type: 'luogo', cost: '2', water: true, rarity: 'comune',
      text: 'Le Magie e le Magie Rapide costano 1 in più. Luogo d\'acqua.' },
    { id: 'foresta', name: 'Foresta di Evergreen', faction: 'neutrale', type: 'luogo', cost: '2', rarity: 'comune',
      text: 'Ogni Mezzo dà +1/+1 in più.' },
    { id: 'pointdread', name: 'Torre di Point Dread', faction: 'neutrale', type: 'luogo', cost: '3', rarity: 'non comune',
      text: 'Inizio del tuo turno: guarda la prima carta del mazzo, puoi metterla in fondo.' },
    { id: 'valle', name: 'Valle del Terrore', faction: 'neutrale', type: 'luogo', cost: '3', rarity: 'rara',
      text: 'A fine turno muore ogni Guerriero con Difesa 1 o meno.' }
  ];

  MOE.parseCost = function (str) {
    const out = { generic: 0, colors: {} };
    const m = String(str).match(/^(\d*)([GABTO]*)$/);
    if (!m) return out;
    out.generic = m[1] ? parseInt(m[1], 10) : 0;
    for (const ch of m[2]) out.colors[ch] = (out.colors[ch] || 0) + 1;
    return out;
  };

  MOE.cmc = function (cost) {
    let n = cost.generic;
    for (const k in cost.colors) n += cost.colors[k];
    return n;
  };

  MOE.CARDS = {};
  for (const c of C) {
    c.kw = c.kw || [];
    c.costObj = MOE.parseCost(c.cost);
    c.vie = Object.keys(c.costObj.colors);
    c.mainVia = c.vie[0] || null;
    MOE.CARDS[c.id] = c;
  }

  // Mazzi iniziali (30 carte, 2 Vie ciascuno)
  MOE.STARTER_DECKS = {
    eroi: {
      name: 'Difensori di Grayskull',
      faction: 'eroi',
      vie: ['G', 'T'],
      list: {
        adam: 1, spada: 1, potere: 1, castello: 1,
        teela: 3, randor: 3, manatarms: 3, ramman: 3,
        windraider: 3, battleram: 3, guardia: 3, mercenario: 3, palazzo: 2
      }
    },
    malvagi: {
      name: 'Orde di Snake Mountain',
      faction: 'malvagi',
      vie: ['O', 'B'],
      list: {
        skeletor: 1, havoc: 1, snakemtn: 1,
        faker: 3, ombre: 3, fulmine: 3, panthor: 3, beastman: 3, whiplash: 3,
        guardia: 3, mercenario: 3, valle: 2, pointdread: 1
      }
    }
  };

  MOE.deckSize = function (deck) {
    let n = 0;
    for (const k in deck.list) n += deck.list[k];
    return n;
  };
})(globalThis.MOE = globalThis.MOE || {});
