/*
 * GPverse — Masters of Eternia TCG — genera docs/carte.md da src/cards.js
 *   node scripts/gen-cards-md.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
require('../src/version.js');
require('../src/cards.js');
const MOE = globalThis.MOE;

const TYPE = { guerriero: 'Guerriero', arma: 'Arma', mezzo: 'Mezzo', magia: 'Magia', rapida: 'Magia Rapida', luogo: 'Luogo' };
const cards = Object.values(MOE.CARDS);
const groups = [
  ['Eroi', (c) => c.faction === 'eroi' && c.type !== 'luogo'],
  ['Malvagi', (c) => c.faction === 'malvagi' && c.type !== 'luogo'],
  ['Neutrali', (c) => c.faction === 'neutrale' && c.type !== 'luogo'],
  ['Luoghi', (c) => c.type === 'luogo']
];

let md = '# Carte — set base\n\n';
md += '> Generato da `src/cards.js` (GPverse · Masters of Eternia TCG v' + MOE.APP_VERSION + '). Non modificare a mano: `node scripts/gen-cards-md.js`.\n\n';
md += 'Sigle delle Vie: ' + Object.entries(MOE.VIE).map(([k, v]) => '**' + k + '** ' + v.name).join(', ') + '.\n';

for (const [title, pred] of groups) {
  md += '\n## ' + title + '\n\n| Nome | Tipo | Costo | A/D | Effetto | Rarità |\n| --- | --- | --- | --- | --- | --- |\n';
  for (const c of cards.filter(pred)) {
    const ad = c.type === 'guerriero' ? c.atk + '/' + c.def + (c.back ? ' → ' + c.back.atk + '/' + c.back.def : '')
      : (c.type === 'arma' || c.type === 'mezzo') ? '+' + c.atk + '/+' + c.def : '–';
    const name = c.name + (c.back ? ' / ' + c.back.name : '');
    const text = c.text + (c.back ? ' **' + c.back.name + ':** ' + c.back.text : '');
    md += '| ' + name + ' | ' + TYPE[c.type] + ' | `' + c.cost + '` | ' + ad + ' | ' + text.replace(/\|/g, '/') + ' | ' + c.rarity + ' |\n';
  }
}

md += '\n## Mazzi iniziali\n';
for (const k in MOE.STARTER_DECKS) {
  const d = MOE.STARTER_DECKS[k];
  md += '\n### ' + d.name + ' (' + d.faction + ', Vie ' + d.vie.join(' + ') + ', ' + MOE.deckSize(d) + ' carte)\n\n';
  for (const id in d.list) md += '- ' + d.list[id] + '× ' + MOE.CARDS[id].name + '\n';
}

fs.writeFileSync(path.join(__dirname, '..', 'docs', 'carte.md'), md);
console.log('docs/carte.md aggiornato');
