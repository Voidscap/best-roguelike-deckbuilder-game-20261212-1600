// art.js — every picture in the game is drawn here as inline SVG: card motifs, relic and
// room icons, the Cinder Alchemist, and each kiln creature. No image files, no fonts.

const ICON_PATHS = {
  flame: 'M12 2c1 4-3 5-3 8a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 1 1-14 0c0-5 6-7 7-12z',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z',
  spark: 'M13 2L4 14h6l-1 8 9-12h-6z',
  bellows: 'M4 20L14 6l4 4L8 20zM14 6l3-3 4 4-3 3M4 20l-1 1',
  blade: 'M5 19L17 5l2-2-1 5L8 19zM5 19l-2 2M7 15l2 2',
  shard: 'M12 2l4 9-4 11L8 11zM8 11h8',
  smoke: 'M7 20a4 4 0 1 1 1-8 5 5 0 0 1 9 2 3.5 3.5 0 1 1-1 6z',
  burst: 'M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3',
  dart: 'M4 20L16 8M16 8l4-4-1 6M16 8l-6 1M7 17l-3 3',
  clay: 'M6 21c-2-4 0-9 3-12 2-2 4-3 6-2 4 1 5 6 3 10-1 3-4 4-7 4z',
  drop: 'M12 3c3 5 6 8 6 12a6 6 0 1 1-12 0c0-4 3-7 6-12z',
  twig: 'M5 21C8 14 12 8 20 4M12 12l-4-1M15 8l-1-4M9 16l-4 0',
  hammer: 'M13 4l7 7-3 3-7-7zM11 9L3 17l2 2 8-8',
  boot: 'M7 3v11l-3 3v4h13v-4H11V3z',
  fang: 'M6 3c0 7 1 12 3 16 2-5 2-10 1-16zM14 3c0 7 1 12 3 16 2-5 2-10 1-16z',
  coal: 'M5 17l3-8 7-3 5 6-3 7H8zM9 9l4 5',
  lance: 'M4 20L15 9M15 9l5-6-2 7M9 15l-2 2M13 11l2 2',
  crack: 'M13 2l-3 7 4 3-5 10M10 9L5 7M14 12l5-1',
  heart: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  anvil: 'M3 8h13l5-2-2 5H13v4h4v3H7v-3h4v-4H5z',
  wildfire: 'M8 21c-3-3-2-8 1-11 0 3 1 4 2 5 1-4 0-8 3-12 1 4 4 6 4 10a6 6 0 0 1-10 8z',
  armor: 'M8 4h8l3 4-2 3v9H7v-9L5 8zM12 4v16',
  bomb: 'M9 10a7 7 0 1 0 6 6 7 7 0 0 0-6-6zM14 5l3-3M18 2v3M21 5h-3',
  phoenix: 'M12 21c-5-2-8-7-7-13 3 2 4 4 5 6 0-5 2-9 6-12-1 4 0 6 2 8 1-2 2-3 3-4 1 7-3 13-9 15z',
  roar: 'M4 10v4h4l6 5V5l-6 5zM17 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  brand: 'M12 3v10M7 8h10M8 21l4-8 4 8',
  rain: 'M7 15a5 5 0 1 1 2-9 6 6 0 0 1 11 3 4 4 0 0 1-2 6zM8 19l-1 2M13 19l-1 2M18 19l-1 2',
  coals: 'M4 18l4-6 5 2 3-5 4 6-2 4H6zM9 12l1-4M15 9l1-4',
  cyclone: 'M5 6h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M6 18h8',
  ward: 'M12 3l8 8-8 10L4 11zM12 8l4 3-4 5-4-5z',
  pyre: 'M6 21l6-9 6 9M4 21h16M12 3c2 3-2 4 0 7 2-3 4-2 4 1a4 4 0 1 1-8 0c0-3 3-5 4-8z',
  flask: 'M10 3h4M11 3v6l-5 9a2 2 0 0 0 2 3h8a2 2 0 0 0 2-3l-5-9V3M8 15h8',
  bell: 'M6 16v-5a6 6 0 0 1 12 0v5l2 3H4zM10 21a2 2 0 0 0 4 0',
  mirror: 'M12 3a6 8 0 1 0 0 16 6 8 0 0 0 0-16zM12 19v3M8 22h8',
  finalspark: 'M12 2l2 7 7 3-7 3-2 7-2-7-7-3 7-3z',
  dragon: 'M4 20c6 0 4-6 8-8l-2-4 6 2-1-5 5 4c-1 6-5 11-12 11zM15 8h.01',
  ring: 'M12 12a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 6l3-4 3 4-3 2z',
  charm: 'M12 3v4M8 12a4 5 0 1 0 8 0 4 5 0 0 0-8 0zM12 17v4',
  eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v8M9.5 10h4a1.8 1.8 0 0 1 0 3.6h-3a1.8 1.8 0 0 0 0 3.6h4',
  feather: 'M20 4c-8 0-14 6-15 15l-1 1M20 4c1 8-5 14-13 15M6 18C9 13 13 9 18 6',
  sack: 'M9 4h6l-1 4c3 2 4 5 3 9-1 3-3 4-5 4s-4-1-5-4c-1-4 0-7 3-9zM9 8h6',
  candle: 'M10 10h4v10h-4zM12 3c1.5 2-1.5 3 0 5 1.5-2 3-1 3 1a3 3 0 1 1-6 0c0-2 2-4 3-6z',
  tongs: 'M6 3l6 9-6 9M18 3l-6 9 6 9M9 7h6',
  swords: 'M5 4l11 11M19 4L8 15M4 4l3 1-1 3M20 4l-3 1 1 3M6 16l-2 4M18 16l2 4',
  skull: 'M7 18v-4a7 7 0 1 1 10 0v4H7zM9.5 12h.01M14.5 12h.01M10 21v-3M14 21v-3',
  campfire: 'M5 21l14-6M19 21L5 15M12 4c2 3-2 4 0 7 2-3 4-2 4 1a4 4 0 1 1-8 0c0-3 3-5 4-8z',
  question: 'M9 9a3 3 0 1 1 4 2.8c-.8.3-1 .8-1 2.2M12 18h.01',
  chest: 'M4 10h16v10H4zM4 10a8 5 0 0 1 16 0M10 14h4v3h-4z',
  crown: 'M4 18l-1-9 6 4 3-7 3 7 6-4-1 9zM4 21h16',
  sword: 'M5 19L16 8M16 8l4-4-1 5M16 8l-5 1M8 16l-3 3',
  up: 'M12 19V6M6 12l6-6 6 6',
  down: 'M12 5v13M6 12l6 6 6-6',
  buff: 'M12 3l7 9h-4v9h-6v-9H5z',
  debuff: 'M12 21l-7-9h4V3h6v9h4z',
  deck: 'M7 4h11v16H7zM4 7v13h3M10 8h5M10 12h5',
  potion: 'M10 3h4M11 3v5l-4 8a3 3 0 0 0 3 5h4a3 3 0 0 0 3-5l-4-8V3',
  gold: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM9 15l6-6M9 9h.01M15 15h.01',
  hp: 'M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z',
  energy: 'M13 2L4 14h6l-1 8 9-12h-6z',
  map: 'M4 5l5-2 6 2 5-2v16l-5 2-6-2-5 2zM9 3v16M15 5v16',
  sound: 'M4 10v4h4l6 5V5l-6 5zM17 9a4 4 0 0 1 0 6',
  mute: 'M4 10v4h4l6 5V5l-6 5zM17 9l5 6M22 9l-5 6',
  help: 'M9 9a3 3 0 1 1 4 2.8c-.8.3-1 .8-1 2.2M12 18h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v10H6zM12 15v3',
  check: 'M4 12l5 5L20 6',
  x: 'M5 5l14 14M19 5L5 19',
};

/** A stroke icon as inline SVG markup. */
export function icon(name, size = 20, color = 'currentColor', width = 1.9) {
  const d = ICON_PATHS[name] || ICON_PATHS.spark;
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" ` +
    `stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<path d="${d}"/></svg>`;
}

// Creature bodies: simple bold silhouettes with glowing eyes, tinted by the enemy's hue.
// Each returns inner SVG for a 200x200 viewBox; creatureSvg wraps it with a ground glow.
const CREATURES = {
  imp: (c, d) => `<path d="M70 60 Q45 20 30 34 Q52 44 62 66Z" fill="${d}"/><path d="M130 60 Q155 20 170 34 Q148 44 138 66Z" fill="${d}"/>
    <ellipse cx="100" cy="118" rx="46" ry="52" fill="${c}"/><circle cx="100" cy="66" r="34" fill="${c}"/>
    <circle cx="86" cy="64" r="6" fill="#ffe9a8"/><circle cx="114" cy="64" r="6" fill="#ffe9a8"/>
    <path d="M84 84 Q100 96 116 84 L110 96 L100 88 L90 96Z" fill="#fff4e0"/>
    <path d="M58 120 Q30 140 36 166 M142 120 Q170 140 164 166" stroke="${d}" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  wasp: (c, d) => `<ellipse cx="58" cy="66" rx="42" ry="17" fill="#cfe9ff" opacity=".55" transform="rotate(-28 58 66)"/>
    <ellipse cx="142" cy="66" rx="42" ry="17" fill="#cfe9ff" opacity=".55" transform="rotate(28 142 66)"/>
    <ellipse cx="100" cy="112" rx="34" ry="52" fill="${c}"/><path d="M70 96h60M68 122h64M76 148h48" stroke="${d}" stroke-width="9"/>
    <circle cx="100" cy="58" r="24" fill="${d}"/><circle cx="90" cy="56" r="6" fill="#ffe9a8"/><circle cx="110" cy="56" r="6" fill="#ffe9a8"/>
    <path d="M100 164 L92 192 L108 192Z" fill="#e8f4ff"/>`,
  hound: (c, d) => `<ellipse cx="100" cy="128" rx="58" ry="40" fill="${c}"/>
    <path d="M138 104 L176 84 L182 108 L150 126Z" fill="${c}"/><path d="M150 84 L142 56 L164 74Z" fill="${d}"/>
    <circle cx="162" cy="96" r="5" fill="#ffe9a8"/><path d="M172 108 l10 4 -9 6z" fill="#fff4e0"/>
    <path d="M46 116 Q18 104 22 76" stroke="${d}" stroke-width="11" fill="none" stroke-linecap="round"/>
    <path d="M66 162v26M128 162v26" stroke="${d}" stroke-width="14" stroke-linecap="round"/>
    <path d="M70 96 q10-16 22-4 q10-14 22-2" stroke="#ffb347" stroke-width="6" fill="none"/>`,
  revenant: (c, d) => `<path d="M100 26 Q146 40 142 104 L150 184 L126 164 L108 188 L92 164 L72 188 L58 162 L54 104 Q54 40 100 26Z" fill="${c}" opacity=".94"/>
    <ellipse cx="100" cy="72" rx="27" ry="32" fill="${d}"/><circle cx="89" cy="70" r="5.5" fill="#bfe3ff"/><circle cx="111" cy="70" r="5.5" fill="#bfe3ff"/>
    <path d="M88 94 q12 8 24 0" stroke="#bfe3ff" stroke-width="4" fill="none"/>
    <path d="M58 118 Q28 132 30 158 M142 118 Q172 132 170 158" stroke="${c}" stroke-width="14" fill="none" stroke-linecap="round"/>`,
  brute: (c, d) => `<ellipse cx="100" cy="122" rx="60" ry="56" fill="${c}"/><circle cx="100" cy="58" r="30" fill="${c}"/>
    <path d="M72 44 Q100 24 128 44 L122 30 Q100 16 78 30Z" fill="${d}"/>
    <circle cx="88" cy="58" r="6" fill="#ffe9a8"/><circle cx="112" cy="58" r="6" fill="#ffe9a8"/>
    <path d="M84 78h32l-6 10h-20z" fill="#fff4e0"/>
    <path d="M44 104 Q14 128 24 162 M156 104 Q186 128 176 162" stroke="${d}" stroke-width="20" fill="none" stroke-linecap="round"/>
    <ellipse cx="100" cy="132" rx="30" ry="34" fill="${d}" opacity=".65"/>`,
  moth: (c, d) => `<ellipse cx="52" cy="104" rx="46" ry="30" fill="${c}" transform="rotate(-24 52 104)"/>
    <ellipse cx="148" cy="104" rx="46" ry="30" fill="${c}" transform="rotate(24 148 104)"/>
    <circle cx="48" cy="100" r="11" fill="${d}"/><circle cx="152" cy="100" r="11" fill="${d}"/>
    <ellipse cx="100" cy="120" rx="20" ry="48" fill="${d}"/><circle cx="100" cy="66" r="19" fill="${d}"/>
    <circle cx="92" cy="64" r="5" fill="#ffe9a8"/><circle cx="108" cy="64" r="5" fill="#ffe9a8"/>
    <path d="M88 50 Q70 26 52 30 M112 50 Q130 26 148 30" stroke="${d}" stroke-width="5" fill="none"/>`,
  doll: (c, d) => `<path d="M100 84 L58 184 h84Z" fill="${c}"/><path d="M100 84 L74 184 h52Z" fill="${d}" opacity=".55"/>
    <circle cx="100" cy="56" r="30" fill="#f3e6da"/><path d="M72 44 Q100 16 128 44 Q114 30 100 34 Q86 30 72 44Z" fill="${d}"/>
    <circle cx="88" cy="56" r="5" fill="#2b2030"/><circle cx="112" cy="56" r="5" fill="#2b2030"/>
    <path d="M90 72 q10 6 20 0" stroke="#b04a5e" stroke-width="4" fill="none"/>
    <path d="M104 30 l-6 14 8 6 -8 12" stroke="#8a7a8c" stroke-width="3" fill="none"/>
    <path d="M70 108 Q40 124 38 150 M130 108 Q160 124 162 150" stroke="#f3e6da" stroke-width="11" fill="none" stroke-linecap="round"/>`,
  golem: (c, d) => `<rect x="46" y="76" width="108" height="96" rx="18" fill="${c}"/>
    <rect x="72" y="34" width="56" height="48" rx="12" fill="${d}"/>
    <circle cx="88" cy="56" r="6" fill="#ffb347"/><circle cx="112" cy="56" r="6" fill="#ffb347"/>
    <rect x="84" y="112" width="32" height="38" rx="8" fill="#ff8a3c"/>
    <path d="M92 118 q8 12 0 26 M108 118 q-8 12 0 26" stroke="#ffd27a" stroke-width="5" fill="none"/>
    <path d="M46 92 Q14 116 22 156 M154 92 Q186 116 178 156" stroke="${d}" stroke-width="24" fill="none" stroke-linecap="round"/>`,
  wraith: (c, d) => `<path d="M100 22 Q150 44 140 110 Q158 150 128 186 Q112 152 100 182 Q86 150 70 186 Q42 148 60 108 Q50 42 100 22Z" fill="${c}" opacity=".88"/>
    <ellipse cx="100" cy="74" rx="26" ry="34" fill="${d}"/><circle cx="89" cy="70" r="6" fill="#e6ccff"/><circle cx="111" cy="70" r="6" fill="#e6ccff"/>
    <ellipse cx="100" cy="98" rx="8" ry="13" fill="#1d1428"/>`,
  glazier: (c, d) => `<path d="M100 78 L54 188 h92Z" fill="${c}"/><circle cx="100" cy="54" r="29" fill="#e9f2f4"/>
    <path d="M70 46 Q100 8 132 44 L118 38 Q100 22 84 38Z" fill="${d}"/>
    <circle cx="88" cy="54" r="5" fill="#17303a"/><circle cx="112" cy="54" r="5" fill="#17303a"/>
    <path d="M62 112 L24 150 M138 112 L176 150" stroke="${d}" stroke-width="12" stroke-linecap="round"/>
    <path d="M24 150 l-8 18 M176 150 l8 18" stroke="#cfe9ff" stroke-width="6" stroke-linecap="round"/>
    <path d="M84 120 h32 M78 146 h44" stroke="#dff4ff" stroke-width="5" opacity=".7"/>`,
  warden: (c, d) => `<rect x="52" y="78" width="96" height="100" rx="14" fill="${c}"/>
    <path d="M66 78 V46 a34 34 0 0 1 68 0 v32Z" fill="${d}"/>
    <rect x="80" y="58" width="40" height="9" rx="4" fill="#0e241c"/>
    <circle cx="92" cy="62" r="4" fill="#ffe9a8"/><circle cx="108" cy="62" r="4" fill="#ffe9a8"/>
    <circle cx="100" cy="122" r="21" fill="none" stroke="#ffd27a" stroke-width="7"/>
    <path d="M100 108v28M88 122h24" stroke="#ffd27a" stroke-width="6"/>
    <path d="M52 96 Q20 122 28 160 M148 96 Q180 122 172 160" stroke="${d}" stroke-width="19" fill="none" stroke-linecap="round"/>`,
  saint: (c, d) => `<circle cx="100" cy="46" r="40" fill="none" stroke="#ffd27a" stroke-width="7"/>
    <circle cx="100" cy="46" r="30" fill="none" stroke="#ff9a3c" stroke-width="3" opacity=".7"/>
    <path d="M100 78 L48 192 h104Z" fill="${c}"/><path d="M100 78 L74 192 h52Z" fill="${d}" opacity=".6"/>
    <circle cx="100" cy="62" r="24" fill="#f6ead8"/>
    <circle cx="91" cy="60" r="4.5" fill="#3a2a1a"/><circle cx="109" cy="60" r="4.5" fill="#3a2a1a"/>
    <path d="M92 76 q8 5 16 0" stroke="#a85a2a" stroke-width="3.5" fill="none"/>
    <path d="M62 118 Q26 104 20 72 M138 118 Q174 104 180 72" stroke="${d}" stroke-width="14" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="66" r="10" fill="#ffb347"/><circle cx="180" cy="66" r="10" fill="#ffb347"/>
    <path d="M100 108 c6 8-6 10 0 18 6-8 12-4 12 3a12 12 0 1 1-24 0c0-8 8-13 12-21z" fill="#ffcf7a"/>`,
};

export function creatureSvg(art, hue, size = 190) {
  const c = `hsl(${hue} 52% 46%)`;
  const d = `hsl(${hue} 58% 30%)`;
  const body = (CREATURES[art] || CREATURES.imp)(c, d);
  return `<svg class="creature" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="62" ry="10" fill="rgba(0,0,0,.45)"/>
    <ellipse cx="100" cy="112" rx="84" ry="84" fill="hsl(${hue} 70% 55% / .14)"/>
    ${body}</svg>`;
}

/** The player: a hooded cinder alchemist holding a glowing flask. */
export function alchemistSvg(size = 190) {
  return `<svg class="creature" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
    <ellipse cx="100" cy="188" rx="58" ry="10" fill="rgba(0,0,0,.45)"/>
    <ellipse cx="100" cy="112" rx="82" ry="82" fill="rgba(255,154,60,.13)"/>
    <path d="M100 66 L56 190 h88Z" fill="#4a2c4e"/>
    <path d="M100 66 L78 190 h44Z" fill="#5d3860"/>
    <path d="M64 150 h72" stroke="#ffb347" stroke-width="6"/>
    <circle cx="100" cy="52" r="27" fill="#f0c8a8"/>
    <path d="M70 52 Q72 14 100 12 Q130 14 132 54 L118 40 Q100 30 82 40Z" fill="#38203e"/>
    <circle cx="90" cy="52" r="4.5" fill="#2b1a20"/><circle cx="110" cy="52" r="4.5" fill="#2b1a20"/>
    <path d="M92 66 q8 5 16 0" stroke="#9c5a44" stroke-width="3.5" fill="none"/>
    <path d="M72 104 Q44 118 40 142" stroke="#4a2c4e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M128 104 Q154 96 158 74" stroke="#4a2c4e" stroke-width="15" fill="none" stroke-linecap="round"/>
    <path d="M152 44 h12 M155 44 v10 l-8 14 a7 7 0 0 0 6 10 h6 a7 7 0 0 0 6-10 l-8-14 V44" fill="none" stroke="#cfe9ff" stroke-width="4"/>
    <path d="M148 66 h20 l4 8 a6 6 0 0 1-6 7 h-16 a6 6 0 0 1-6-7z" fill="#ff8a3c"/>
    <circle cx="158" cy="70" r="3" fill="#ffe3a3"/><circle cx="166" cy="76" r="2.4" fill="#ffe3a3"/>
  </svg>`;
}
