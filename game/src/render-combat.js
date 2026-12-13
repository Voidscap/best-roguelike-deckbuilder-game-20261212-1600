// render-combat.js — the fight screen: alchemist vs kiln creatures, intent bubbles,
// the fanned hand, the energy orb, draw/discard/exhaust piles, and the End Turn button.
// Click a card to play it (targeted cards then click an enemy); keys 1-9, E/Space end turn.

import { G } from './state.js';
import { CARDS, cardCost } from './cards.js';
import { playCard, endTurn, usePotion } from './combat.js';
import { cardElement, el, hpBar, hudElement, intentBubble, statusChips } from './card-view.js';
import { alchemistSvg, creatureSvg, icon } from './art.js';
import { sfx } from './audio.js';

export function renderCombat(app, handlers) {
  const c = G.combat;
  const screen = el('div', 'screen combat-screen');
  screen.appendChild(hudElement({ ...handlers, onPotion: (i) => usePotion(i) }));

  const arena = el('div', 'arena');
  const backdrop = el('div', 'arena-backdrop');
  backdrop.innerHTML = `<span class="kiln-arch"></span><span class="kiln-arch arch2"></span>
    <span class="arena-floor"></span>`;
  arena.appendChild(backdrop);

  // ---- player ----
  const playerSide = el('div', 'fighter player-side');
  const selected = c.hand.find((h) => h.uid === c.selectedUid);
  const targeting = Boolean(selected || c.potionIndex !== null);
  playerSide.innerHTML = `<div class="fighter-name">Cinder Alchemist</div>`;
  const pFig = el('div', 'fighter-fig' + (c.player.block > 0 ? ' has-block' : ''), alchemistSvg(218));
  pFig.id = 'player-fig';
  playerSide.appendChild(pFig);
  playerSide.appendChild(hpBar(G.hp, G.maxHp, c.player.block));
  playerSide.appendChild(statusChips({ ...c.player, block: 0 }, true));
  arena.appendChild(playerSide);

  const vs = el('div', 'arena-log', `<span class="turn-badge">TURN ${c.turn}</span><span>${c.log}</span>`);
  arena.appendChild(vs);

  // ---- enemies ----
  const enemySide = el('div', 'enemy-side');
  for (const enemy of c.enemies) {
    const dead = enemy.hp <= 0;
    const box = el('div', 'fighter enemy-fighter' + (dead ? ' dead' : '') + (targeting && !dead ? ' targetable' : ''));
    box.dataset.eid = enemy.eid;
    box.appendChild(intentBubble(enemy));
    box.appendChild(el('div', 'fighter-name', enemy.name + (enemy.def.elite ? ' ★ ELITE' : enemy.def.boss ? ' ★ BOSS' : '')));
    const fig = el('div', 'fighter-fig' + (enemy.block > 0 ? ' has-block' : ''),
      creatureSvg(enemy.def.art, enemy.def.hue, Math.round(218 * (enemy.def.scale || 1))));
    box.appendChild(fig);
    box.appendChild(hpBar(Math.max(0, enemy.hp), enemy.maxHp, enemy.block));
    box.appendChild(statusChips({ ...enemy, block: 0 }));
    if (!dead) {
      box.addEventListener('click', async () => {
        if (c.busy) return;
        if (c.potionIndex !== null) { await usePotion(c.potionIndex, enemy); return; }
        const card = c.hand.find((h) => h.uid === c.selectedUid);
        if (card) await playCard(card, enemy);
      });
    }
    enemySide.appendChild(box);
  }
  arena.appendChild(enemySide);
  screen.appendChild(arena);

  // ---- bottom bar: piles, energy, hand, end turn ----
  const bar = el('div', 'combat-bar');

  const drawPile = el('button', 'pile pile-draw',
    `${icon('deck', 30, '#9fe8ff', 1.7)}<span class="pile-count">${c.drawPile.length}</span><span class="pile-label">DRAW PILE</span>`);
  drawPile.type = 'button';
  drawPile.title = 'View draw pile';
  drawPile.addEventListener('click', () => handlers.onPile('Draw Pile', c.drawPile));
  bar.appendChild(drawPile);

  const energy = el('div', 'energy-orb' + (c.energy === 0 ? ' empty' : ''),
    `${icon('energy', 30, '#fff3c4', 2)}<span class="energy-num">${c.energy}<small>/${c.maxEnergy + c.player.energyPerTurn}</small></span><span class="energy-label">ENERGY</span>`);
  bar.appendChild(energy);

  const hand = el('div', 'hand');
  const n = c.hand.length;
  c.hand.forEach((card, i) => {
    const def = CARDS[card.id];
    const playable = cardCost(card) <= c.energy && !c.busy;
    const node = cardElement(card, {
      playable,
      selected: c.selectedUid === card.uid,
      keyHint: i < 9 ? String(i + 1) : '',
      onClick: async () => {
        if (c.busy) return;
        if (cardCost(card) > c.energy) { sfx.error(); c.log = 'Not enough Energy for that card.'; G.refresh(); return; }
        if (def.target === 'enemy') {
          if (c.selectedUid === card.uid) { c.selectedUid = null; }
          else { c.selectedUid = card.uid; c.potionIndex = null; sfx.select(); c.log = `Choose a target for ${def.name}.`; }
          G.refresh();
        } else {
          await playCard(card, null);
        }
      },
    });
    const mid = (n - 1) / 2;
    node.style.setProperty('--fan-rot', `${(i - mid) * 2.6}deg`);
    node.style.setProperty('--fan-y', `${Math.abs(i - mid) * 4}px`);
    node.style.zIndex = String(i + 1);
    hand.appendChild(node);
  });
  if (!n) hand.appendChild(el('div', 'hand-empty', c.busy ? '…' : 'No cards in hand — end your turn.'));
  bar.appendChild(hand);

  const rightStack = el('div', 'bar-right');
  const endBtn = el('button', 'end-turn-btn', `END TURN ${icon('check', 18, '#fff3c4', 2.4)}`);
  endBtn.type = 'button';
  endBtn.disabled = c.busy || c.over;
  endBtn.title = 'End turn (E or Space)';
  endBtn.addEventListener('click', () => endTurn());
  rightStack.appendChild(endBtn);
  const piles = el('div', 'pile-row');
  const discard = el('button', 'pile pile-discard',
    `${icon('deck', 24, '#ffb3a0', 1.7)}<span class="pile-count">${c.discard.length}</span><span class="pile-label">DISCARD</span>`);
  discard.type = 'button';
  discard.addEventListener('click', () => handlers.onPile('Discard Pile', c.discard));
  const exhaust = el('button', 'pile pile-exhaust',
    `${icon('flame', 24, '#c9a7ff', 1.7)}<span class="pile-count">${c.exhaustPile.length}</span><span class="pile-label">EXHAUST</span>`);
  exhaust.type = 'button';
  exhaust.addEventListener('click', () => handlers.onPile('Exhaust Pile', c.exhaustPile));
  piles.append(discard, exhaust);
  rightStack.appendChild(piles);
  bar.appendChild(rightStack);

  screen.appendChild(bar);
  const hint = el('div', 'combat-hint',
    targeting ? 'Click a glowing enemy to strike — Esc or click the card again to cancel.'
      : 'Click a card to play it · 1–9 quick-play · E / Space end turn · H help · D deck');
  screen.appendChild(hint);
  app.appendChild(screen);
}
