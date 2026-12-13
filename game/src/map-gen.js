// map-gen.js — the Kilnspire: a branching map of rooms that ends at the boss.
// 13 floors of lanes woven by random walks, then room types dealt under roguelike rules:
// first floor always a battle, a treasure landing mid-climb, a rest before the boss,
// elites only once the deck has legs, shops and events sprinkled between.

export const FLOORS = 13; // rows 0..12, boss sits above row 12
export const LANES = 7;

export const ROOM_INFO = {
  battle:   { label: 'Battle', icon: 'swords', hue: 14 },
  elite:    { label: 'Elite', icon: 'skull', hue: 350 },
  rest:     { label: 'Rest', icon: 'campfire', hue: 36 },
  shop:     { label: 'Shop', icon: 'coin', hue: 48 },
  event:    { label: 'Event', icon: 'question', hue: 275 },
  treasure: { label: 'Treasure', icon: 'chest', hue: 52 },
  boss:     { label: 'BOSS', icon: 'crown', hue: 42 },
};

/**
 * Build the map. Nodes: {id, floor, lane, type, next:[ids], x, y (0..1 jittered layout)}.
 * Returns {nodes: Map, rows: [[ids]], bossId, startIds}.
 */
export function generateMap(rng) {
  const nodes = new Map();
  const rows = [];
  const key = (f, l) => `${f}:${l}`;
  const ensure = (f, l) => {
    const id = key(f, l);
    if (!nodes.has(id)) {
      nodes.set(id, {
        id, floor: f, lane: l, type: 'battle', next: [],
        x: (l + 0.5) / LANES + (rng.next() - 0.5) * 0.05,
        y: f / (FLOORS - 1),
        visited: false,
      });
      rows[f].push(id);
    }
    return nodes.get(id);
  };
  for (let f = 0; f < FLOORS; f++) rows.push([]);

  // Six climbers walk up, drifting at most one lane per floor, weaving the branches.
  for (let path = 0; path < 6; path++) {
    let lane = rng.int(0, LANES - 1);
    let prev = ensure(0, lane);
    for (let f = 1; f < FLOORS; f++) {
      lane = Math.max(0, Math.min(LANES - 1, lane + rng.int(-1, 1)));
      const node = ensure(f, lane);
      if (!prev.next.includes(node.id)) prev.next.push(node.id);
      prev = node;
    }
  }
  // Every top-row node leads to the boss.
  const boss = { id: 'boss', floor: FLOORS, lane: 3, type: 'boss', next: [], x: 0.5, y: 1.09, visited: false };
  nodes.set('boss', boss);
  for (const id of rows[FLOORS - 1]) nodes.get(id).next = ['boss'];

  assignRoomTypes(rng, nodes, rows);
  return { nodes, rows, bossId: 'boss', startIds: rows[0].slice() };
}

function assignRoomTypes(rng, nodes, rows) {
  for (const node of nodes.values()) {
    if (node.type === 'boss') continue;
    const f = node.floor;
    if (f === 0) node.type = 'battle';
    else if (f === 6) node.type = 'treasure';        // the mid-climb landing
    else if (f === FLOORS - 1) node.type = 'rest';    // breathe before the Saint
    else {
      const roll = rng.next();
      if (f >= 4 && roll < 0.13) node.type = 'elite';
      else if (roll < 0.24) node.type = 'rest';
      else if (roll < 0.36) node.type = 'shop';
      else if (roll < 0.58) node.type = 'event';
      else node.type = 'battle';
    }
  }
  // Guarantee the run offers at least two elites and two shops somewhere to aim for.
  const ensureCount = (type, want, minFloor) => {
    let have = [...nodes.values()].filter((n) => n.type === type).length;
    const candidates = rng.shuffle([...nodes.values()].filter(
      (n) => n.type === 'battle' && n.floor >= minFloor && n.floor < FLOORS - 1));
    while (have < want && candidates.length) {
      candidates.pop().type = type;
      have++;
    }
  };
  ensureCount('elite', 2, 4);
  ensureCount('shop', 2, 2);
  void rows;
}

/** Nodes the player may step to next: the starts, or the current node's exits. */
export function reachableFrom(map, currentId) {
  if (!currentId) return map.startIds;
  const cur = map.nodes.get(currentId);
  return cur ? cur.next : [];
}
