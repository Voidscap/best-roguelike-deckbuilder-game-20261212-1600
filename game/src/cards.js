// cards.js — the card pool: every card definition, the starter deck, and reward drafting.
// A card instance is {uid, id, up} pointing at a definition here; fx is the machine-readable
// effect list the combat engine interprets, desc is what the player reads.

let nextUid = 1;
export function makeCard(id, up = false) {
  return { uid: nextUid++, id, up };
}

// fx keys: dmg, hits, dmgAll, hitsAll, dmgRandom (total hits spread over random foes),
// block, draw, energy, burn, burnAll, brittle, brittleAll, weak, weakAll, strength,
// heal, loseHp, energyPerTurn, strengthPerTurn, exhaust (card leaves the fight), bonusBrittle.
export const CARDS = {
  // ---- starter ----
  emberJab:    { name: 'Ember Jab', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', art: 'flame', hue: 24,
    fx: { dmg: 6 }, up: { fx: { dmg: 9 } }, desc: 'Deal 6 damage.', descUp: 'Deal 9 damage.' },
  ashGuard:    { name: 'Ash Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', art: 'shield', hue: 210,
    fx: { block: 5 }, up: { fx: { block: 8 } }, desc: 'Gain 5 Block.', descUp: 'Gain 8 Block.' },
  kindle:      { name: 'Kindle', cost: 0, type: 'Skill', rarity: 'starter', target: 'self', art: 'spark', hue: 45,
    fx: { energy: 1, exhaust: true }, up: { fx: { energy: 1, draw: 1, exhaust: true } },
    desc: 'Gain 1 Energy. Exhaust.', descUp: 'Gain 1 Energy. Draw 1. Exhaust.' },
  stoke:       { name: 'Stoke', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', art: 'bellows', hue: 16,
    fx: { draw: 2 }, up: { fx: { draw: 3 } }, desc: 'Draw 2 cards.', descUp: 'Draw 3 cards.' },

  // ---- common ----
  cinderSlash: { name: 'Cinder Slash', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'blade', hue: 18,
    fx: { dmg: 9 }, up: { fx: { dmg: 13 } }, desc: 'Deal 9 damage.', descUp: 'Deal 13 damage.' },
  glassShard:  { name: 'Glass Shard', cost: 0, type: 'Attack', rarity: 'common', target: 'enemy', art: 'shard', hue: 190,
    fx: { dmg: 4 }, up: { fx: { dmg: 6, draw: 1 } }, desc: 'Deal 4 damage.', descUp: 'Deal 6 damage. Draw 1.' },
  smokeVeil:   { name: 'Smoke Veil', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'smoke', hue: 260,
    fx: { block: 8 }, up: { fx: { block: 11 } }, desc: 'Gain 8 Block.', descUp: 'Gain 11 Block.' },
  sparkScatter:{ name: 'Spark Scatter', cost: 1, type: 'Attack', rarity: 'common', target: 'all', art: 'burst', hue: 38,
    fx: { dmgAll: 3, hitsAll: 2 }, up: { fx: { dmgAll: 4, hitsAll: 2 } },
    desc: 'Deal 3 damage to ALL enemies twice.', descUp: 'Deal 4 damage to ALL enemies twice.' },
  bellows:     { name: 'Bellows', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'bellows', hue: 30,
    fx: { energy: 2, exhaust: true }, up: { cost: 0, fx: { energy: 2, exhaust: true } },
    desc: 'Gain 2 Energy. Exhaust.', descUp: 'Gain 2 Energy. Exhaust.' },
  sootDart:    { name: 'Soot Dart', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'dart', hue: 280,
    fx: { dmg: 5, burn: 2 }, up: { fx: { dmg: 7, burn: 3 } },
    desc: 'Deal 5 damage. Apply 2 Burn.', descUp: 'Deal 7 damage. Apply 3 Burn.' },
  claySkin:    { name: 'Clay Skin', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'clay', hue: 28,
    fx: { block: 6, strength: 1 }, up: { fx: { block: 9, strength: 1 } },
    desc: 'Gain 6 Block and 1 Strength.', descUp: 'Gain 9 Block and 1 Strength.' },
  quickQuench: { name: 'Quick Quench', cost: 0, type: 'Skill', rarity: 'common', target: 'self', art: 'drop', hue: 200,
    fx: { block: 4 }, up: { fx: { block: 7 } }, desc: 'Gain 4 Block.', descUp: 'Gain 7 Block.' },
  emberToss:   { name: 'Ember Toss', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'flame', hue: 12,
    fx: { dmg: 7, brittle: 1 }, up: { fx: { dmg: 10, brittle: 2 } },
    desc: 'Deal 7 damage. Apply 1 Brittle.', descUp: 'Deal 10 damage. Apply 2 Brittle.' },
  kindling:    { name: 'Kindling', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'twig', hue: 90,
    fx: { draw: 2, energy: 1, exhaust: true }, up: { fx: { draw: 3, energy: 1, exhaust: true } },
    desc: 'Draw 2. Gain 1 Energy. Exhaust.', descUp: 'Draw 3. Gain 1 Energy. Exhaust.' },
  forgeHammer: { name: 'Forge Hammer', cost: 2, type: 'Attack', rarity: 'common', target: 'enemy', art: 'hammer', hue: 8,
    fx: { dmg: 15 }, up: { fx: { dmg: 20 } }, desc: 'Deal 15 damage.', descUp: 'Deal 20 damage.' },
  ashenStep:   { name: 'Ashen Step', cost: 1, type: 'Skill', rarity: 'common', target: 'self', art: 'boot', hue: 220,
    fx: { block: 5, draw: 1 }, up: { fx: { block: 8, draw: 1 } },
    desc: 'Gain 5 Block. Draw 1.', descUp: 'Gain 8 Block. Draw 1.' },
  twinFangs:   { name: 'Twin Fangs', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'fang', hue: 340,
    fx: { dmg: 4, hits: 2 }, up: { fx: { dmg: 6, hits: 2 } },
    desc: 'Deal 4 damage twice.', descUp: 'Deal 6 damage twice.' },
  coalToss:    { name: 'Coal Toss', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', art: 'coal', hue: 0,
    fx: { dmg: 6, burn: 1, draw: 1 }, up: { fx: { dmg: 9, burn: 2, draw: 1 } },
    desc: 'Deal 6 damage. Apply 1 Burn. Draw 1.', descUp: 'Deal 9 damage. Apply 2 Burn. Draw 1.' },

  // ---- uncommon ----
  moltenLance: { name: 'Molten Lance', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'lance', hue: 20,
    fx: { dmg: 18, burn: 2 }, up: { fx: { dmg: 24, burn: 3 } },
    desc: 'Deal 18 damage. Apply 2 Burn.', descUp: 'Deal 24 damage. Apply 3 Burn.' },
  shatterpoint:{ name: 'Shatterpoint', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'crack', hue: 185,
    fx: { dmg: 8, bonusBrittle: 10 }, up: { fx: { dmg: 11, bonusBrittle: 14 } },
    desc: 'Deal 8 damage. +10 if the enemy is Brittle.', descUp: 'Deal 11 damage. +14 if the enemy is Brittle.' },
  kilnHeart:   { name: 'Kiln Heart', cost: 2, type: 'Power', rarity: 'uncommon', target: 'self', art: 'heart', hue: 350,
    fx: { energyPerTurn: 1 }, up: { cost: 1, fx: { energyPerTurn: 1 } },
    desc: 'Gain 1 extra Energy each turn.', descUp: 'Gain 1 extra Energy each turn.' },
  temperedWill:{ name: 'Tempered Will', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'anvil', hue: 230,
    fx: { strength: 2 }, up: { fx: { strength: 3 } },
    desc: 'Gain 2 Strength.', descUp: 'Gain 3 Strength.' },
  wildfire:    { name: 'Wildfire', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', art: 'wildfire', hue: 14,
    fx: { dmgAll: 8, burnAll: 2 }, up: { fx: { dmgAll: 11, burnAll: 3 } },
    desc: 'Deal 8 damage and apply 2 Burn to ALL enemies.', descUp: 'Deal 11 damage and apply 3 Burn to ALL enemies.' },
  glassArmor:  { name: 'Glass Armor', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'armor', hue: 195,
    fx: { block: 16 }, up: { fx: { block: 22 } }, desc: 'Gain 16 Block.', descUp: 'Gain 22 Block.' },
  smokeBomb:   { name: 'Smoke Bomb', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'all', art: 'bomb', hue: 270,
    fx: { weakAll: 2, exhaust: true }, up: { fx: { weakAll: 3, exhaust: true } },
    desc: 'Apply 2 Weak to ALL enemies. Exhaust.', descUp: 'Apply 3 Weak to ALL enemies. Exhaust.' },
  reignite:    { name: 'Reignite', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'phoenix', hue: 32,
    fx: { heal: 7, exhaust: true }, up: { fx: { heal: 11, exhaust: true } },
    desc: 'Heal 7 HP. Exhaust.', descUp: 'Heal 11 HP. Exhaust.' },
  furnaceRoar: { name: 'Furnace Roar', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', art: 'roar', hue: 6,
    fx: { dmgAll: 12 }, up: { fx: { dmgAll: 16 } },
    desc: 'Deal 12 damage to ALL enemies.', descUp: 'Deal 16 damage to ALL enemies.' },
  searingBrand:{ name: 'Searing Brand', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy', art: 'brand', hue: 355,
    fx: { brittle: 3 }, up: { fx: { brittle: 4, draw: 1 } },
    desc: 'Apply 3 Brittle.', descUp: 'Apply 4 Brittle. Draw 1.' },
  emberRain:   { name: 'Ember Rain', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'all', art: 'rain', hue: 42,
    fx: { dmgRandom: 3, hitsRandom: 4 }, up: { fx: { dmgRandom: 4, hitsRandom: 5 } },
    desc: 'Deal 3 damage to a random enemy 4 times.', descUp: 'Deal 4 damage to a random enemy 5 times.' },
  stokeCoals:  { name: 'Stoke the Coals', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', art: 'coals', hue: 22,
    fx: { strengthPerTurn: 1 }, up: { fx: { strengthPerTurn: 1, draw: 1 } },
    desc: 'Gain 1 Strength at the start of each turn.', descUp: 'Draw 1. Gain 1 Strength at the start of each turn.' },
  cinderCyclone:{ name: 'Cinder Cyclone', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'enemy', art: 'cyclone', hue: 48,
    fx: { dmg: 5, hits: 3 }, up: { fx: { dmg: 7, hits: 3 } },
    desc: 'Deal 5 damage 3 times.', descUp: 'Deal 7 damage 3 times.' },
  ashWard:     { name: 'Ash Ward', cost: 2, type: 'Skill', rarity: 'uncommon', target: 'self', art: 'ward', hue: 160,
    fx: { block: 10, draw: 2 }, up: { fx: { block: 14, draw: 2 } },
    desc: 'Gain 10 Block. Draw 2.', descUp: 'Gain 14 Block. Draw 2.' },

  // ---- rare ----
  saintsPyre:  { name: "Saint's Pyre", cost: 3, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'pyre', hue: 36,
    fx: { dmg: 32, exhaust: true }, up: { fx: { dmg: 42, exhaust: true } },
    desc: 'Deal 32 damage. Exhaust.', descUp: 'Deal 42 damage. Exhaust.' },
  phoenixDraught:{ name: 'Phoenix Draught', cost: 2, type: 'Skill', rarity: 'rare', target: 'self', art: 'flask', hue: 330,
    fx: { heal: 12, draw: 2, exhaust: true }, up: { fx: { heal: 18, draw: 3, exhaust: true } },
    desc: 'Heal 12 HP. Draw 2. Exhaust.', descUp: 'Heal 18 HP. Draw 3. Exhaust.' },
  cataclysmBell:{ name: 'Cataclysm Bell', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', art: 'bell', hue: 52,
    fx: { dmgAll: 16, burnAll: 3, exhaust: true }, up: { fx: { dmgAll: 22, burnAll: 4, exhaust: true } },
    desc: 'Deal 16 damage and apply 3 Burn to ALL enemies. Exhaust.',
    descUp: 'Deal 22 damage and apply 4 Burn to ALL enemies. Exhaust.' },
  eternalEmber:{ name: 'Eternal Ember', cost: 3, type: 'Power', rarity: 'rare', target: 'self', art: 'eternal', hue: 40,
    fx: { strength: 2, energyPerTurn: 1 }, up: { cost: 2, fx: { strength: 3, energyPerTurn: 1 } },
    desc: 'Gain 2 Strength and 1 extra Energy each turn.', descUp: 'Gain 3 Strength and 1 extra Energy each turn.' },
  mirrorOfAsh: { name: 'Mirror of Ash', cost: 2, type: 'Skill', rarity: 'rare', target: 'self', art: 'mirror', hue: 205,
    fx: { block: 22, draw: 1 }, up: { fx: { block: 30, draw: 2 } },
    desc: 'Gain 22 Block. Draw 1.', descUp: 'Gain 30 Block. Draw 2.' },
  finalSpark:  { name: 'Final Spark', cost: 0, type: 'Attack', rarity: 'rare', target: 'enemy', art: 'finalspark', hue: 55,
    fx: { dmg: 14, loseHp: 3, exhaust: true }, up: { fx: { dmg: 20, loseHp: 3, exhaust: true } },
    desc: 'Deal 14 damage. Lose 3 HP. Exhaust.', descUp: 'Deal 20 damage. Lose 3 HP. Exhaust.' },
  dragonKiln:  { name: 'Dragon Kiln', cost: 2, type: 'Power', rarity: 'rare', target: 'self', art: 'dragon', hue: 4,
    fx: { strengthPerTurn: 2 }, up: { cost: 1, fx: { strengthPerTurn: 2 } },
    desc: 'Gain 2 Strength at the start of each turn.', descUp: 'Gain 2 Strength at the start of each turn.' },
};

export function cardDef(card) { return CARDS[card.id]; }
export function cardCost(card) {
  const d = CARDS[card.id];
  return card.up && d.up.cost !== undefined ? d.up.cost : d.cost;
}
export function cardFx(card) {
  const d = CARDS[card.id];
  return card.up ? d.up.fx : d.fx;
}
export function cardName(card) { return CARDS[card.id].name + (card.up ? '+' : ''); }
export function cardDesc(card) {
  const d = CARDS[card.id];
  return card.up ? d.descUp : d.desc;
}

export function starterDeck() {
  return [
    makeCard('emberJab'), makeCard('emberJab'), makeCard('emberJab'), makeCard('emberJab'),
    makeCard('ashGuard'), makeCard('ashGuard'), makeCard('ashGuard'), makeCard('ashGuard'),
    makeCard('kindle'), makeCard('stoke'),
  ];
}

const POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');

/** Draft n reward cards: rarity rolls 62/30/8, no duplicates within one offer. */
export function draftCards(rng, n, rareBonus = 0) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const roll = rng.next();
    const rarity = roll < 0.08 + rareBonus ? 'rare' : roll < 0.38 + rareBonus ? 'uncommon' : 'common';
    const options = POOL.filter((id) => CARDS[id].rarity === rarity && !out.includes(id));
    if (options.length) out.push(rng.pick(options));
  }
  return out.map((id) => makeCard(id));
}

export function cardPrice(card) {
  const base = { common: 48, uncommon: 78, rare: 145, starter: 40 }[CARDS[card.id].rarity];
  return base;
}
