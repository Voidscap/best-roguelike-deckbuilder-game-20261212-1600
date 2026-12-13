// shots.js — screenshot staging behind ?shot=combat|map|reward|boss&seed=N.
// Each scene builds a real mid-run state through the game's own code paths (new run,
// draft cards, gain relics, enter combat, play a card) so the frame is honest gameplay,
// identical for a given seed. Animations are frozen with the .shot-mode CSS class.

import { G, newRun, gainPotion } from './state.js';
import { makeCard } from './cards.js';
import { startCombat, playCard } from './combat.js';
import { onCombatWon } from './rooms.js';
import { reachableFrom } from './map-gen.js';

/** Give the staged run a lived-in deck, relics, gold and a few scars. */
function seasonedRun(seed) {
  newRun(seed);
  G.deck.push(
    makeCard('moltenLance'), makeCard('wildfire'), makeCard('cinderSlash', true),
    makeCard('smokeVeil'), makeCard('sootDart'), makeCard('temperedWill'),
    makeCard('glassShard'), makeCard('ashWard'),
  );
  G.relics.push('emberRing', 'ashCharm', 'glassEye', 'kilnCoin');
  G.gold = 214;
  G.hp = 54;
  gainPotion('emberFlask');
  gainPotion('swiftTonic');
  // Mark a plausible road up the map so the map shot shows a journey.
  let nodeId = null;
  for (let step = 0; step < 6; step++) {
    const options = reachableFrom(G.map, nodeId);
    if (!options.length) break;
    nodeId = options[Math.floor(options.length / 2)];
    const node = G.map.nodes.get(nodeId);
    node.visited = true;
    G.currentNodeId = nodeId;
    G.floor = node.floor;
  }
  G.stats = { battles: 6, elites: 1, cardsPlayed: 41, damageDealt: 386, goldEarned: 298, rooms: 7 };
}

export async function stageShot(name, seed) {
  document.body.classList.add('shot-mode');
  seasonedRun(seed);
  if (name === 'map') {
    G.go('map');
    return;
  }
  if (name === 'reward') {
    G.floor = 5;
    onCombatWon('elite');
    return;
  }
  if (name === 'boss') {
    G.floor = 13;
    G.hp = 61;
    G.deck.push(makeCard('saintsPyre'), makeCard('eternalEmber'), makeCard('cataclysmBell'));
    startCombat('boss');
    const c = G.combat;
    c.turn = 4;
    c.player.strength = 3;
    c.player.block = 9;
    c.enemies[0].hp = 132; // into phase 2, Litany of Sparks telegraphed
    c.enemies[0].burn = 4;
    c.enemies[0].brittle = 2;
    c.enemies[0].intent = c.enemies[0].def.phase2[0];
    c.hand = [makeCard('saintsPyre'), makeCard('moltenLance', true), makeCard('mirrorOfAsh'),
      makeCard('emberRain'), makeCard('searingBrand')];
    c.energy = 3;
    c.log = 'The Saint cracks its halo — phase two!';
    G.refresh();
    return;
  }
  // Default: the cover — mid-combat against two foes, one card already played.
  G.floor = 4;
  startCombat('battle', ['kilnHound', 'cinderMoth']);
  const c = G.combat;
  c.turn = 3;
  c.enemies[0].hp = 27;
  c.enemies[0].burn = 3;
  c.enemies[0].brittle = 2;
  c.enemies[0].intent = c.enemies[0].def.moves[1]; // Maul 11
  c.enemies[1].hp = 21;
  c.enemies[1].weak = 1;
  c.enemies[1].intent = c.enemies[1].def.moves[0]; // Ash Dust: Weak 2
  c.player.block = 8;
  c.player.strength = 2;
  c.hand = [makeCard('wildfire'), makeCard('cinderSlash', true), makeCard('sootDart'),
    makeCard('ashWard'), makeCard('glassShard')];
  c.discard = [makeCard('emberJab'), makeCard('ashGuard'), makeCard('stoke'), makeCard('emberToss')];
  c.exhaustPile = [makeCard('kindle')];
  c.energy = 3;
  // Play the 0-cost shard for real, then settle at 2/3 energy with a fresh draw,
  // exactly like a player mid-turn weighing the Wildfire.
  await playCard(c.hand[4], c.enemies[1]);
  c.hand = [makeCard('wildfire'), makeCard('cinderSlash', true), makeCard('sootDart'),
    makeCard('ashWard'), makeCard('twinFangs')];
  c.energy = 2;
  c.log = 'Turn 3 — the Hound winds up a Maul. Spend 2 Energy wisely.';
  G.refresh();
}
