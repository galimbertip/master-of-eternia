// GPverse — Masters of Eternia TCG — test della logica di collezione (node scripts/test-collection.js)
'use strict';
const assert = require('assert');
['version', 'cards', 'engine', 'collection'].forEach((f) => require('../src/' + f + '.js'));
const MOE = globalThis.MOE;

// profilo nuovo: mazzi iniziali validi e 3 bustine in regalo
let p = MOE.newProfile();
assert.strictEqual(p.packs, 3);
for (const f of ['eroi', 'malvagi']) assert.deepStrictEqual(MOE.validateDeck(p, MOE.starterDeckEntry(f)), []);

// migrazione dal profilo v0.3.0
const old = { gloria: 7, wins: 3, losses: 2, name: 'Giocatore' };
const mig = MOE.migrateProfile(old);
assert.strictEqual(mig.gloria, 7); assert.strictEqual(mig.v, 2); assert.ok(mig.collection.adam);

// bustine: 5 carte, rarità giuste, limiti di copie rispettati
for (let i = 0; i < 2000; i++) {
  const pack = MOE.rollPack();
  assert.strictEqual(pack.length, 5);
  assert.ok(['rara', 'leggendaria'].includes(MOE.CARDS[pack[4].id].rarity));
}
p.packs = 500;
while (p.packs) MOE.openPack(p);
for (const id in p.collection) assert.ok(p.collection[id].n <= MOE.maxCopies(id), id);
assert.ok(p.dust > 0, 'i doppioni danno Polvere');

// creazione con la Polvere
p = MOE.newProfile();
p.dust = 1000;
assert.ok(MOE.canCraft(p, 'orko'));
MOE.craft(p, 'orko');
assert.strictEqual(MOE.owned(p, 'orko'), 1);
assert.strictEqual(p.dust, 1000 - MOE.CRAFT_COST['non comune']);
assert.ok(!MOE.canCraft(p, 'adam'), 'Adam già posseduto (max 1)');

// pacco giornaliero e Scelta della Maga: una volta ogni 24 ore
p = MOE.newProfile();
const t0 = 1_800_000_000_000;
assert.ok(MOE.claimDailyPack(p, t0));
assert.ok(!MOE.claimDailyPack(p, t0 + 1000));
assert.ok(MOE.claimDailyPack(p, t0 + 24 * 3600 * 1000));
const dealt = MOE.magaDeal();
assert.ok(MOE.magaTake(p, dealt, 2, t0));
assert.strictEqual(MOE.magaTake(p, dealt, 1, t0 + 5), null);

// validazione mazzi
const d = MOE.newDeck('eroi');
d.vie = ['G', 'O'];
assert.ok(MOE.validateDeck(p, d).some((e) => e.includes('Via')));
d.vie = ['G', 'T'];
d.list = Object.assign({}, MOE.STARTER_DECKS.eroi.list);
assert.deepStrictEqual(MOE.validateDeck(p, d), []);
d.list.skeletor = 1; d.list.teela = 2;
assert.ok(MOE.validateDeck(p, d).some((e) => e.includes('Skeletor')));
assert.ok(!MOE.cardFitsDeck('orko', 'eroi', ['G', 'T']));
assert.ok(MOE.cardFitsDeck('guardia', 'malvagi', ['O']));

console.log('test collezione: tutto ok');
