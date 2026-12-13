// rooms.js — what happens inside each room type once the player steps onto it:
// battle rewards (gold + draft a card), the shop, rests, events, and treasure.
// Combat itself lives in combat.js; this file owns the between-fight economy.

import { G, gainGold, gainPotion, hasRelic, heal } from './state.js';
import { draftCards, cardPrice } from './cards.js';
import { draftRelic, draftPotion } from './relics.js';
import { startCombat } from './combat.js';
import { sfx } from './audio.js';

/** Step onto a map node and open whatever room it holds. */
export function enterNode(node) {
  G.currentNodeId = node.id;
  G.floor = node.floor;
  node.visited = true;
  G.stats.rooms++;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    if (node.type === 'elite') G.stats.elites++;
    if (node.type !== 'boss') G.stats.battles++;
    startCombat(node.type);
  } else if (node.type === 'shop') {
    G.reward = makeShop();
    G.go('shop');
  } else if (node.type === 'rest') {
    G.reward = { healed: 0, upgraded: null };
    G.go('rest');
  } else if (node.type === 'event') {
    G.reward = makeEvent();
    G.go('event');
  } else if (node.type === 'treasure') {
    const relic = draftRelic(G.rng, G.relics);
    const gold = gainGold(G.rng.int(30, 55));
    if (relic) G.relics.push(relic);
    G.reward = { relic, gold };
    sfx.coin();
    G.go('treasure');
  }
}

/** Called by combat.js on victory: boss ends the run, the rest pay out a reward screen. */
export function onCombatWon(kind) {
  if (kind === 'boss') { G.go('win'); return; }
  const goldBase = kind === 'elite' ? G.rng.int(45, 70) : G.rng.int(16, 32);
  const gold = gainGold(goldBase);
  const choices = draftCards(G.rng, hasRelic('ironTongs') ? 4 : 3, kind === 'elite' ? 0.06 : 0);
  let relic = null;
  if (kind === 'elite') {
    relic = draftRelic(G.rng, G.relics);
    if (relic) G.relics.push(relic);
  }
  let potion = null;
  if (G.rng.chance(0.4)) {
    potion = draftPotion(G.rng);
    if (!gainPotion(potion)) potion = null;
  }
  G.reward = { kind, gold, choices, relic, potion, picked: false };
  sfx.coin();
  G.go('reward');
}

export function onCombatLost() {
  G.go('lose');
}

/** Take one of the drafted reward cards into the deck. */
export function pickRewardCard(card) {
  if (!card || G.reward.picked) return;
  G.reward.picked = true;
  G.deck.push(card);
  sfx.card();
  G.refresh();
}

function makeShop() {
  const cards = draftCards(G.rng, 5, 0.03).map((card) => ({ card, price: cardPrice(card) + G.rng.int(-6, 10), sold: false }));
  const relic = draftRelic(G.rng, G.relics);
  return {
    cards,
    relic: relic ? { id: relic, price: G.rng.int(140, 190), sold: false } : null,
    potion: { id: draftPotion(G.rng), price: 52, sold: false },
    removePrice: 75,
    removed: false,
    message: '“Warm coals, warmer deals,” says the shopkeep.',
  };
}

export function shopBuyCard(item) {
  if (item.sold || G.gold < item.price) { sfx.error(); return; }
  G.gold -= item.price;
  item.sold = true;
  G.deck.push(item.card);
  G.reward.message = 'A fine addition to the deck.';
  sfx.coin();
  G.refresh();
}

export function shopBuyRelic() {
  const r = G.reward.relic;
  if (!r || r.sold || G.gold < r.price) { sfx.error(); return; }
  G.gold -= r.price;
  r.sold = true;
  G.relics.push(r.id);
  G.reward.message = 'It hums faintly with stored heat.';
  sfx.power();
  G.refresh();
}

export function shopBuyPotion() {
  const p = G.reward.potion;
  if (!p || p.sold || G.gold < p.price) { sfx.error(); return; }
  if (!gainPotion(p.id)) { G.reward.message = 'Your potion belt is full.'; G.refresh(); return; }
  G.gold -= p.price;
  p.sold = true;
  sfx.coin();
  G.refresh();
}

export function shopRemoveCard(card) {
  if (G.reward.removed || G.gold < G.reward.removePrice) { sfx.error(); return; }
  G.gold -= G.reward.removePrice;
  G.reward.removed = true;
  G.deck = G.deck.filter((c) => c.uid !== card.uid);
  G.reward.message = 'Into the ash it goes.';
  sfx.burn();
  G.refresh();
}

/** Rest: heal 30% (more with the Saint's Candle) — or upgrade instead. */
export function restHeal() {
  const base = Math.round(G.maxHp * 0.3);
  const amount = hasRelic('saintCandle') ? Math.round(base * 1.5) : base;
  G.reward.healed = heal(amount);
  sfx.heal();
  G.refresh();
}

export function restUpgrade(card) {
  card.up = true;
  G.reward.upgraded = card;
  if (hasRelic('saintCandle')) G.reward.healed = heal(6);
  sfx.power();
  G.refresh();
}

const EVENTS = [
  {
    id: 'shrine', title: 'Shrine of Cold Ash',
    text: 'A shrine of grey ash, still warm at the centre. Something glints inside — and something else watches from the dark.',
    choices: [
      { label: 'Reach into the ash', hint: 'Gain a relic, lose 8 HP',
        apply() { const r = draftRelic(G.rng, G.relics); if (r) G.relics.push(r); G.hp = Math.max(1, G.hp - 8); return r ? 'Your fingers close on a relic as the ash bites back.' : 'Only warm ash, and it bites.'; } },
      { label: 'Pray quietly', hint: 'Heal 12 HP',
        apply() { heal(12); return 'The warmth settles into your bones.'; } },
      { label: 'Leave it be', hint: 'Nothing happens',
        apply() { return 'You climb on. The watching thing approves.'; } },
    ],
  },
  {
    id: 'peddler', title: 'The Ember Peddler',
    text: 'A peddler with a cart of bottled sparks grins. “One bottle, friend. What it does? That is the fun part.”',
    choices: [
      { label: 'Buy a mystery bottle (40 gold)', hint: 'Gain a random potion',
        apply() { if (G.gold < 40) return 'You cannot afford it. The grin fades.'; G.gold -= 40; const p = draftPotion(G.rng); return gainPotion(p) ? 'It sloshes promisingly.' : 'Your belt is full — the peddler shrugs and keeps the coin.'; } },
      { label: 'Trade a card for a rarer one', hint: 'Lose a random card, gain a rare card',
        apply() { const i = G.rng.int(0, G.deck.length - 1); G.deck.splice(i, 1); G.deck.push(...draftCards(G.rng, 1, 1)); return 'The peddler swaps your card with a flourish.'; } },
      { label: 'Walk away', hint: 'Nothing happens', apply() { return '“Your loss,” the peddler calls.'; } },
    ],
  },
  {
    id: 'fountain', title: 'Fountain of Quenching',
    text: 'Clear water steams where it meets the hot stone. It smells of rain and iron.',
    choices: [
      { label: 'Drink deep', hint: 'Heal 18 HP',
        apply() { heal(18); return 'Cool relief floods through you.'; } },
      { label: 'Quench a card', hint: 'Upgrade a random card',
        apply() { const plain = G.deck.filter((c) => !c.up); if (!plain.length) return 'Every card already gleams.'; G.rng.pick(plain).up = true; return 'Steam hisses — the card comes out tempered and stronger.'; } },
      { label: 'Fill a flask', hint: 'Gain a potion',
        apply() { return gainPotion(draftPotion(G.rng)) ? 'Bottled for later.' : 'No room on your belt.'; } },
    ],
  },
  {
    id: 'gambler', title: 'The Coal Gambler',
    text: 'A soot-stained gambler rattles two obsidian dice. “Double or nothing, alchemist. The kiln provides.”',
    choices: [
      { label: 'Bet 50 gold', hint: '50% chance to gain 110 gold',
        apply() { if (G.gold < 50) return 'You have nothing to bet.'; G.gold -= 50; if (G.rng.chance(0.5)) { gainGold(110); return 'Seven! The gambler pays with a bow.'; } return 'Snake eyes. The coals keep your coin.'; } },
      { label: 'Bet your blood', hint: 'Lose 10 HP, gain 90 gold',
        apply() { G.hp = Math.max(1, G.hp - 10); gainGold(90); return 'A grim bargain, honoured.'; } },
      { label: 'Decline', hint: 'Nothing happens', apply() { return '“The kiln provides,” he shrugs.'; } },
    ],
  },
];

function makeEvent() {
  const ev = G.rng.pick(EVENTS);
  return { event: ev, result: null };
}

export function chooseEvent(choice) {
  G.reward.result = choice.apply();
  sfx.power();
  G.refresh();
}
