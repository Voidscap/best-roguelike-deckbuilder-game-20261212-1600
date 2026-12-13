// relics.js — relics (permanent run-long trinkets with real hooks) and potions (one-shot flasks).
// Relic effects are flags the combat/room code checks by id; keep the ids stable.

export const RELICS = {
  emberRing:    { name: 'Ember Ring', icon: 'ring', hue: 24, desc: 'Gain 1 extra Energy on the first turn of each combat.' },
  ashCharm:     { name: 'Ash Charm', icon: 'charm', hue: 220, desc: 'Start each combat with 8 Block.' },
  glassEye:     { name: 'Glass Eye', icon: 'eye', hue: 190, desc: 'Draw 1 extra card on the first turn of each combat.' },
  kilnCoin:     { name: 'Kiln Coin', icon: 'coin', hue: 48, desc: 'Gain 30% more Gold from battles.' },
  phoenixFeather:{ name: 'Phoenix Feather', icon: 'feather', hue: 340, desc: 'The first time you would die, revive at 30% HP instead.' },
  sootBoots:    { name: 'Soot Boots', icon: 'boot', hue: 260, desc: 'Your first Attack each combat deals 5 extra damage.' },
  bellowsHeart: { name: 'Bellows Heart', icon: 'heart', hue: 355, desc: 'Heal 3 HP after each battle.' },
  crackedMirror:{ name: 'Cracked Mirror', icon: 'mirror', hue: 205, desc: 'All enemies start combat with 1 Brittle.' },
  coalSack:     { name: 'Coal Sack', icon: 'sack', hue: 14, desc: 'Whenever you apply Burn, apply 1 extra.' },
  saintCandle:  { name: "Saint's Candle", icon: 'candle', hue: 52, desc: 'Resting heals 50% more. Upgrading at a rest also heals 6.' },
  ironTongs:    { name: 'Iron Tongs', icon: 'tongs', hue: 160, desc: 'Card rewards offer 4 choices instead of 3.' },
  furnaceBell:  { name: 'Furnace Bell', icon: 'bell', hue: 36, desc: 'Start each combat with 1 Strength.' },
};

export const POTIONS = {
  emberFlask:  { name: 'Ember Flask', icon: 'flask', hue: 18, target: 'enemy', desc: 'Deal 14 damage to an enemy.' },
  stonebrew:   { name: 'Stonebrew', icon: 'flask', hue: 210, target: 'self', desc: 'Gain 14 Block.' },
  swiftTonic:  { name: 'Swift Tonic', icon: 'flask', hue: 140, target: 'self', desc: 'Draw 3 cards and gain 1 Energy.' },
  ashwater:    { name: 'Ashwater', icon: 'flask', hue: 320, target: 'self', desc: 'Heal 12 HP.' },
  blindingAsh: { name: 'Blinding Ash', icon: 'flask', hue: 275, target: 'all', desc: 'Apply 2 Weak and 2 Brittle to ALL enemies.' },
};

/** A relic the run does not own yet, or null when the shelf is empty. */
export function draftRelic(rng, owned) {
  const left = Object.keys(RELICS).filter((id) => !owned.includes(id));
  return left.length ? rng.pick(left) : null;
}

export function draftPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
