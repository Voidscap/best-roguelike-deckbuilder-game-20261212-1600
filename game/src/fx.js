// fx.js — juice: floating damage numbers, ember particles on a full-screen canvas,
// screen shake, and hit flashes. Pure presentation; the engine never waits on it except
// for the short beats combat.js deliberately paces.

const particles = [];
let canvas = null;
let ctx = null;
let raf = 0;
let ambient = true;

export function initFx() {
  canvas = document.getElementById('fx-canvas');
  ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const loop = () => {
    raf = requestAnimationFrame(loop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (ambient && Math.random() < 0.35) spawnEmber();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy; p.vy += p.grav; p.life -= 1;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const a = Math.min(1, p.life / 30);
      ctx.globalAlpha = a * p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  cancelAnimationFrame(raf);
  loop();
}

function spawnEmber() {
  particles.push({
    x: Math.random() * innerWidth, y: innerHeight + 6,
    vx: (Math.random() - 0.5) * 0.5, vy: -(0.5 + Math.random() * 1.1),
    grav: -0.004, r: 1 + Math.random() * 2.4,
    life: 220 + Math.random() * 220, alpha: 0.55,
    color: ['#ff9a3c', '#ffc46b', '#ff6b35', '#ffe3a3'][Math.floor(Math.random() * 4)],
  });
  if (particles.length > 420) particles.splice(0, particles.length - 420);
}

/** Burst of sparks at a viewport point (enemy hit, card play, coin gain). */
export function burst(x, y, color = '#ffb347', n = 22, speed = 4) {
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const sp = (0.3 + Math.random()) * speed;
    particles.push({
      x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 1,
      grav: 0.09, r: 1.4 + Math.random() * 2.8,
      life: 34 + Math.random() * 30, alpha: 0.95, color,
    });
  }
}

/** Centre of an element in viewport coordinates, for bursts and numbers. */
export function centreOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** A floating combat number ("-12", "+8 Block", "BURN 3") that rises and fades. */
export function floatText(x, y, text, cls = 'dmg') {
  const el = document.createElement('div');
  el.className = 'float-text ' + cls;
  el.textContent = text;
  el.style.left = (x + (Math.random() - 0.5) * 36) + 'px';
  el.style.top = y + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1150);
}

export function floatOver(el, text, cls) {
  if (!el) return;
  const c = centreOf(el);
  floatText(c.x, c.y - 30, text, cls);
}

export function shake(el, strength = 1) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth; // restart the animation
  el.style.setProperty('--shake', String(strength));
  el.classList.add('shake');
}

export function flash(el) {
  if (!el) return;
  el.classList.remove('hit-flash');
  void el.offsetWidth;
  el.classList.add('hit-flash');
}

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
