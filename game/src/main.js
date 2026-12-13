// main.js — boot and screen router. Owns the render dispatch, the shared HUD handlers,
// overlay state, and the ?shot= / ?seed= URL parameters. Everything else is a module.

import { G, newRun } from './state.js';
import { hashSeed } from './rng.js';
import { renderCombat } from './render-combat.js';
import { renderMap } from './render-map.js';
import {
  renderTitle, renderReward, renderShop, renderRest, renderEvent,
  renderTreasure, renderEnd, renderHelp, renderDeckView,
} from './render-screens.js';
import { enterNode, onCombatWon, onCombatLost } from './rooms.js';
import { installKeyboard } from './input.js';
import { initFx } from './fx.js';
import { setMuted, startDrone, unlockAudio } from './audio.js';
import { stageShot } from './shots.js';

const app = document.getElementById('app');
const overlayRoot = document.getElementById('overlay-root');
const status = document.getElementById('status');

const handlers = {
  onNewRun() {
    const field = document.getElementById('seed-field');
    const typed = field && field.value.trim();
    const seed = typed ? hashSeed(typed) : (Math.random() * 0xffffffff) >>> 0;
    G.phoenixUsed = false;
    newRun(seed);
    startDrone();
    G.go('map');
  },
  onHelp() {
    G.helpOpen = !G.helpOpen;
    renderOverlays();
  },
  onMute() {
    setMuted(!G.muted);
    render();
  },
  onDeck() {
    G.deckView = { title: 'Your Deck', cards: G.deck, onPick: null };
    renderOverlays();
  },
  onPile(title, cards) {
    G.deckView = { title, cards, onPick: null };
    renderOverlays();
  },
  onPickCard(title, cards, onPick) {
    G.deckView = { title, cards, onPick };
    renderOverlays();
  },
  onCloseDeck() {
    G.deckView = null;
    renderOverlays();
  },
  onMap() {
    if (G.screen !== 'combat') G.go('map');
  },
};

function renderOverlays() {
  overlayRoot.innerHTML = '';
  if (G.helpOpen) renderHelp(overlayRoot, () => handlers.onHelp());
  if (G.deckView) renderDeckView(overlayRoot, G.deckView, () => handlers.onCloseDeck());
}

function render() {
  app.innerHTML = '';
  const screen = G.screen;
  if (screen === 'title') renderTitle(app, handlers);
  else if (screen === 'map') renderMap(app, handlers, (node) => { startDrone(); enterNode(node); });
  else if (screen === 'combat') renderCombat(app, handlers);
  else if (screen === 'reward') renderReward(app, handlers);
  else if (screen === 'shop') renderShop(app, handlers);
  else if (screen === 'rest') renderRest(app, handlers);
  else if (screen === 'event') renderEvent(app, handlers);
  else if (screen === 'treasure') renderTreasure(app, handlers);
  else if (screen === 'win') renderEnd(app, handlers, true);
  else if (screen === 'lose') renderEnd(app, handlers, false);
  status.textContent = `EMBERFALL — ${screen}, floor ${G.floor + 1}, HP ${G.hp} of ${G.maxHp}, ${G.gold} gold.`;
}

G.go = (screen) => { G.screen = screen; render(); };
G.refresh = render;
G.combatWon = onCombatWon;
G.combatLost = onCombatLost;

initFx();
installKeyboard(handlers);
addEventListener('pointerdown', () => { unlockAudio(); startDrone(); }, { once: true });
addEventListener('keydown', () => { unlockAudio(); startDrone(); }, { once: true });

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  const seed = params.get('seed') ? hashSeed(params.get('seed')) : 20261213;
  stageShot(shot, seed);
} else {
  newRun((Math.random() * 0xffffffff) >>> 0);
  G.go('title');
}
