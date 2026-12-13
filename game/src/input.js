// input.js — keyboard play: number keys play hand cards, E/Space ends the turn,
// D deck, H help, M mute, Esc cancels targeting or closes overlays.

import { G } from './state.js';
import { CARDS, cardCost } from './cards.js';
import { playCard, endTurn } from './combat.js';
import { sfx } from './audio.js';

export function installKeyboard(handlers) {
  addEventListener('keydown', async (ev) => {
    if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA')) {
      if (ev.key === 'Enter' && G.screen === 'title') handlers.onNewRun();
      return;
    }
    const key = ev.key.toLowerCase();
    if (key === 'escape') {
      if (G.deckView) { handlers.onCloseDeck(); return; }
      if (G.helpOpen) { handlers.onHelp(); return; }
      if (G.combat && (G.combat.selectedUid || G.combat.potionIndex !== null)) {
        G.combat.selectedUid = null;
        G.combat.potionIndex = null;
        G.refresh();
      }
      return;
    }
    if (key === 'h') { handlers.onHelp(); return; }
    if (key === 'm') { handlers.onMute(); return; }
    if (key === 'd' && G.screen !== 'title') { handlers.onDeck(); return; }
    if (G.screen === 'title' && (key === 'enter' || key === ' ')) { ev.preventDefault(); handlers.onNewRun(); return; }
    if (G.screen !== 'combat' || !G.combat || G.combat.busy || G.combat.over) return;
    if (key === 'e' || key === ' ') {
      ev.preventDefault();
      await endTurn();
      return;
    }
    const idx = Number(key) - 1;
    if (idx >= 0 && idx < G.combat.hand.length) {
      const card = G.combat.hand[idx];
      const def = CARDS[card.id];
      if (cardCost(card) > G.combat.energy) { sfx.error(); return; }
      if (def.target === 'enemy') {
        // Quick-play: if a card is already selected, number keys pick the enemy instead.
        if (G.combat.selectedUid === card.uid) { G.combat.selectedUid = null; G.refresh(); return; }
        G.combat.selectedUid = card.uid;
        G.combat.log = `Choose a target for ${def.name} — click an enemy.`;
        sfx.select();
        G.refresh();
      } else {
        await playCard(card, null);
      }
    }
  });
}
