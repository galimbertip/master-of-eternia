// GPverse — Masters of Eternia TCG — simulazione CPU contro CPU (node scripts/simulate.js [partite])
require('../src/version.js');
require('../src/cards.js');
require('../src/engine.js');
require('../src/ai.js');
const MOE = globalThis.MOE;
const N = parseInt(process.argv[2] || '200', 10);
(async () => {
  const wins = { eroi: 0, malvagi: 0 };
  const reasons = {};
  let turns = 0;
  for (let i = 0; i < N; i++) {
    const g = new MOE.Game({
      decks: [MOE.STARTER_DECKS.eroi, MOE.STARTER_DECKS.malvagi],
      controllers: [new MOE.CpuController(), new MOE.CpuController()],
      names: ['Eroi', 'Malvagi']
    });
    const r = await g.run();
    wins[r.winner === 0 ? 'eroi' : 'malvagi']++;
    const key = r.reason.replace(/^(Eroi|Malvagi) /, 'X ');
    reasons[key] = (reasons[key] || 0) + 1;
    turns += g.turn;
  }
  console.log('Partite', N, 'vittorie', wins, 'turni medi', (turns / N).toFixed(1));
  console.log(reasons);
})().catch((e) => { console.error(e); process.exit(1); });
