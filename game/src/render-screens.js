// render-screens.js — every non-combat screen: title, battle reward draft, shop, rest,
// event, treasure, victory/defeat, plus the help and deck-view overlays.

import { G, seedLabel, hasRelic } from './state.js';
import { cardElement, el, hudElement, potionIcon, relicIcon } from './card-view.js';
import { RELICS, POTIONS } from './relics.js';
import { cardName } from './cards.js';
import { alchemistSvg, creatureSvg, icon } from './art.js';
import * as rooms from './rooms.js';

function panelScreen(app, handlers, cls) {
  const screen = el('div', 'screen ' + cls);
  screen.appendChild(hudElement(handlers));
  const panel = el('div', 'panel');
  screen.appendChild(panel);
  app.appendChild(screen);
  return panel;
}

function continueButton(label, fn) {
  const b = el('button', 'big-btn', label);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}

export function renderTitle(app, handlers) {
  const screen = el('div', 'screen title-screen');
  screen.innerHTML = `
    <div class="title-art">
      <span class="title-fig title-fig-left">${creatureSvg('golem', 10, 230)}</span>
      <span class="title-fig title-fig-mid">${alchemistSvg(270)}</span>
      <span class="title-fig title-fig-right">${creatureSvg('saint', 42, 250)}</span>
    </div>
    <h1 class="game-title">EMBER<span>FALL</span></h1>
    <p class="game-subtitle">A roguelike deckbuilder — climb the Kilnspire, draft your deck,
      read every enemy intent, and unseat the Saint of the Kiln.</p>
    <div class="title-features">
      <span>${icon('deck', 18, '#9fe8ff')} 35 cards to draft &amp; upgrade</span>
      <span>${icon('sword', 18, '#ff7a5c')} Telegraphed enemy intents</span>
      <span>${icon('map', 18, '#c9b8ff')} Branching map · elites · shop · rests</span>
      <span>${icon('crown', 18, '#ffd27a')} A three-phase boss</span>
    </div>`;
  const row = el('div', 'title-actions');
  const start = continueButton(`${icon('flame', 20, '#fff3c4', 2.2)} BEGIN THE CLIMB`, () => handlers.onNewRun());
  start.classList.add('title-start');
  const help = continueButton('How to play (H)', () => handlers.onHelp());
  help.classList.add('ghost-btn');
  const seedWrap = el('label', 'seed-input', `Seed <input id="seed-field" type="text" placeholder="random" maxlength="12"></label>`);
  row.append(start, help, seedWrap);
  screen.appendChild(row);
  screen.appendChild(el('p', 'title-foot',
    'Keyboard + mouse · 1–9 play cards · E end turn · D deck · H help · M mute · every run is seeded and reproducible'));
  app.appendChild(screen);
}

export function renderReward(app, handlers) {
  const r = G.reward;
  const panel = panelScreen(app, handlers, 'reward-screen');
  panel.appendChild(el('h2', 'panel-title', `${icon('crown', 30, '#ffd27a', 2)} VICTORY`));
  const spoils = [`<span class="spoil">${icon('gold', 20, '#ffd27a')} +${r.gold} gold</span>`];
  if (r.relic) spoils.push(`<span class="spoil">${icon(RELICS[r.relic].icon, 20, '#ffe3a3')} Relic: <b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].desc}</span>`);
  if (r.potion) spoils.push(`<span class="spoil">${icon('flask', 20, '#9fe8ff')} Potion: <b>${POTIONS[r.potion].name}</b> — ${POTIONS[r.potion].desc}</span>`);
  panel.appendChild(el('div', 'spoils', spoils.join('')));
  panel.appendChild(el('p', 'panel-text',
    r.picked ? 'Added to your deck. The spire awaits.' : 'Draft <b>one card</b> into your deck — or skip to keep it lean.'));
  const row = el('div', 'card-row');
  for (const card of r.choices) {
    row.appendChild(cardElement(card, {
      dimmed: r.picked,
      onClick: () => rooms.pickRewardCard(card),
    }));
  }
  panel.appendChild(row);
  const actions = el('div', 'panel-actions');
  if (!r.picked) {
    const skip = continueButton('Skip card', () => { r.picked = true; G.refresh(); });
    skip.classList.add('ghost-btn');
    actions.appendChild(skip);
  }
  actions.appendChild(continueButton(`${icon('map', 19, '#fff3c4', 2)} Back to the map`, () => G.go('map')));
  panel.appendChild(actions);
}

export function renderShop(app, handlers) {
  const shop = G.reward;
  const panel = panelScreen(app, handlers, 'shop-screen');
  panel.appendChild(el('h2', 'panel-title', `${icon('coin', 30, '#ffd27a', 2)} THE EMBER STALL`));
  panel.appendChild(el('p', 'panel-text', `${shop.message} &nbsp;·&nbsp; You carry <b>${G.gold} gold</b>.`));
  const row = el('div', 'card-row shop-row');
  for (const item of shop.cards) {
    const node = cardElement(item.card, {
      price: item.sold ? undefined : item.price,
      playable: !item.sold && G.gold >= item.price,
      onClick: () => rooms.shopBuyCard(item),
    });
    if (item.sold) node.classList.add('sold');
    row.appendChild(node);
  }
  panel.appendChild(row);

  const shelf = el('div', 'shop-shelf');
  if (shop.relic) {
    const r = RELICS[shop.relic.id];
    const b = el('button', 'shelf-item' + (shop.relic.sold ? ' sold' : ''));
    b.type = 'button';
    b.appendChild(relicIcon(shop.relic.id, 44));
    b.appendChild(el('span', '', `<b>${r.name}</b><small>${r.desc}</small><span class="shelf-price">${icon('gold', 15, '#ffd27a')} ${shop.relic.sold ? 'SOLD' : shop.relic.price}</span>`));
    b.addEventListener('click', () => rooms.shopBuyRelic());
    shelf.appendChild(b);
  }
  const p = POTIONS[shop.potion.id];
  const pb = el('button', 'shelf-item' + (shop.potion.sold ? ' sold' : ''));
  pb.type = 'button';
  pb.appendChild(potionIcon(shop.potion.id, 44));
  pb.appendChild(el('span', '', `<b>${p.name}</b><small>${p.desc}</small><span class="shelf-price">${icon('gold', 15, '#ffd27a')} ${shop.potion.sold ? 'SOLD' : shop.potion.price}</span>`));
  pb.addEventListener('click', () => rooms.shopBuyPotion());
  shelf.appendChild(pb);

  const remove = el('button', 'shelf-item' + (shop.removed ? ' sold' : ''));
  remove.type = 'button';
  remove.innerHTML = `${icon('flame', 34, '#ff9a3c', 1.8)}<span><b>Card Removal</b><small>Burn one card from your deck forever.</small>
    <span class="shelf-price">${icon('gold', 15, '#ffd27a')} ${shop.removed ? 'DONE' : shop.removePrice}</span></span>`;
  remove.addEventListener('click', () => {
    if (shop.removed || G.gold < shop.removePrice) return;
    handlers.onPickCard('Choose a card to burn', G.deck, (card) => rooms.shopRemoveCard(card));
  });
  shelf.appendChild(remove);
  panel.appendChild(shelf);
  panel.appendChild(el('div', 'panel-actions')).appendChild(
    continueButton(`${icon('map', 19, '#fff3c4', 2)} Leave the stall`, () => G.go('map')));
}

export function renderRest(app, handlers) {
  const r = G.reward;
  const panel = panelScreen(app, handlers, 'rest-screen');
  panel.appendChild(el('h2', 'panel-title', `${icon('campfire', 30, '#ffb347', 2)} REST BY THE COALS`));
  const done = r.healed > 0 || r.upgraded;
  panel.appendChild(el('p', 'panel-text', done
    ? (r.upgraded ? `You temper <b>${cardName(r.upgraded)}</b> in the coals${r.healed ? ` and mend ${r.healed} HP` : ''}.`
      : `You rest and recover <b>${r.healed} HP</b>. Now ${G.hp}/${G.maxHp}.`)
    : `A quiet landing, warm stone, no teeth. <b>Rest</b> to heal ${Math.round(G.maxHp * 0.3 * (hasRelic('saintCandle') ? 1.5 : 1))} HP, or <b>temper</b> a card to upgrade it.`));
  if (!done) {
    const row = el('div', 'choice-row');
    const healBtn = el('button', 'choice-card',
      `${icon('hp', 44, '#ff7a8c', 1.8)}<b>REST</b><span>Heal ${Math.round(G.maxHp * 0.3 * (hasRelic('saintCandle') ? 1.5 : 1))} HP<br>(now ${G.hp}/${G.maxHp})</span>`);
    healBtn.type = 'button';
    healBtn.addEventListener('click', () => rooms.restHeal());
    const upBtn = el('button', 'choice-card',
      `${icon('hammer', 44, '#ffd27a', 1.8)}<b>TEMPER</b><span>Upgrade one card<br>for the rest of the run</span>`);
    upBtn.type = 'button';
    upBtn.addEventListener('click', () =>
      handlers.onPickCard('Choose a card to upgrade', G.deck.filter((c) => !c.up), (card) => rooms.restUpgrade(card)));
    row.append(healBtn, upBtn);
    panel.appendChild(row);
  }
  panel.appendChild(el('div', 'panel-actions')).appendChild(
    continueButton(`${icon('map', 19, '#fff3c4', 2)} Climb on`, () => G.go('map')));
}

export function renderEvent(app, handlers) {
  const { event, result } = G.reward;
  const panel = panelScreen(app, handlers, 'event-screen');
  panel.appendChild(el('h2', 'panel-title', `${icon('question', 30, '#c9a7ff', 2)} ${event.title.toUpperCase()}`));
  panel.appendChild(el('p', 'panel-text event-text', event.text));
  if (result) {
    panel.appendChild(el('p', 'event-result', result));
    panel.appendChild(el('div', 'panel-actions')).appendChild(
      continueButton(`${icon('map', 19, '#fff3c4', 2)} Climb on`, () => G.go('map')));
  } else {
    const col = el('div', 'event-choices');
    for (const choice of event.choices) {
      const b = el('button', 'event-choice', `<b>${choice.label}</b><span>${choice.hint}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => rooms.chooseEvent(choice));
      col.appendChild(b);
    }
    panel.appendChild(col);
  }
}

export function renderTreasure(app, handlers) {
  const r = G.reward;
  const panel = panelScreen(app, handlers, 'treasure-screen');
  panel.appendChild(el('h2', 'panel-title', `${icon('chest', 30, '#ffd27a', 2)} TREASURE LANDING`));
  panel.appendChild(el('p', 'panel-text', 'A strongbox of fired clay cracks open under your pry-bar.'));
  const spoils = [`<span class="spoil">${icon('gold', 20, '#ffd27a')} +${r.gold} gold</span>`];
  if (r.relic) spoils.push(`<span class="spoil">${icon(RELICS[r.relic].icon, 20, '#ffe3a3')} Relic: <b>${RELICS[r.relic].name}</b> — ${RELICS[r.relic].desc}</span>`);
  panel.appendChild(el('div', 'spoils', spoils.join('')));
  if (r.relic) {
    const big = el('div', 'treasure-relic');
    big.appendChild(relicIcon(r.relic, 92));
    panel.appendChild(big);
  }
  panel.appendChild(el('div', 'panel-actions')).appendChild(
    continueButton(`${icon('map', 19, '#fff3c4', 2)} Climb on`, () => G.go('map')));
}

function statsGrid() {
  const s = G.stats;
  const items = [
    ['Floors climbed', Math.min(G.floor + 1, 14)],
    ['Rooms visited', s.rooms],
    ['Battles fought', s.battles],
    ['Elites faced', s.elites],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Gold earned', s.goldEarned],
    ['Deck size', G.deck.length],
    ['Relics held', G.relics.length],
    ['Seed', seedLabel().replace('SEED ', '')],
  ];
  return el('div', 'stats-grid', items.map(([k, v]) => `<div class="stat"><span>${k}</span><b>${v}</b></div>`).join(''));
}

export function renderEnd(app, handlers, won) {
  const screen = el('div', 'screen end-screen ' + (won ? 'won' : 'lost'));
  screen.appendChild(hudElement(handlers));
  const panel = el('div', 'panel end-panel');
  panel.innerHTML = won
    ? `<div class="end-art">${alchemistSvg(190)}</div>
       <h2 class="panel-title victory-title">${icon('crown', 32, '#ffd27a', 2)} THE SAINT FALLS</h2>
       <p class="panel-text">The halo cracks, the kiln exhales, and cool air rushes down the spire.
       You climb out into the dawn with a deck of your own making. <b>Run complete!</b></p>`
    : `<div class="end-art">${creatureSvg('revenant', 240, 180)}</div>
       <h2 class="panel-title defeat-title">ASHES TO ASHES</h2>
       <p class="panel-text">The kiln keeps what it catches. Your deck scatters like sparks —
       but every climb teaches the next. <b>The run ends on floor ${G.floor + 1}.</b></p>`;
  panel.appendChild(statsGrid());
  const actions = el('div', 'panel-actions');
  actions.appendChild(continueButton(`${icon('flame', 19, '#fff3c4', 2)} New run`, () => handlers.onNewRun()));
  const title = continueButton('Title screen', () => G.go('title'));
  title.classList.add('ghost-btn');
  actions.appendChild(title);
  panel.appendChild(actions);
  screen.appendChild(panel);
  app.appendChild(screen);
}

/** Help overlay: the rules on one card. */
export function renderHelp(root, onClose) {
  const overlay = el('div', 'overlay');
  overlay.innerHTML = `<div class="overlay-panel help-panel">
    <h2>${icon('flame', 26, '#ff9a3c', 2)} HOW TO PLAY EMBERFALL</h2>
    <div class="help-cols">
      <div>
        <h3>The climb</h3>
        <p>Pick a room on the branching map and climb 13 floors to the <b>Saint of the Kiln</b>.
        Battles draft new cards, elites and treasure grant <b>relics</b>, rests heal or upgrade,
        shops sell cards — and HP carries between rooms, so every hit matters.</p>
        <h3>Combat</h3>
        <p>You have <b>3 Energy</b> and draw <b>5 cards</b> each turn. Click a card to play it;
        targeted cards then click an enemy. Block absorbs damage and expires each turn.
        The bubble over each enemy is its <b>intent</b> — exactly what it will do next.</p>
      </div>
      <div>
        <h3>Statuses</h3>
        <p><b>Burn</b> deals damage at the start of the owner's turn, then decays.
        <b>Brittle</b> takes +50% attack damage. <b>Weak</b> deals −25%.
        <b>Strength</b> adds damage to every hit. Powers stay in play all fight.</p>
        <h3>Keys</h3>
        <p><b>1–9</b> play a card · <b>E / Space</b> end turn · <b>D</b> deck ·
        <b>H</b> help · <b>M</b> mute · <b>Esc</b> cancel / close.
        Click the draw, discard and exhaust piles to inspect them. Potions sit in the top bar.</p>
      </div>
    </div>
  </div>`;
  const close = continueButton('Back to the climb', onClose);
  overlay.querySelector('.overlay-panel').appendChild(close);
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) onClose(); });
  root.appendChild(overlay);
}

/** Deck/pile viewer overlay; with onPick it becomes a chooser (upgrade, removal). */
export function renderDeckView(root, view, onClose) {
  const overlay = el('div', 'overlay');
  const panel = el('div', 'overlay-panel deck-panel');
  panel.appendChild(el('h2', '', `${icon('deck', 24, '#9fe8ff', 2)} ${view.title} <span class="deck-count">(${view.cards.length} cards)</span>`));
  const grid = el('div', 'deck-grid');
  const sorted = view.cards.slice().sort((a, b) => cardName(a).localeCompare(cardName(b)));
  if (!sorted.length) grid.appendChild(el('p', 'panel-text', 'Empty.'));
  for (const card of sorted) {
    grid.appendChild(cardElement(card, {
      small: true,
      onClick: view.onPick ? () => { view.onPick(card); onClose(); } : null,
    }));
  }
  panel.appendChild(grid);
  panel.appendChild(continueButton('Close (Esc)', onClose));
  overlay.appendChild(panel);
  overlay.addEventListener('click', (ev) => { if (ev.target === overlay) onClose(); });
  root.appendChild(overlay);
}
