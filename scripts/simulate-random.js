// GPverse — Masters of Eternia TCG — partite CPU contro CPU con mazzi casuali validi:
// mette alla prova tutte le carte, non solo quelle dei mazzi iniziali.
// Uso: node scripts/simulate-random.js [partite]
'use strict';
['version', 'cards', 'engine', 'collection', 'ai'].forEach((f) => require('../src/' + f + '.js'));
const MOE = globalThis.MOE;
const N = parseInt(process.argv[2] || '300', 10);

function randomDeck(faction) {
  const allowed = MOE.allowedVie(faction);
  const vie = MOE.shuffle(allowed.slice()).slice(0, 2);
  const pool = Object.keys(MOE.CARDS).filter((id) => MOE.cardFitsDeck(id, faction, vie));
  const list = {};
  let n = 0, guard = 0;
  while (n < MOE.DECK_SIZE && guard++ < 5000) {
    const id = pool[Math.floor(Math.random() * pool.length)];
    if ((list[id] || 0) < MOE.maxCopies(id)) { list[id] = (list[id] || 0) + 1; n++; }
  }
  const d = { name: 'Casuale ' + faction, faction, vie, list };
  return MOE.validateDeck(null, d).length ? null : d;
}

(async () => {
  const seen = new Set();
  let played = 0, turns = 0;
  const wins = { eroi: 0, malvagi: 0 };
  while (played < N) {
    const a = randomDeck('eroi'), b = randomDeck('malvagi');
    if (!a || !b) continue;
    for (const d of [a, b]) Object.keys(d.list).forEach((id) => seen.add(id));
    const g = new MOE.Game({ decks: [a, b], controllers: [new MOE.CpuController(), new MOE.CpuController()], names: ['Eroi', 'Malvagi'] });
    const r = await g.run();
    wins[r.winner === 0 ? 'eroi' : 'malvagi']++;
    turns += g.turn; played++;
  }
  const missing = Object.keys(MOE.CARDS).filter((id) => !seen.has(id));
  console.log('Partite', played, 'vittorie', wins, 'turni medi', (turns / played).toFixed(1), 'carte mai usate:', missing.length ? missing : 'nessuna');
})().catch((e) => { console.error(e); process.exit(1); });
