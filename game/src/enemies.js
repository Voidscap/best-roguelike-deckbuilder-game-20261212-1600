// enemies.js — the kiln's inhabitants: stats, original creature art keys, and move patterns.
// A move is one telegraphed intent: {kind, dmg, hits, block, strength, weak, brittle, burn, label}.
// Patterns are cycles; `w` weights let some foes improvise. Boss/elite phases swap patterns by HP.

export const ENEMIES = {
  sootImp: { name: 'Soot Imp', hp: [24, 30], art: 'imp', hue: 265, scale: 0.82,
    moves: [
      { kind: 'attack', dmg: 6, label: 'Poke' },
      { kind: 'attack', dmg: 4, hits: 2, label: 'Double Jab' },
      { kind: 'buff', strength: 2, label: 'Gloat' },
    ] },
  glassWasp: { name: 'Glass Wasp', hp: [20, 26], art: 'wasp', hue: 190, scale: 0.78,
    moves: [
      { kind: 'attack', dmg: 5, hits: 2, label: 'Sting Sting' },
      { kind: 'debuff', weak: 1, dmg: 4, label: 'Venom Barb' },
      { kind: 'attack', dmg: 9, label: 'Dive' },
    ] },
  kilnHound: { name: 'Kiln Hound', hp: [34, 42], art: 'hound', hue: 18, scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 8, label: 'Bite' },
      { kind: 'attack', dmg: 11, label: 'Maul' },
      { kind: 'buff', strength: 2, label: 'Snarl' },
    ] },
  ashRevenant: { name: 'Ash Revenant', hp: [40, 48], art: 'revenant', hue: 240, scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 7, brittle: 1, label: 'Grave Chill' },
      { kind: 'defend', block: 10, label: 'Shroud' },
      { kind: 'attack', dmg: 13, label: 'Reaping Swipe' },
    ] },
  bellowsBrute: { name: 'Bellows Brute', hp: [52, 62], art: 'brute', hue: 30, scale: 1.12,
    moves: [
      { kind: 'buff', strength: 3, label: 'Pump Up' },
      { kind: 'attack', dmg: 14, label: 'Slam' },
      { kind: 'attack', dmg: 6, hits: 2, label: 'Flail' },
    ] },
  cinderMoth: { name: 'Cinder Moth', hp: [26, 32], art: 'moth', hue: 45, scale: 0.85,
    moves: [
      { kind: 'debuff', weak: 2, label: 'Ash Dust' },
      { kind: 'attack', dmg: 7, burn: 1, label: 'Wingflare' },
      { kind: 'attack', dmg: 5, hits: 2, label: 'Flutter Cut' },
    ] },
  porcelainDoll: { name: 'Porcelain Doll', hp: [36, 44], art: 'doll', hue: 320, scale: 0.9,
    moves: [
      { kind: 'defend', block: 12, strength: 1, label: 'Glaze' },
      { kind: 'attack', dmg: 10, label: 'Crackle' },
      { kind: 'attack', dmg: 6, hits: 3, label: 'Shard Dance' },
    ] },
  furnaceGolem: { name: 'Furnace Golem', hp: [64, 76], art: 'golem', hue: 10, scale: 1.18,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Iron Fist' },
      { kind: 'defend', block: 16, label: 'Slag Shell' },
      { kind: 'attack', dmg: 16, label: 'Crucible Crush' },
    ] },
  smokeWraith: { name: 'Smoke Wraith', hp: [30, 38], art: 'wraith', hue: 275, scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 6, weak: 1, label: 'Choke' },
      { kind: 'attack', dmg: 9, label: 'Tendril Lash' },
      { kind: 'buff', strength: 2, block: 6, label: 'Thicken' },
    ] },
  // ---- elites ----
  theGlazier: { name: 'The Glazier', hp: [96, 108], art: 'glazier', hue: 200, scale: 1.22, elite: true,
    moves: [
      { kind: 'attack', dmg: 9, hits: 2, label: 'Twin Kiln Hooks' },
      { kind: 'defend', block: 18, strength: 2, label: 'Fresh Glaze' },
      { kind: 'attack', dmg: 20, brittle: 1, label: 'Shatter Blow' },
      { kind: 'debuff', weak: 2, dmg: 6, label: 'Slip Dust' },
    ] },
  kilnWardens: { name: 'Kiln Warden', hp: [84, 94], art: 'warden', hue: 150, scale: 1.15, elite: true,
    moves: [
      { kind: 'attack', dmg: 13, label: 'Gate Slam' },
      { kind: 'buff', strength: 3, label: 'Oath of Coals' },
      { kind: 'attack', dmg: 7, hits: 3, label: 'Chain Lashes' },
      { kind: 'defend', block: 14, label: 'Bar the Door' },
    ] },
  // ---- boss: phases change the pattern as HP falls ----
  kilnSaint: { name: 'Saint of the Kiln', hp: [205, 205], art: 'saint', hue: 42, scale: 1.45, boss: true,
    moves: [
      { kind: 'attack', dmg: 12, label: 'Benediction of Ash' },
      { kind: 'debuff', weak: 2, brittle: 1, label: 'Confession' },
      { kind: 'attack', dmg: 8, hits: 2, label: 'Twin Candles' },
      { kind: 'defend', block: 20, strength: 2, label: 'Halo of Slag' },
    ],
    phase2: [
      { kind: 'attack', dmg: 10, hits: 3, label: 'Litany of Sparks' },
      { kind: 'buff', strength: 3, label: 'Canonise' },
      { kind: 'attack', dmg: 22, label: 'Final Firing' },
      { kind: 'debuff', weak: 2, dmg: 8, label: 'Smoke Sermon' },
    ],
    phase3: [
      { kind: 'attack', dmg: 14, hits: 2, label: 'Cracked Halo' },
      { kind: 'attack', dmg: 26, label: 'The Last Glaze' },
      { kind: 'buff', strength: 4, block: 16, label: 'Refire' },
    ] },
};

let nextEid = 1;

/** Spawn a live enemy instance from a definition, scaled a little by floor depth. */
export function spawnEnemy(rng, id, floor) {
  const def = ENEMIES[id];
  const hp = rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : Math.floor(floor / 4) * 2);
  return {
    eid: nextEid++, id, def, name: def.name,
    hp, maxHp: hp, block: 0,
    burn: 0, brittle: 0, weak: 0, strength: 0,
    moveIndex: rng.int(0, def.moves.length - 1),
    intent: null, phase: 1, flash: 0,
  };
}

/** The move list currently in force (boss phases). */
export function activeMoves(enemy) {
  if (!enemy.def.boss) return enemy.def.moves;
  const frac = enemy.hp / enemy.maxHp;
  if (frac <= 0.33) return enemy.def.phase3;
  if (frac <= 0.66) return enemy.def.phase2;
  return enemy.def.moves;
}

/** Choose and store the enemy's next telegraphed intent. */
export function rollIntent(enemy) {
  const moves = activeMoves(enemy);
  enemy.moveIndex = (enemy.moveIndex + 1) % moves.length;
  enemy.intent = moves[enemy.moveIndex % moves.length];
  return enemy.intent;
}

/** Effective damage of an intent after Strength and Weak, for the intent bubble. */
export function intentDamage(enemy) {
  const m = enemy.intent;
  if (!m || !m.dmg) return 0;
  let dmg = m.dmg + enemy.strength;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

/** Encounter tables by depth: which foes share a room. */
export function encounterFor(rng, kind, floor) {
  if (kind === 'boss') return ['kilnSaint'];
  if (kind === 'elite') return [rng.pick(['theGlazier', 'kilnWardens'])];
  const early = [['sootImp'], ['glassWasp', 'sootImp'], ['kilnHound'], ['cinderMoth', 'sootImp'], ['porcelainDoll']];
  const mid = [['ashRevenant'], ['kilnHound', 'cinderMoth'], ['bellowsBrute'], ['smokeWraith', 'glassWasp'], ['porcelainDoll', 'sootImp']];
  const late = [['furnaceGolem'], ['ashRevenant', 'smokeWraith'], ['bellowsBrute', 'cinderMoth'], ['kilnHound', 'kilnHound'], ['furnaceGolem', 'sootImp']];
  const table = floor <= 3 ? early : floor <= 8 ? mid : late;
  return rng.pick(table).slice();
}
