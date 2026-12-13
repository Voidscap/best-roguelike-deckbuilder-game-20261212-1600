// combat.js — the turn-based fight engine: energy, hand, piles, intents, statuses.
// Statuses: Burn (damage at the start of the owner's turn, then decays), Brittle
// (+50% attack damage taken), Weak (-25% attack damage dealt), Strength (+damage per hit).
// Rendering lives in render-combat.js; this file paces animations and mutates state.

import { G, hasRelic, heal } from './state.js';
import { cardCost, cardFx, CARDS } from './cards.js';
import { encounterFor, spawnEnemy, rollIntent, intentDamage } from './enemies.js';
import { POTIONS } from './relics.js';
import { sfx } from './audio.js';
import { burst, centreOf, flash, floatOver, shake, sleep } from './fx.js';

const enemyEl = (enemy) => document.querySelector(`[data-eid="${enemy.eid}"]`);
const playerEl = () => document.getElementById('player-fig');

export function startCombat(kind, forcedEnemies = null) {
  const ids = forcedEnemies || encounterFor(G.rng, kind, G.floor);
  const enemies = ids.map((id) => spawnEnemy(G.rng, id, G.floor));
  for (const e of enemies) {
    rollIntent(e);
    if (hasRelic('crackedMirror')) e.brittle += 1;
  }
  G.combat = {
    kind, enemies,
    drawPile: G.rng.shuffle(G.deck.map((c) => ({ ...c }))),
    hand: [], discard: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1,
    player: {
      block: hasRelic('ashCharm') ? 8 : 0,
      burn: 0, brittle: 0, weak: 0,
      strength: hasRelic('furnaceBell') ? 1 : 0,
      energyPerTurn: 0, strengthPerTurn: 0,
    },
    selectedUid: null, potionIndex: null, busy: false,
    firstAttackUsed: false, over: false,
    log: kind === 'boss' ? 'The Saint of the Kiln rises from the coals.'
      : kind === 'elite' ? 'An elite guardian bars the way!' : 'The kiln stirs…',
  };
  if (hasRelic('emberRing')) G.combat.energy += 1;
  drawCards(5 + (hasRelic('glassEye') ? 1 : 0));
  G.go('combat');
}

export function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      c.log = 'Discard shuffled into the draw pile.';
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

function applyBurn(target, amount) {
  if (amount <= 0) return;
  const total = amount + (target !== G.combat.player && hasRelic('coalSack') ? 1 : 0);
  target.burn += total;
}

/** One hit of attack damage from an attacker profile onto a defender. Returns HP lost. */
function strike(attacker, defender, base, defenderEl) {
  let dmg = base + (attacker.strength || 0);
  if (attacker.weak > 0) dmg = Math.floor(dmg * 0.75);
  if (defender.brittle > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(defender.block || 0, dmg);
  defender.block = (defender.block || 0) - blocked;
  const lost = dmg - blocked;
  if (defender === G.combat.player) {
    G.hp -= lost;
    if (lost > 0) { floatOver(playerEl(), `-${lost}`, 'dmg-player'); sfx.hurt(); shake(playerEl(), 1); }
    else if (blocked > 0) { floatOver(playerEl(), 'Blocked', 'block'); sfx.block(); }
  } else {
    defender.hp -= lost;
    G.stats.damageDealt += lost;
    if (lost > 0) {
      floatOver(defenderEl, `-${lost}`, lost >= 16 ? 'dmg-big' : 'dmg');
      flash(defenderEl); shake(defenderEl, lost >= 16 ? 1.4 : 0.8);
      if (defenderEl) { const c = centreOf(defenderEl); burst(c.x, c.y, '#ffb347', lost >= 16 ? 30 : 16); }
      if (lost >= 16) sfx.bigHit(); else sfx.hit();
    } else if (blocked > 0) { floatOver(defenderEl, 'Blocked', 'block'); sfx.block(); }
  }
  return lost;
}

function directDamage(enemy, amount, label) {
  enemy.hp -= amount;
  G.stats.damageDealt += amount;
  floatOver(enemyEl(enemy), `${label} -${amount}`, 'burn');
  flash(enemyEl(enemy));
}

const aliveEnemies = () => G.combat.enemies.filter((e) => e.hp > 0);

/** Play a card from hand; target is an enemy instance for targeted cards, else null. */
export async function playCard(card, target) {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  const def = CARDS[card.id];
  const cost = cardCost(card);
  if (cost > c.energy) { sfx.error(); c.log = 'Not enough Energy.'; G.refresh(); return; }
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return;
  c.busy = true;
  c.selectedUid = null;
  c.energy -= cost;
  c.hand = c.hand.filter((h) => h.uid !== card.uid);
  const fx = cardFx(card);
  G.stats.cardsPlayed++;
  sfx.card();
  c.log = `Played ${def.name}${card.up ? '+' : ''}.`;
  G.refresh();
  await sleep(160);

  const p = c.player;
  const firstAttackBonus = def.type === 'Attack' && !c.firstAttackUsed && hasRelic('sootBoots') ? 5 : 0;
  if (def.type === 'Attack') c.firstAttackUsed = true;

  if (fx.dmg && target) {
    const hits = fx.hits || 1;
    for (let i = 0; i < hits && target.hp > 0; i++) {
      const bonus = (fx.bonusBrittle && target.brittle > 0 ? fx.bonusBrittle : 0) + (i === 0 ? firstAttackBonus : 0);
      strike(p, target, fx.dmg + bonus, enemyEl(target));
      G.refresh();
      await sleep(hits > 1 ? 240 : 200);
    }
  }
  if (fx.dmgAll) {
    const hits = fx.hitsAll || 1;
    for (let i = 0; i < hits; i++) {
      for (const e of aliveEnemies()) strike(p, e, fx.dmgAll + (i === 0 ? firstAttackBonus : 0), enemyEl(e));
      G.refresh();
      await sleep(260);
    }
  }
  if (fx.dmgRandom) {
    for (let i = 0; i < (fx.hitsRandom || 1); i++) {
      const foes = aliveEnemies();
      if (!foes.length) break;
      strike(p, G.rng.pick(foes), fx.dmgRandom, null);
      G.refresh();
      await sleep(200);
    }
  }
  if (target && target.hp > 0) {
    if (fx.burn) { applyBurn(target, fx.burn); floatOver(enemyEl(target), `Burn ${target.burn}`, 'burn'); sfx.burn(); }
    if (fx.brittle) { target.brittle += fx.brittle; floatOver(enemyEl(target), `Brittle ${target.brittle}`, 'status'); }
    if (fx.weak) { target.weak += fx.weak; floatOver(enemyEl(target), `Weak ${target.weak}`, 'status'); }
  }
  if (fx.burnAll) for (const e of aliveEnemies()) applyBurn(e, fx.burnAll);
  if (fx.brittleAll) for (const e of aliveEnemies()) e.brittle += fx.brittleAll;
  if (fx.weakAll) for (const e of aliveEnemies()) e.weak += fx.weakAll;
  if (fx.block) { p.block += fx.block; floatOver(playerEl(), `+${fx.block} Block`, 'block'); sfx.block(); }
  if (fx.strength) { p.strength += fx.strength; floatOver(playerEl(), `+${fx.strength} Strength`, 'status'); }
  if (fx.energyPerTurn) { p.energyPerTurn += fx.energyPerTurn; sfx.power(); }
  if (fx.strengthPerTurn) { p.strengthPerTurn += fx.strengthPerTurn; sfx.power(); }
  if (fx.energy) { c.energy += fx.energy; floatOver(playerEl(), `+${fx.energy} Energy`, 'energy'); }
  if (fx.heal) { const healed = heal(fx.heal); floatOver(playerEl(), `+${healed} HP`, 'heal'); sfx.heal(); }
  if (fx.loseHp) { G.hp -= fx.loseHp; floatOver(playerEl(), `-${fx.loseHp} HP`, 'dmg-player'); }
  if (fx.draw) drawCards(fx.draw);
  if (def.type === 'Power' || fx.exhaust) c.exhaustPile.push(card);
  else c.discard.push(card);

  c.busy = false;
  G.refresh();
  await checkCombatEnd();
}

/** Use a potion; targeted potions need an enemy, the rest resolve at once. */
export async function usePotion(index, target = null) {
  const c = G.combat;
  const id = G.potions[index];
  if (!c || !id || c.busy || c.over) return;
  const def = POTIONS[id];
  if (def.target === 'enemy' && !target) { c.potionIndex = index; c.selectedUid = null; c.log = `Choose a target for ${def.name}.`; G.refresh(); return; }
  c.busy = true;
  c.potionIndex = null;
  G.potions[index] = null;
  sfx.power();
  c.log = `Drank ${def.name}.`;
  if (id === 'emberFlask' && target) { strike({ strength: 0, weak: 0 }, target, 14, enemyEl(target)); }
  if (id === 'stonebrew') { c.player.block += 14; floatOver(playerEl(), '+14 Block', 'block'); }
  if (id === 'swiftTonic') { drawCards(3); c.energy += 1; }
  if (id === 'ashwater') { const h = heal(12); floatOver(playerEl(), `+${h} HP`, 'heal'); sfx.heal(); }
  if (id === 'blindingAsh') for (const e of aliveEnemies()) { e.weak += 2; e.brittle += 2; }
  c.busy = false;
  G.refresh();
  await checkCombatEnd();
}

/** End the player turn: discard hand, enemies burn then act on their intents, new turn. */
export async function endTurn() {
  const c = G.combat;
  if (!c || c.busy || c.over) return;
  c.busy = true;
  c.selectedUid = null;
  c.potionIndex = null;
  c.discard.push(...c.hand);
  c.hand = [];
  c.log = 'Enemy turn…';
  sfx.turn();
  G.refresh();
  await sleep(420);

  for (const e of aliveEnemies()) {
    if (e.burn > 0) {
      directDamage(e, e.burn, 'BURN');
      sfx.burn();
      e.burn = Math.max(0, e.burn - 1);
      G.refresh();
      await sleep(380);
    }
  }
  if (await checkCombatEnd()) return;

  for (const e of aliveEnemies()) {
    e.block = 0; // block from last round expires as the enemy acts
    const m = e.intent;
    if (!m) continue;
    const elx = enemyEl(e);
    if (elx) { elx.classList.add('lunging'); }
    c.log = `${e.name}: ${m.label}!`;
    G.refresh();
    await sleep(340);
    if (m.dmg) {
      const hits = m.hits || 1;
      for (let i = 0; i < hits; i++) {
        strike(e, c.player, m.dmg, playerEl());
        G.refresh();
        await sleep(300);
        if (G.hp <= 0) break;
      }
    }
    if (m.block) { e.block += m.block; floatOver(enemyEl(e), `+${m.block} Block`, 'block'); }
    if (m.strength) { e.strength += m.strength; floatOver(enemyEl(e), `+${m.strength} Strength`, 'status'); }
    if (m.weak) { c.player.weak += m.weak; floatOver(playerEl(), `Weak ${c.player.weak}`, 'status'); }
    if (m.brittle) { c.player.brittle += m.brittle; floatOver(playerEl(), `Brittle ${c.player.brittle}`, 'status'); }
    if (m.burn) { c.player.burn += m.burn; floatOver(playerEl(), `Burn ${c.player.burn}`, 'burn'); }
    if (e.weak > 0) e.weak--;
    if (e.brittle > 0) e.brittle--;
    rollIntent(e);
    G.refresh();
    await sleep(320);
    if (await checkCombatEnd()) return;
  }

  // New player turn.
  c.turn++;
  c.player.block = 0;
  if (c.player.burn > 0) {
    G.hp -= c.player.burn;
    floatOver(playerEl(), `BURN -${c.player.burn}`, 'burn');
    c.player.burn = Math.max(0, c.player.burn - 1);
  }
  if (c.player.weak > 0) c.player.weak--;
  if (c.player.brittle > 0) c.player.brittle--;
  if (c.player.strengthPerTurn) c.player.strength += c.player.strengthPerTurn;
  c.energy = c.maxEnergy + c.player.energyPerTurn;
  drawCards(5);
  c.log = `Turn ${c.turn}. Your move.`;
  c.busy = false;
  G.refresh();
  await checkCombatEnd();
}

/** Victory, defeat (with the Phoenix Feather save), or keep fighting. Returns true if over. */
export async function checkCombatEnd() {
  const c = G.combat;
  if (!c || c.over) return true;
  if (G.hp <= 0) {
    if (hasRelic('phoenixFeather') && !G.phoenixUsed) {
      G.phoenixUsed = true;
      G.hp = Math.ceil(G.maxHp * 0.3);
      c.log = 'The Phoenix Feather flares — you rise from the ash!';
      sfx.power();
      G.refresh();
      return false;
    }
    c.over = true;
    sfx.defeat();
    await sleep(700);
    G.combatLost();
    return true;
  }
  if (aliveEnemies().length === 0) {
    c.over = true;
    c.log = 'Victory!';
    sfx.victory();
    G.refresh();
    await sleep(850);
    if (hasRelic('bellowsHeart')) heal(3);
    G.combatWon(c.kind);
    return true;
  }
  return false;
}

export { intentDamage };
