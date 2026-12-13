// card-view.js — DOM builders for the pieces every screen shares: a playable card,
// an enemy intent bubble, status chips, relic/potion icons, and the top HUD bar.

import { G, seedLabel } from './state.js';
import { CARDS, cardCost, cardDesc, cardName } from './cards.js';
import { RELICS, POTIONS } from './relics.js';
import { intentDamage } from './enemies.js';
import { icon } from './art.js';

export function el(tag, cls, html) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (html !== undefined) node.innerHTML = html;
  return node;
}

const RARITY_LABEL = { starter: 'Starter', common: 'Common', uncommon: 'Uncommon', rare: 'Rare' };

/**
 * A card face. opts: {playable, selected, dimmed, price, onClick, small}
 * The art window is a hue-tinted panel with the card's motif icon large inside.
 */
export function cardElement(card, opts = {}) {
  const def = CARDS[card.id];
  const node = el('button', 'card rarity-' + def.rarity + (card.up ? ' upgraded' : ''));
  node.type = 'button';
  node.dataset.uid = card.uid;
  if (opts.playable === false) node.classList.add('unplayable');
  if (opts.selected) node.classList.add('selected');
  if (opts.small) node.classList.add('card-small');
  node.setAttribute('aria-label', `${cardName(card)}, cost ${cardCost(card)}, ${cardDesc(card)}`);
  node.innerHTML = `
    <span class="card-cost">${cardCost(card)}</span>
    <span class="card-name">${cardName(card)}</span>
    <span class="card-art" style="background:
      radial-gradient(circle at 50% 78%, hsl(${def.hue} 90% 62% / .95), hsl(${def.hue} 70% 34% / .9) 55%, hsl(${def.hue} 55% 18%) 100%)">
      ${icon(def.art, opts.small ? 44 : 58, 'rgba(255,246,230,.96)', 1.55)}
    </span>
    <span class="card-type">${def.type} · ${RARITY_LABEL[def.rarity]}</span>
    <span class="card-desc">${cardDesc(card)}</span>
    ${opts.price !== undefined ? `<span class="card-price">${icon('gold', 15, '#ffd27a')} ${opts.price}</span>` : ''}
    ${opts.keyHint ? `<span class="card-key">${opts.keyHint}</span>` : ''}`;
  if (opts.onClick) node.addEventListener('click', (ev) => { ev.stopPropagation(); opts.onClick(card, node); });
  return node;
}

/** The telegraphed intent bubble above an enemy: icon + number, readable at a glance. */
export function intentBubble(enemy) {
  const m = enemy.intent;
  const bubble = el('div', 'intent');
  if (!m) { bubble.innerHTML = `<span class="intent-label">…</span>`; return bubble; }
  const parts = [];
  if (m.dmg) {
    const hits = m.hits && m.hits > 1 ? `×${m.hits}` : '';
    parts.push(`<span class="intent-main intent-attack">${icon('sword', 21, '#ff7a5c', 2.2)} ${intentDamage(enemy)}${hits}</span>`);
  }
  if (m.block) parts.push(`<span class="intent-main intent-defend">${icon('shield', 20, '#7ac7ff', 2.2)} ${m.block}</span>`);
  if (m.strength) parts.push(`<span class="intent-main intent-buff">${icon('buff', 19, '#ffd27a', 2.2)} +${m.strength} STR</span>`);
  if (m.weak) parts.push(`<span class="intent-sub">${icon('debuff', 16, '#c9a7ff', 2.2)} Weak ${m.weak}</span>`);
  if (m.brittle) parts.push(`<span class="intent-sub">${icon('crack', 16, '#9fe8ff', 2.2)} Brittle ${m.brittle}</span>`);
  if (m.burn) parts.push(`<span class="intent-sub">${icon('flame', 16, '#ff9a3c', 2.2)} Burn ${m.burn}</span>`);
  bubble.innerHTML = parts.join('') + `<span class="intent-label">${m.label}</span>`;
  bubble.title = `Intent: ${m.label}`;
  return bubble;
}

/** Status chips under a combatant: Burn, Brittle, Weak, Strength, Block. */
export function statusChips(fighter, isPlayer = false) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip chip-block">${icon('shield', 14, '#7ac7ff')} ${fighter.block} Block</span>`);
  if (fighter.burn > 0) chips.push(`<span class="chip chip-burn">${icon('flame', 14, '#ff9a3c')} Burn ${fighter.burn}</span>`);
  if (fighter.brittle > 0) chips.push(`<span class="chip chip-brittle">${icon('crack', 14, '#9fe8ff')} Brittle ${fighter.brittle}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="chip chip-weak">${icon('debuff', 14, '#c9a7ff')} Weak ${fighter.weak}</span>`);
  if (fighter.strength > 0) chips.push(`<span class="chip chip-str">${icon('buff', 14, '#ffd27a')} Str ${fighter.strength}</span>`);
  if (isPlayer && fighter.energyPerTurn > 0) chips.push(`<span class="chip chip-str">${icon('energy', 14, '#ffe36b')} +${fighter.energyPerTurn} Energy/turn</span>`);
  if (isPlayer && fighter.strengthPerTurn > 0) chips.push(`<span class="chip chip-str">${icon('buff', 14, '#ffd27a')} +${fighter.strengthPerTurn} Str/turn</span>`);
  const wrap = el('div', 'chips', chips.join(''));
  return wrap;
}

export function hpBar(hp, maxHp, block = 0) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  const wrap = el('div', 'hpbar');
  wrap.innerHTML = `<span class="hpbar-fill" style="width:${pct}%"></span>
    <span class="hpbar-text">${hp} / ${maxHp}${block > 0 ? ` &nbsp;${icon('shield', 13, '#bfe3ff')} ${block}` : ''}</span>`;
  return wrap;
}

export function relicIcon(relicId, size = 30) {
  const r = RELICS[relicId];
  const node = el('span', 'relic-icon', icon(r.icon, size - 10, `hsl(${r.hue} 85% 72%)`, 1.8));
  node.style.background = `radial-gradient(circle at 50% 35%, hsl(${r.hue} 60% 34%), hsl(${r.hue} 55% 16%))`;
  node.title = `${r.name} — ${r.desc}`;
  return node;
}

export function potionIcon(potionId, size = 34) {
  if (!potionId) return el('span', 'potion-slot empty', '');
  const p = POTIONS[potionId];
  const node = el('span', 'potion-slot', icon('flask', size - 12, `hsl(${p.hue} 90% 74%)`, 1.9));
  node.style.background = `radial-gradient(circle at 50% 70%, hsl(${p.hue} 75% 40%), hsl(${p.hue} 60% 16%))`;
  node.title = `${p.name} — ${p.desc}`;
  return node;
}

/** The persistent top bar: HP, gold, floor, seed, relics, potions, deck/map/help/sound. */
export function hudElement(handlers = {}) {
  const hud = el('header', 'hud');
  const left = el('div', 'hud-left');
  left.innerHTML = `
    <span class="hud-logo">${icon('flame', 22, '#ff9a3c', 2)} EMBERFALL</span>
    <span class="hud-stat hud-hp">${icon('hp', 18, '#ff7a8c', 2)} ${G.hp}/${G.maxHp}</span>
    <span class="hud-stat hud-gold">${icon('gold', 18, '#ffd27a', 2)} ${G.gold}</span>
    <span class="hud-stat">${icon('map', 17, '#c9b8ff', 2)} Floor ${Math.min(G.floor + 1, 14)}/14</span>
    <span class="hud-stat hud-deckcount">${icon('deck', 17, '#9fe8ff', 2)} Deck ${G.deck.length}</span>
    <span class="hud-seed">${seedLabel()}</span>`;
  const mid = el('div', 'hud-relics');
  for (const id of G.relics) mid.appendChild(relicIcon(id));
  if (!G.relics.length) mid.innerHTML = '<span class="hud-norelic">no relics yet</span>';
  const right = el('div', 'hud-right');
  const potions = el('div', 'hud-potions');
  G.potions.forEach((p, i) => {
    const node = potionIcon(p);
    if (p && handlers.onPotion) {
      node.classList.add('clickable');
      node.addEventListener('click', () => handlers.onPotion(i));
    }
    potions.appendChild(node);
  });
  right.appendChild(potions);
  const mkBtn = (label, title, fn) => {
    const b = el('button', 'hud-btn', label);
    b.type = 'button'; b.title = title;
    b.addEventListener('click', fn);
    return b;
  };
  if (handlers.onDeck) right.appendChild(mkBtn(`${icon('deck', 17)} Deck`, 'View your deck (D)', handlers.onDeck));
  if (handlers.onMap) right.appendChild(mkBtn(`${icon('map', 17)} Map`, 'View the map', handlers.onMap));
  right.appendChild(mkBtn(icon(G.muted ? 'mute' : 'sound', 17), 'Toggle sound (M)', () => handlers.onMute && handlers.onMute()));
  right.appendChild(mkBtn(icon('help', 17), 'How to play (H)', () => handlers.onHelp && handlers.onHelp()));
  hud.append(left, mid, right);
  return hud;
}
