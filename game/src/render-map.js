// render-map.js — the Kilnspire map: branching room nodes from the kiln floor (bottom)
// to the Saint (top). Reachable rooms pulse; visited rooms dim; the taken road glows.

import { G } from './state.js';
import { ROOM_INFO, reachableFrom } from './map-gen.js';
import { el, hudElement } from './card-view.js';
import { icon } from './art.js';

export function renderMap(app, handlers, onEnter) {
  const screen = el('div', 'screen map-screen');
  screen.appendChild(hudElement(handlers));

  const wrap = el('div', 'map-wrap');
  const title = el('div', 'map-title',
    `<h2>${icon('flame', 26, '#ff9a3c', 2)} THE KILNSPIRE</h2>
     <p>${G.currentNodeId ? 'Choose your next room — every road ends at the Saint.' : 'Pick a door on the kiln floor to begin the climb.'}</p>`);
  wrap.appendChild(title);

  const board = el('div', 'map-board');
  const reachable = new Set(reachableFrom(G.map, G.currentNodeId));
  const nodes = [...G.map.nodes.values()];

  // Paths as one SVG underlay, stretched over the board.
  const lines = [];
  for (const node of nodes) {
    for (const nextId of node.next) {
      const next = G.map.nodes.get(nextId);
      const taken = node.visited && next.visited;
      const open = node.id === G.currentNodeId && reachable.has(nextId);
      lines.push(`<line x1="${node.x * 100}" y1="${96.5 - (node.y / 1.09) * 93}" x2="${next.x * 100}" y2="${96.5 - (next.y / 1.09) * 93}"
        class="map-path${taken ? ' taken' : ''}${open ? ' open' : ''}"/>`);
    }
  }
  const svg = el('div', 'map-lines',
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>`);
  board.appendChild(svg);

  for (const node of nodes) {
    const info = ROOM_INFO[node.type];
    const isReachable = reachable.has(node.id);
    const isCurrent = node.id === G.currentNodeId;
    const btn = el('button',
      'map-node node-' + node.type + (node.visited ? ' visited' : '') +
      (isReachable ? ' reachable' : '') + (isCurrent ? ' current' : ''));
    btn.type = 'button';
    btn.style.left = `${node.x * 100}%`;
    btn.style.top = `${96.5 - (node.y / 1.09) * 93}%`;
    btn.style.setProperty('--hue', info.hue);
    btn.innerHTML = `${icon(info.icon, node.type === 'boss' ? 32 : 20, `hsl(${info.hue} 88% 74%)`, 1.9)}
      <span class="node-label">${info.label}</span>`;
    btn.title = `Floor ${node.floor + 1}: ${info.label}${isReachable ? ' — click to enter' : ''}`;
    btn.disabled = !isReachable;
    if (isReachable) btn.addEventListener('click', () => onEnter(node));
    board.appendChild(btn);
  }
  wrap.appendChild(board);

  const legend = el('div', 'map-legend');
  for (const [type, info] of Object.entries(ROOM_INFO)) {
    legend.appendChild(el('span', 'legend-item',
      `${icon(info.icon, 17, `hsl(${info.hue} 88% 74%)`, 2)} ${info.label}`));
  }
  legend.appendChild(el('span', 'legend-note', 'Elites and the boss drop relics · rests heal or upgrade · shops sell cards'));
  wrap.appendChild(legend);

  screen.appendChild(wrap);
  app.appendChild(screen);
}
