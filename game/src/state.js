// state.js — the single run state (G) and run lifecycle: new run, deck, gold, relics.
// Screens read G and call G.go(screen) / G.refresh(); main.js installs those two hooks.

import { Rng } from './rng.js';
import { starterDeck } from './cards.js';
import { generateMap } from './map-gen.js';

export const G = {
  screen: 'title',       // title | map | combat | reward | shop | rest | event | treasure | win | lose
  seed: 0,
  rng: null,
  map: null,
  currentNodeId: null,   // last room entered (null before floor 1)
  floor: 0,
  hp: 72, maxHp: 72,
  gold: 99,
  deck: [],
  relics: [],
  potions: [null, null, null],
  combat: null,
  reward: null,          // pending reward/shop/rest/event payload for its screen
  stats: null,
  muted: false,
  helpOpen: false,
  deckView: null,        // null | {title, cards, pick:(card)=>void}
  message: '',
  go: () => {},
  refresh: () => {},
};

export function newRun(seed) {
  G.seed = seed;
  G.rng = new Rng(seed);
  G.map = generateMap(G.rng);
  G.currentNodeId = null;
  G.floor = 0;
  G.maxHp = 72;
  G.hp = 72;
  G.gold = 99;
  G.deck = starterDeck();
  G.relics = [];
  G.potions = [null, null, null];
  G.combat = null;
  G.reward = null;
  G.stats = { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0, rooms: 0 };
  G.message = '';
}

export function hasRelic(id) { return G.relics.includes(id); }

export function gainGold(amount) {
  const total = hasRelic('kilnCoin') ? Math.round(amount * 1.3) : amount;
  G.gold += total;
  G.stats.goldEarned += total;
  return total;
}

export function heal(amount) {
  const before = G.hp;
  G.hp = Math.min(G.maxHp, G.hp + amount);
  return G.hp - before;
}

/** Add a potion to the first free slot; returns false when the belt is full. */
export function gainPotion(id) {
  const slot = G.potions.indexOf(null);
  if (slot === -1) return false;
  G.potions[slot] = id;
  return true;
}

export function seedLabel() {
  return 'SEED ' + (G.seed >>> 0).toString(36).toUpperCase().padStart(6, '0');
}
