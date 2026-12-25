import { Bits, Draw, G, GameDef, P, Pt, between, canvas, clamp, dirOf, pick, pointer, range, rnd, tone } from "./shared.ts";

interface Ball { x: number; y: number; vx: number; vy: number }

// Pushes a ball out of a segment (or a point when both ends match) and reflects it. Returns the impact speed.
const bump = (b: Ball, [x1, y1, x2, y2]: number[], r: number, e: number) => {
  const dx = x2 - x1, dy = y2 - y1, k = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const nx = b.x - x1 - dx * k, ny = b.y - y1 - dy * k, l = Math.hypot(nx, ny);
  if (l >= r || !l) return 0;
  const ux = nx / l, uy = ny / l, v = b.vx * ux + b.vy * uy;
  b.x += ux * (r - l); b.y += uy * (r - l);
  if (v >= 0) return 0;
  b.vx -= (1 + e) * v * ux; b.vy -= (1 + e) * v * uy;
  return -v;
};
const spread = () => Math.random() + Math.random() - 1;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const box = (x: number, y: number, w: number, h: number) => [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
const ell = (d: Draw, x: number, y: number, rx: number, ry: number, c: string, a = 0, b = Math.PI * 2) => { d.c.fillStyle = c; d.c.beginPath(); d.c.ellipse(x, y, rx, ry, 0, a, b); d.c.fill(); };

// Slingshot aim shared by golf, pool and basketball: drag back anywhere, or arrows and space.
const sling = (g: G, d: Draw, max: number, s: { a: number; p: number }, ready: () => boolean, fire: () => void) => {
  let from: Pt | null = null, old = { ...s }, ramp = 0;
  const cancel = () => { from = null; Object.assign(s, old); };
  pointer(g, d, {
    down: (p) => { if (ready()) { from = p; old = { ...s }; } },
    move: (p, on) => {
      if (!on || !from || !ready()) return;
      const dx = from.x - p.x, dy = from.y - p.y, l = Math.hypot(dx, dy);
      if (l > 8) { s.a = Math.atan2(dy, dx); s.p = clamp(l / max, 0, 1); } else Object.assign(s, old);
    },
    up: (p) => { if (!from) return; if (!ready() || Math.hypot(from.x - p.x, from.y - p.y) < 14) return cancel(); from = null; fire(); },
  });
  g.onKey((k, e) => { if (k === "space" && !e?.repeat && !from && ready()) fire(); });
  return (dt: number) => {
    const h = (...k: string[]) => +k.some((q) => g.held.has(q)), turn = h("right", "d") - h("left", "a");
    ramp = turn ? ramp + dt : 0;
    if (!ready() || from) return;
    s.a += turn * Math.min(1.7, 0.18 + ramp * 1.3) * dt; s.p = clamp(s.p + (h("up", "w") - h("down", "s")) * 0.55 * dt, 0.06, 1);
  };
};
const meter = (d: Draw, x: number, y: number, w: number, p: number) => { d.rect(x, y, w, 12, "#5b6a63", 6); d.rect(x + 2, y + 2, Math.max(8, (w - 4) * p), 8, p > 0.85 ? P.tomato : P.gold, 4); };

// ---------- Fruit slice ----------
const FRUIT = [
  { r: 38, skin: "#2f8a55", flesh: P.tomato, rim: "#e9f0c8", burst: P.tomato },
  { r: 28, skin: "#f07f2e", flesh: "#f9b04f", rim: P.cream, burst: "#f07f2e" },
  { r: 28, skin: "#cf3f2c", flesh: P.cream, rim: P.cream, burst: "#f3e3b5" },
  { r: 25, skin: "#7b5430", flesh: "#a9c447", rim: "#c9da7d", burst: "#a9c447" },
  { r: 24, skin: P.plum, flesh: P.gold, rim: "#f6cf77", burst: P.plum },
  { r: 27, skin: "#f3c22f", flesh: "#fbe58f", rim: P.cream, burst: "#f3d75c" },
];
const drawFruit = (d: Draw, k: number) => {
  const f = FRUIT[k], r = f.r;
  if (k === 5) { ell(d, -r + 1, 0, 8, 6, f.skin); ell(d, r - 1, 0, 8, 6, f.skin); }
  d.circle(0, 0, r, f.skin);
  if (k === 0) for (const o of [-0.62, -0.2, 0.22, 0.64]) d.poly([o * r - 3, -Math.sqrt(1 - o * o) * r * 0.94, o * r + 5, -r * 0.3, o * r - 4, r * 0.25, o * r + 3, Math.sqrt(1 - o * o) * r * 0.94, o * r - 7, r * 0.2, o * r - 1, -r * 0.3], "#1f5f4a");
  if (k === 1) { for (const [x, y] of [[-9, 8], [4, 14], [12, 3], [-3, -4], [-15, -3]]) d.circle(x, y, 1.4, "#cf6419"); d.circle(0, -r + 5, 3.5, P.leaf); }
  if (k === 2) { d.line(0, -r + 6, 4, -r - 8, "#5b3a29", 4); d.poly([5, -r - 3, 14, -r - 11, 21, -r - 4, 12, -r + 1], P.leaf); }
  if (k === 3) for (const a of range(9)) d.line(Math.cos(a * 0.7) * r * 0.55, Math.sin(a * 0.7) * r * 0.55, Math.cos(a * 0.7) * r * 0.72, Math.sin(a * 0.7) * r * 0.72, "#99714a", 2);
  if (k === 4) d.ring(-r * 0.5, 0, r * 0.95, "#5e2c52", 2.5, -0.95, 0.95);
  ell(d, -r * 0.38, -r * 0.42, r * 0.2, r * 0.13, "rgba(255,255,255,.55)");
};
const drawHalf = (d: Draw, k: number) => {
  const f = FRUIT[k], r = f.r, half = (q: number, c: string) => { d.c.fillStyle = c; d.c.beginPath(); d.c.arc(0, 0, q, 0, Math.PI); d.c.fill(); };
  half(r, f.skin); half(r - 4, f.rim); half(r - (k ? 6 : 9), f.flesh);
  if (k === 0) for (const [x, y] of [[-16, 6], [-6, 10], [5, 6], [15, 9], [0, 19]]) ell(d, x, y, 2, 3, P.ink);
  if (k === 1 || k === 5) for (const a of range(5)) d.line(0, 1, Math.cos(0.3 + a * 0.63) * (r - 8), Math.sin(0.3 + a * 0.63) * (r - 8), f.rim, 2);
  if (k === 2) { ell(d, -5, 6, 2.2, 3.6, "#6f4926"); ell(d, 5, 6, 2.2, 3.6, "#6f4926"); }
  if (k === 3) { half(7, P.cream); for (const a of range(6)) d.circle(Math.cos(0.26 + a * 0.52) * 11, Math.sin(0.26 + a * 0.52) * 11, 1.5, P.ink); }
  if (k === 4) half(8, "#8b5e34");
};
const fruitSlice: GameDef = {
  modes: ["Classic", "60 seconds"], best: "high", live: true,
  run(g) {
    const W = 600, H = 460, d = canvas(g, W, H, "Fruit slice"), bits = new Bits(), timed = g.mode === "60 seconds", GR = 640;
    type F = Ball & { k: number; a: number; w: number; cut?: boolean; free?: boolean };
    let fs: F[] = [], halves: F[] = [], pops: { x: number; y: number; s: string; t: number }[] = [], stains: { x: number; y: number; c: string; t: number; r: number }[] = [], trail: { x: number; y: number; t: number }[] = [];
    let queue: { t: number; bomb: boolean }[] = [], next = 1.1, clock = 0, left = 60, miss = 0, chain = 0, chainT = 0, last: Pt | null = null, boom = 0, end = "", wave = 0;
    const toss = (bomb: boolean) => { const x = between(80, W - 80), peak = between(70, 190); fs.push({ x, y: H + 40, vx: (W / 2 - x) * between(0.1, 0.42) + between(-25, 25), vy: -Math.sqrt(2 * GR * (H + 40 - peak)), k: bomb ? -1 : rnd(6), a: between(0, 6), w: between(-3, 3) }); };
    const settle = () => { if (chain > 2) { g.add(chain * 5); pops.push({ x: clamp(last?.x ?? W / 2, 110, W - 110), y: clamp((last?.y ?? H / 2) - 40, 60, H - 40), s: `${chain} fruit combo +${chain * 5}`, t: 1.2 }); g.sfx("good"); } chain = 0; };
    const cut = (f: F, a: number) => {
      f.cut = true;
      if (f.k < 0) {
        bits.burst(f.x, f.y, P.ink, 26, 320); bits.burst(f.x, f.y, P.tomato, 26, 260); bits.burst(f.x, f.y, P.gold, 14, 200); g.sfx("bad"); boom = 0.45; chain = 0;
        if (timed) { g.score(Math.max(0, g.points - 30)); pops.push({ x: f.x, y: f.y, s: "Bomb -30", t: 1 }); } else end = "You cut a bomb";
        return;
      }
      const c = FRUIT[f.k], nx = Math.cos(a + Math.PI / 2), ny = Math.sin(a + Math.PI / 2);
      for (const s of [1, -1]) halves.push({ ...f, a: s > 0 ? a : a + Math.PI, vx: f.vx + nx * s * 95, vy: Math.min(f.vy, 40) * 0.6 + ny * s * 95 - 50, w: s * between(0.8, 2.4) });
      bits.burst(f.x, f.y, c.burst, 14, 230); if (stains.length > 20) stains.shift(); stains.push({ x: f.x, y: f.y, c: c.burst, t: 1, r: c.r });
      g.add(10); chain++; chainT = 0.3; tone(480 + chain * 70, 0, 0.07); tone(170, 0, 0.05, "square", 0.04);
    };
    fs = [{ x: 170, y: 210, vx: 26, vy: -230, k: 0, a: 0.3, w: 0.8 }, { x: 318, y: 150, vx: -8, vy: -150, k: 1, a: 0, w: -1 }, { x: 445, y: 250, vx: -30, vy: -290, k: 2, a: 0.3, w: 1.4 }, { x: 90, y: 360, vx: 60, vy: -430, k: 5, a: 0.4, w: 1 }, { x: 300, y: 330, vx: 14, vy: -380, k: 4, a: 0.2, w: -1 }, { x: 520, y: 390, vx: -50, vy: -300, k: -1, a: 0.2, w: 0.7 }].map((f) => ({ ...f, free: true })); // the opening toss never counts as a miss
    g.loop((dt) => {
      if (!end) { clock += dt; if (timed) left -= dt; next -= dt; }
      if (next <= 0 && !end) { wave++; const n = Math.min(6, (timed ? 2 : 1) + rnd(3) + Math.floor(clock / 14)), b = wave > 2 && Math.random() < Math.min(0.65, 0.22 + clock / 160); queue.push(...range(n).map((i) => ({ t: i * between(0.05, 0.28), bomb: false }))); if (b) queue.push({ t: between(0, 0.5), bomb: true }); next = Math.max(1.05, 2.3 - clock / 70); }
      queue = queue.filter((q) => { q.t -= dt; if (q.t <= 0) toss(q.bomb); return q.t > 0; });
      for (const f of [...fs, ...halves]) { f.vy += GR * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; if (f.x < 30) f.vx = Math.abs(f.vx); if (f.x > W - 30) f.vx = -Math.abs(f.vx); }
      for (const f of fs) if (!f.cut && f.y > H + 60 && f.vy > 0) { f.cut = true; if (f.k >= 0 && !f.free && !timed && !end) { miss++; g.sfx("bad"); pops.push({ x: clamp(f.x, 50, W - 50), y: H - 30, s: "Missed", t: 0.9 }); if (miss > 2) { end = "Three fruit got away"; boom = 0.35; } } }
      fs = fs.filter((f) => !f.cut); halves = halves.filter((f) => f.y < H + 60);
      if (chain && (chainT -= dt) < 0) settle();
      if (timed && left <= 0 && !end) { settle(); end = "Time is up"; boom = 0.3; }
      d.clear("#dcb880"); range(5).forEach((i) => { d.rect(0, i * 92, W, 90, i % 2 ? "#d9b47a" : "#e0bd87"); d.rect(0, i * 92 + 89, W, 3, "#c09a62"); d.line(40 + i * 95, i * 92 + 24, 190 + i * 95, i * 92 + 24, "#cfa86e", 2); d.line(((i * 210) % 420) + 60, i * 92 + 62, ((i * 210) % 420) + 150, i * 92 + 62, "#cfa86e", 2); });
      stains.forEach((s) => { s.t -= dt * 0.28; d.c.globalAlpha = Math.max(0, s.t) * 0.4; d.circle(s.x, s.y, s.r * 0.8, s.c); for (const i of range(5)) d.circle(s.x + Math.cos(i * 1.3 + s.r) * s.r * 1.15, s.y + Math.sin(i * 1.3 + s.r) * s.r * 1.15, 4 + ((i * 7) % 5), s.c); d.c.globalAlpha = 1; }); stains = stains.filter((s) => s.t > 0);
      halves.forEach((f) => d.at(f.x, f.y, f.a, () => drawHalf(d, f.k)));
      fs.forEach((f) => d.at(f.x, f.y, f.a, () => {
        if (f.k >= 0) return drawFruit(d, f.k);
        d.rect(-7, -32, 14, 10, "#4b5a56", 2); d.ring(12, -34, 12, P.cream, 3.5, Math.PI, Math.PI * 1.7); const s = 5 + ((clock * 14) % 2) * 2; d.poly([16 - s, -46, 14, -44, 16, -46 - s, 18, -44, 16 + s, -46, 18, -48 + s, 16, -46 + s], P.tomato);
        d.circle(0, 0, 26, P.ink); d.line(-9, -9, 9, 9, P.tomato, 6); d.line(9, -9, -9, 9, P.tomato, 6);
      }));
      bits.draw(d, dt); trail.forEach((p) => (p.t -= dt * 5)); trail = trail.filter((p) => p.t > 0);
      for (const c of ["#4b5a56", P.white]) for (let i = 1; i < trail.length; i++) d.line(trail[i - 1].x, trail[i - 1].y, trail[i].x, trail[i].y, c, trail[i].t * 7 + (c === P.white ? 0 : 4));
      pops.forEach((p) => { p.t -= dt; p.y -= 26 * dt; d.text(p.s, p.x, p.y, 22, P.ink); }); pops = pops.filter((p) => p.t > 0);
      if (timed) { d.rect(W / 2 - 34, 10, 68, 34, P.cream, 6); d.text(Math.max(0, Math.ceil(left)), W / 2, 28, 24, left < 10 ? P.tomato : P.ink); }
      else range(3).forEach((i) => { const x = W - 34 - i * 34, c = i < miss ? P.tomato : "rgba(23,33,31,.22)"; d.line(x - 9, 17, x + 9, 35, c, 6); d.line(x + 9, 17, x - 9, 35, c, 6); });
      if (boom > 0) { boom -= dt; if (boom <= 0 && end) g.over({ won: timed && end === "Time is up", title: end, detail: `${g.points} points` }); }
    });
    pointer(g, d, {
      down: (p) => { last = p; trail = [{ ...p, t: 1 }]; },
      move: (p, on) => {
        if (!on || !last || end) return; const l = Math.hypot(p.x - last.x, p.y - last.y); if (l < 4) return;
        const a = Math.atan2(p.y - last.y, p.x - last.x), seg = [last.x, last.y, p.x, p.y];
        for (const f of fs) if (!f.cut && !end) { const k = clamp(((f.x - seg[0]) * (seg[2] - seg[0]) + (f.y - seg[1]) * (seg[3] - seg[1])) / (l * l), 0, 1); if (Math.hypot(f.x - lerp(seg[0], seg[2], k), f.y - lerp(seg[1], seg[3], k)) < (f.k < 0 ? 24 : FRUIT[f.k].r + 3)) cut(f, a); }
        last = p; trail.push({ ...p, t: 1 }); if (trail.length > 24) trail.shift();
      },
      up: () => { last = null; },
    });
    g.score(0); g.msg(timed ? "Mouse or finger only. Drag through fruit. Bombs cost 30 points." : "Mouse or finger only. Drag through fruit. Avoid bombs, do not miss three.");
  },
};

// ---------- Whack a mole ----------
const whack: GameDef = {
  best: "high", live: true,
  run(g) {
    const W = 560, H = 500, d = canvas(g, W, H, "Whack a mole"), bits = new Bits(), X = (i: number) => 105 + (i % 3) * 175, Y = (i: number) => 190 + ((i / 3) | 0) * 125;
    type M = { i: number; k: "mole" | "gold" | "hog"; t: number; life: number; hit: number };
    let ms: M[] = [{ i: 1, k: "mole", t: 0.3, life: 1.6, hit: 0 }, { i: 3, k: "hog", t: 0.25, life: 1.7, hit: 0 }, { i: 8, k: "gold", t: 0.3, life: 1.2, hit: 0 }], left = 45, next = 0.7, streak = 0, hits = 0, ham = { x: 440, y: 120, t: 0 }, prev = -1;
    let pops: { x: number; y: number; s: string; t: number; c: string }[] = [];
    const up = (m: M) => (m.hit ? Math.max(0, 1 - Math.max(0, m.hit - 0.18) * 5) : clamp(Math.min(m.t / 0.13, (m.life - m.t) / 0.16), 0, 1));
    const strike = (i: number) => {
      if (left <= 0) return; ham = { x: X(i) + 8, y: Y(i) - 40, t: 1 };
      const m = ms.find((q) => q.i === i && !q.hit && up(q) > 0.25);
      if (!m) { streak = 0; tone(120, 0, 0.05, "square", 0.05); return; }
      m.hit = 0.01;
      if (m.k === "hog") { streak = 0; g.score(Math.max(0, g.points - 20)); g.sfx("bad"); pops.push({ x: X(i), y: Y(i) - 80, s: "Ouch -20", t: 1, c: "#a3321d" }); return; }
      streak++; hits++; const n = (m.k === "gold" ? 50 : 10) + Math.min(10, Math.floor(streak / 5) * 2); g.add(n); g.sfx(m.k === "gold" ? "good" : "hit"); bits.burst(X(i), Y(i) - 45, m.k === "gold" ? P.gold : "#c9a06c", 12); pops.push({ x: X(i), y: Y(i) - 80, s: `+${n}`, t: 0.8, c: P.ink });
    };
    const face = (m: M) => {
      const hog = m.k === "hog", body = m.k === "gold" ? P.gold : hog ? "#d6b48a" : "#8b5e34", dark = m.k === "gold" ? "#c98f1c" : hog ? "#6b4a35" : "#6b4527", sq = m.hit ? 0.75 : 1;
      d.c.scale(1 / sq, sq);
      if (hog) { const pts: number[] = []; for (const i of range(23)) { const a = Math.PI + (i / 22) * Math.PI, r = i % 2 ? 50 : 37; pts.push(Math.cos(a) * r * 0.95, -38 + Math.sin(a) * r); } d.poly([...pts, 40, 40, -40, 40], dark); }
      d.rect(-32, -66, 64, 120, body, 32);
      if (!hog) { d.circle(-25, -60, 8, dark); d.circle(25, -60, 8, dark); }
      ell(d, 0, -30, 21, 15, m.k === "gold" ? "#fbe3a0" : hog ? "#efd8b4" : "#c9a06c");
      if (m.hit) for (const s of [-1, 1]) { d.line(s * 13 - 4, -52, s * 13 + 4, -44, P.ink, 3); d.line(s * 13 + 4, -52, s * 13 - 4, -44, P.ink, 3); }
      else for (const s of [-1, 1]) { d.circle(s * 13, -48, 4.6, P.ink); d.circle(s * 13 + 1.5, -49.5, 1.5, P.white); }
      ell(d, 0, -37, 7, 5, hog ? P.ink : "#f08fa0");
      if (hog) d.line(-6, -24, 6, -24, P.ink, 2.5); else { d.rect(-5, -28, 10, 8, P.white, 2); d.line(0, -28, 0, -21, P.stone, 1); }
      for (const s of [-1, 1]) if (!hog) ell(d, s * 27, -8, 9, 7, dark);
    };
    g.loop((dt) => {
      left -= dt; next -= dt; const pace = clamp(1 - left / 45, 0, 1);
      if (next <= 0 && left > 0.6) { const free = range(9).filter((i) => i !== prev && !ms.some((m) => m.i === i)); if (free.length && ms.length < 5) { const r = Math.random(), k = r < 0.09 ? "gold" : r < 0.27 ? "hog" : "mole"; prev = pick(free); ms.push({ i: prev, k, t: 0, life: (k === "gold" ? 0.85 : 1.35) - pace * (k === "gold" ? 0.2 : 0.55), hit: 0 }); } next = lerp(0.74, 0.34, pace) * between(0.7, 1.25); }
      ms.forEach((m) => { if (m.hit) m.hit += dt; else { m.t += dt; if (m.t >= m.life && m.k !== "hog") streak = 0; } }); ms = ms.filter((m) => (m.hit ? m.hit < 0.4 : m.t < m.life));
      d.clear("#a4cf7f"); d.rect(0, 0, W, 104, "#c9e8ee"); for (const [x, y] of [[90, 42], [400, 34]]) for (const o of [-20, 0, 22]) d.circle(x + o, y + Math.abs(o) / 4, 16, P.white); range(15).forEach((i) => { d.poly([i * 40 + 3, 118, i * 40 + 3, 76, i * 40 + 20, 62, i * 40 + 37, 76, i * 40 + 37, 118], i % 2 ? P.cream : "#f3e7cc"); }); d.rect(0, 88, W, 8, "#e0cfa8"); d.rect(0, 114, W, 10, "#8abb63");
      range(28).forEach((i) => { const x = (i * i * 53 + i * 97 + 20) % W, y = 140 + ((i * i * 29 + i * 61) % 350); d.line(x, y, x - 4, y - 8, "#8abb63", 3); d.line(x, y, x + 4, y - 8, "#8abb63", 3); });
      for (const i of range(9)) {
        const x = X(i), y = Y(i); ell(d, x, y + 4, 70, 27, "#9a6b42"); ell(d, x, y, 58, 20, "#3d2a1e");
        const m = ms.find((q) => q.i === i);
        if (m) { d.c.save(); d.c.beginPath(); d.c.rect(x - 90, y - 150, 180, 150); d.c.ellipse(x, y, 57, 19, 0, 0, Math.PI); d.c.clip(); d.at(x, y + 12 + (1 - up(m)) * 112, 0, () => face(m)); d.c.restore(); }
        d.c.strokeStyle = "#b98550"; d.c.lineWidth = 9; d.c.lineCap = "round"; d.c.beginPath(); d.c.ellipse(x, y + 3, 62, 22, 0, 0.12, Math.PI - 0.12); d.c.stroke();
        d.rect(x + 48, y + 6, 28, 26, P.cream, 4); d.text(i + 1, x + 62, y + 20, 19, P.ink);
      }
      bits.draw(d, dt); ham.t = Math.max(0, ham.t - dt * 6);
      if (ham.t > 0 || !dt) d.at(ham.x + 52, ham.y + 26, dt ? -0.9 * (1 - ham.t) + 0.1 : 0.35, () => { d.line(0, 0, -42, -20, "#8b5e34", 9); d.at(-50, -24, 0.44, () => { d.rect(-17, -27, 34, 54, P.tomato, 6); d.rect(-17, -17, 34, 6, "#b53d25"); d.rect(-17, 11, 34, 6, "#b53d25"); }); });
      pops.forEach((p) => { p.t -= dt; p.y -= 34 * dt; d.text(p.s, p.x, p.y, 24, p.c); }); pops = pops.filter((p) => p.t > 0);
      d.rect(14, 12, 74, 36, P.ink, 6); d.text(Math.max(0, Math.ceil(left)), 51, 31, 24, left < 10 ? P.gold : P.cream); if (streak > 2) { d.rect(W - 152, 12, 138, 36, P.ink, 6); d.text(`${streak} in a row`, W - 83, 31, 21, P.gold); }
      if (left <= 0) g.over({ won: hits > 0, title: "Time is up", detail: `${hits} moles hit` });
    });
    pointer(g, d, { down: (p) => { const i = range(9).find((q) => Math.abs(p.x - X(q)) < 76 && p.y > Y(q) - 92 && p.y < Y(q) + 33); if (i !== undefined) strike(i); } });
    g.onKey((k, e) => { if (/^[1-9]$/.test(k) && !e?.repeat) strike(+k - 1); }); g.score(0); g.msg("Tap the moles or press 1 to 9. Gold is worth 50. Leave the hedgehogs alone.");
  },
};

// ---------- Piano tiles ----------
const SONGS: Record<string, string> = {
  "Ode to Joy": "EEFGGFEDCCDEEDDEEFGGFEDCCDEDCCDDECDEFECDEFEDCDgEEFGGFEDCCDEDCC",
  "Twinkle Twinkle": "CCGGAAGFFEEDDCGGFFEEDGGFFEEDCCGGAAGFFEEDDC",
  "Jingle Bells": "EEEEEEEGCDEFFFFFEEEEDDEDGEEEEEEEGCDEFFFFFEEEGGFDC",
};
const HZ: Record<string, number> = { g: 392, C: 523.25, D: 587.33, E: 659.25, F: 698.46, G: 783.99, A: 880 };
const pianoTiles: GameDef = {
  modes: Object.keys(SONGS), best: "high", unit: "tiles", live: true,
  run(g) {
    const W = 400, H = 560, rh = 140, cw = 100, d = canvas(g, W, H, "Piano tiles"), bits = new Bits(), song = SONGS[g.mode] ?? SONGS["Ode to Joy"], KEYS = "dfjk", DARK = ["#1f2c2a", "#24443c", "#3f2a3d", "#4a2c22"];
    // tiles[0] is row number `base`; pos is how many rows have scrolled past the bottom edge.
    let tiles: { c: number; hit: number }[] = [], base = 0, done = 0, pos = -1, bad: { c: number; y: number } | null = null, end = 0; const flash = [0, 0, 0, 0];
    const grow = () => { while (tiles.length < 9) { const l = tiles[tiles.length - 1]?.c ?? 0; tiles.push({ c: tiles.length || base ? (Math.random() < 0.16 ? l : pick(range(4).filter((c) => c !== l))) : 1, hit: 0 }); } };
    const top = (i: number) => H - (base + i - pos + 1) * rh;
    const tap = (c: number, y?: number) => {
      if (end) return; const i = done - base, q = tiles[i], ty = top(i); if (!q || ty + rh < 0) return; flash[c] = 1;
      if (q.c !== c) { bad = { c, y: y ?? ty + rh / 2 }; end = 0.35; g.sfx("bad"); return; }
      q.hit = 0.01; const n = song[done % song.length]; tone(HZ[n], 0, 0.42, "triangle", 0.12); tone(HZ[n] * 2, 0, 0.18, "sine", 0.03); if (done % 4 === 0) tone(HZ[n] / 4, 0, 0.5, "sine", 0.1);
      done++; g.add(1); bits.burst(c * cw + 50, ty + rh / 2, P.gold, 6, 120); if (done % song.length === 0) g.msg("Song complete. Once more, faster.");
    };
    grow(); g.loop((dt) => {
      if (!end) { pos += Math.min(8.2, 2.3 + done * 0.017) * dt; if (top(done - base) > H - 6) { end = 0.5; pos -= 0.55; bad = { c: tiles[done - base].c, y: top(done - base) + rh / 2 }; g.sfx("bad"); } }
      while (base < pos - 1 && base < done) { tiles.shift(); base++; } grow();
      d.clear("#fbf3e1"); range(4).forEach((c) => { if (flash[c] > 0) { flash[c] -= dt * 5; d.rect(c * cw, 0, cw, H, "#f3e3bd"); } }); range(6).forEach((i) => { const y = H - ((((i - pos) % 6) + 6) % 6) * rh + rh; d.line(0, y, W, y, "#e6d9bd", 1.5); }); range(3).forEach((i) => d.line((i + 1) * cw, 0, (i + 1) * cw, H, "#d8c9a8", 2));
      tiles.forEach((q, i) => {
        const x = q.c * cw + 3, y = top(i) + 3; if (y > H || y < -rh) return;
        if (q.hit) { q.hit += dt; const k = Math.min(1, q.hit * 7), s = 6 * k; d.rect(x + s, y + s, cw - 6 - 2 * s, rh - 6 - 2 * s, "#d8cba9", 7); d.circle(x + 47, y + rh / 2, 9 * k, P.gold); return; }
        d.rect(x, y, cw - 6, rh - 6, DARK[q.c], 7); d.rect(x + 8, y + rh - 22, cw - 22, 6, "rgba(255,255,255,.16)", 3);
        if (base + i === 0) d.text("Start", x + 47, y + rh / 2, 22, P.cream);
      });
      if (bad) { d.rect(bad.c * cw + 3, bad.y - rh / 2 + 3, cw - 6, rh - 6, P.tomato, 7); d.text(tiles[done - base].c === bad.c ? "Missed" : "Wrong", bad.c * cw + 50, bad.y - 10, 20, P.white); }
      [...KEYS].forEach((k, c) => { d.rect(c * cw + 36, H - 36, 28, 26, "rgba(251,243,225,.92)", 5); d.box(c * cw + 36, H - 36, 28, 26, "#c9b98f", 2, 5); d.text(k.toUpperCase(), c * cw + 50, H - 22, 16, P.ink); });
      bits.draw(d, dt); d.rect(W / 2 - 46, 14, 92, 48, P.cream, 8); d.box(W / 2 - 46, 14, 92, 48, "#c9b98f", 2, 8); d.text(done, W / 2, 40, 34, P.tomato);
      if (end) { end -= dt; if (end <= 0) g.over({ won: done >= song.length, title: done >= song.length ? "Song finished" : tiles[done - base].c === bad?.c ? "Tile missed" : "Wrong note", detail: `${done} tiles` }); }
    });
    // Every finger counts, so this listens to pointerdown directly instead of the single pointer helper.
    d.el.style.touchAction = "none"; g.on(d.el, "pointerdown", (e: PointerEvent) => { const p = d.pos(e); if (!g.ended) tap(clamp(Math.floor(p.x / cw), 0, 3), p.y); });
    g.onKey((k, e) => { if (!e?.repeat && k.length === 1 && KEYS.includes(k)) tap(KEYS.indexOf(k)); }); g.score(0); g.msg("Tap the lowest dark tile. Keys D F J K. Space starts the song.");
  },
};

// ---------- Penalty shootout ----------
const penalty: GameDef = {
  modes: ["Easy", "Normal", "Hard"], live: true,
  run(g) {
    const W = 640, H = 440, d = canvas(g, W, H, "Penalty shootout"), bits = new Bits(), lv = Math.max(0, ["Easy", "Normal", "Hard"].indexOf(g.mode)), L = 160, R = 480, T = 100, B = 246, BALL = { x: 320, y: 384 }, YOU = P.tomato, CPU = P.sea;
    const kicks: number[][] = [[], []], crowd = range(120).map((i) => ({ x: (i % 30) * 22 + (((i / 30) | 0) % 2) * 11, y: 56 + ((i / 30) | 0) * 17, c: pick([YOU, YOU, CPU, P.gold, P.cream, "#8b5e34", P.mint]) }));
    let turn = 0, ph: "aim" | "wait" | "run" | "fly" | "done" = "aim", t = 0, aim = { x: 400, y: 170 }, pw = 0, armed = true, press = false, cheer = 0, over = false, all = 0;
    let shot = { x: 320, y: 170, T: 0.7 }, ball = { ...BALL, r: 15, vx: 0, vy: 0 }, dive: { x: number; y: number; at: number } | null = null, res = "", call = "";
    const DUR = 0.34, frac = () => (dive ? clamp((t - dive.at) / DUR, 0, 1) : 0), sum = (i: number) => kicks[i].reduce((a, b) => a + b, 0);
    const hands = () => { const k = frac(), e = 1 - (1 - k) * (1 - k); return { x: lerp(320, dive?.x ?? 320, e), y: lerp(158, dive?.y ?? 158, e) }; };
    const feet = (h: Pt) => { const bx = 320 + (h.x - 320) * 0.12, l = Math.hypot(bx - h.x, 252 - h.y) || 1; return { x: h.x + ((bx - h.x) / l) * 94, y: Math.min(250, h.y + ((252 - h.y) / l) * 94) }; };
    const shoot = (x: number, y: number, T0: number) => { shot = { x, y, T: T0 }; ph = "run"; t = 0; dive = null; };
    const reach = (p: Pt) => { if (turn && !dive && (ph === "run" || ph === "fly")) { dive = { x: clamp(p.x, L + 10, R - 10), y: clamp(p.y, T + 12, B - 14), at: t }; g.sfx("move"); } };
    const arrive = () => {
      const h = hands(), f = feet(h), k = clamp(((shot.x - h.x) * (f.x - h.x) + (shot.y - h.y) * (f.y - h.y)) / 8836, 0, 1), near = Math.min(Math.hypot(shot.x - h.x, shot.y - h.y) - 34, Math.hypot(shot.x - lerp(h.x, f.x, k), shot.y - lerp(h.y, f.y, k)) - 22);
      const inside = shot.x > L + 8 && shot.x < R - 8 && shot.y > T + 8, post = !inside && shot.x > L - 13 && shot.x < R + 13 && shot.y > T - 13, saved = inside && near < 0, goal = inside && !saved;
      kicks[turn].push(+goal); res = goal ? "Goal" : saved ? "Saved" : post ? "Off the post" : shot.y < T ? "Over the bar" : "Wide";
      if (goal) { ball.vx = (shot.x - 320) * 0.15; ball.vy = 20; } else if (saved) { ball.vx = Math.sign(shot.x - 320 || 1) * 190; ball.vy = -150; bits.burst(ball.x, ball.y, P.white, 8, 120); } else if (post) { ball.vx = (320 - shot.x) * 0.7; ball.vy = shot.y < T + 8 ? -60 : 70; tone(900, 0, 0.12, "square", 0.05); } else { ball.vx = (shot.x - 320) * 0.4; ball.vy = -60; }
      const nice = goal !== !!turn; g.sfx(nice ? "good" : "bad"); if (nice) cheer = 1.2; call = goal && !turn ? "Goal!" : saved && turn ? "Great save!" : res; ph = "done"; t = 0;
    };
    const next = () => {
      const [n, m] = kicks.map((k) => k.length), a = sum(0), b = sum(1), early = n <= 5 && m <= 5 && (a > b + 5 - m || b > a + 5 - n), late = n === m && n >= 5 && a !== b;
      if (early || late) { over = true; return g.over({ won: a > b, title: a > b ? "You win the shootout" : "The computer wins", detail: `${a} to ${b}` }); }
      turn = 1 - turn; t = 0; dive = null; call = ""; ball = { ...BALL, r: 15, vx: 0, vy: 0 }; pw = 0; armed = false; ph = turn ? "wait" : "aim";
      if (n === m && n === 5) g.msg("Sudden death. Next difference wins."); else g.msg(turn ? "You are the keeper. Tap where to dive, or use the arrow keys." : "Aim, hold to build power, let go to shoot. Too much power flies high.");
    };
    // A stick figure given by its joints, so running, kicking and diving share one painter.
    const man = (c: string, head: Pt, neck: Pt, hip: Pt, hand: Pt[], foot: Pt[], s = 1) => { const ink = P.ink; foot.forEach((f, i) => { const kx = lerp(hip.x, f.x, 0.5) + (i ? 3 : -3) * s, ky = lerp(hip.y, f.y, 0.5); d.line(hip.x, hip.y, kx, ky, ink, 6 * s); d.line(kx, ky, f.x, f.y, ink, 6 * s); }); d.line(neck.x, neck.y, hip.x, hip.y, c, 13 * s); hand.forEach((q) => { d.line(neck.x, neck.y + 2, q.x, q.y, ink, 5 * s); d.circle(q.x, q.y, 4.5 * s, P.gold); }); d.circle(head.x, head.y, 11 * s, ink); d.circle(head.x, head.y, 8.5 * s, "#f3d2ae"); };
    const keeper = (c: string) => {
      if (!dive || frac() <= 0) { const b = Math.sin(all * 5) * 3; return man(c, { x: 320, y: 172 + b }, { x: 320, y: 187 + b }, { x: 320, y: 215 + b }, [{ x: 288, y: 186 - b }, { x: 352, y: 186 - b }], [{ x: 304, y: 247 }, { x: 336, y: 247 }]); }
      const h = hands(), f = feet(h), at = (k: number, o = 0) => ({ x: lerp(h.x, f.x, k) - ((f.y - h.y) / 94) * o, y: lerp(h.y, f.y, k) + ((f.x - h.x) / 94) * o }); man(c, at(0.24), at(0.38), at(0.66), [at(0, 7), at(0, -7)], [at(1, 9), at(1, -9)]);
    };
    const kicker = (c: string) => {
      const run = ph === "run" ? clamp(t / 0.42, 0, 1) : ph === "aim" || ph === "wait" ? 0 : 1, x = lerp(222, 296, run), y = lerp(432, 408, run), hop = ph === "run" ? Math.sin(run * 15) : 0, kick = ph === "fly" && t < 0.3 ? 1 - t / 0.3 : 0, lean = kick ? -9 : run && run < 1 ? 6 : 0;
      man(c, { x: x + lean, y: y - 100 }, { x: x + lean * 0.7, y: y - 82 }, { x, y: y - 44 }, [{ x: x - 24 + lean, y: y - 58 - hop * 12 }, { x: x + 26 + lean, y: y - 60 + hop * 12 - kick * 18 }], kick ? [{ x: x - 5, y }, { x: x + 34 * kick + 6, y: y - 20 * kick }] : [{ x: x - 10 - hop * 16, y: y - Math.max(0, hop) * 8 }, { x: x + 11 + hop * 16, y: y - Math.max(0, -hop) * 8 }], 1.25);
    };
    g.loop((dt) => {
      t += dt; all += dt; cheer = Math.max(0, cheer - dt); const hd = (k: string, j: string) => +(g.held.has(k) || g.held.has(j));
      if (ph === "aim") {
        const hold = g.held.has("space") || press; if (!hold) armed = true; aim.x = clamp(aim.x + (hd("right", "d") - hd("left", "a")) * 240 * dt, L - 20, R + 20); aim.y = clamp(aim.y + (hd("down", "s") - hd("up", "w")) * 200 * dt, T - 12, B - 12);
        if (hold && armed) pw = Math.min(1, pw + dt * 0.95);
        else if (pw > 0) {
          if (pw < 0.12) { pw = 0; g.msg("Hold a little longer to build power."); }
          else { const n = kicks[0].length, s = 5 + pw * pw * 19, sx = aim.x + spread() * s, sy = Math.min(B - 9, aim.y + spread() * s * 0.8 - Math.max(0, pw - 0.88) * 700); shoot(sx, sy, 0.98 - pw * 0.5); const read = Math.random() < Math.min(0.75, 0.26 + lv * 0.12 + n * 0.025), tx = read ? sx + spread() * 26 : sx > 320 ? between(180, 300) : between(340, 460); dive = { x: clamp(tx, L + 12, R - 12), y: clamp(read ? sy + spread() * 24 : between(130, 225), T + 14, B - 16), at: 0.42 + Math.max(0.14, 0.3 - lv * 0.05 - n * 0.006) }; }
        }
      } else if (ph === "wait" && t > 1.1) { const m = kicks[1].length, off = Math.random() < 0.09; shoot(off ? pick([L - 24, R + 24]) : pick([between(L + 14, 250), between(390, R - 14), between(L + 14, R - 14)]), off ? 150 : between(T + 16, B - 14), Math.max(0.6, 0.98 - lv * 0.1 - m * 0.012)); }
      else if (ph === "run" && t >= 0.42) { ph = "fly"; tone(150, 0, 0.09, "square", 0.08); }
      if (ph === "fly") { const k = clamp((t - 0.42) / shot.T, 0, 1); ball.x = lerp(BALL.x, shot.x, k); ball.y = lerp(BALL.y, shot.y, k) - Math.sin(k * Math.PI) * 26; ball.r = lerp(15, 9, k); if (k >= 1) arrive(); }
      else if (ph === "done") { ball.vy += 420 * dt; ball.x += ball.vx * dt; ball.y += ball.vy * dt; if (res === "Goal") ball.x = clamp(ball.x, L + 12, R - 12); if (ball.y > B - 6) { ball.y = B - 6; ball.vy *= -0.45; ball.vx *= 0.8; } if (t > 1.35 && !over) next(); if (over) return; }
      d.clear("#d5e9e2"); d.rect(0, 44, W, 92, "#3f5a63"); crowd.forEach((p, i) => { const y = p.y - (cheer > 0 ? Math.abs(Math.sin(all * 9 + i)) * 7 : 0); d.circle(p.x, y, 6.5, "#e9c6a0"); d.rect(p.x - 8, y + 6, 16, 14, p.c, 4); }); d.rect(0, 130, W, 40, P.cream); range(6).forEach((i) => d.rect(i * 110 + 8, 137, 94, 26, [P.leaf, P.gold, P.sea][i % 3], 3)); range(6).forEach((i) => d.rect(0, 170 + i * 45, W, 46, i % 2 ? "#6fae5b" : "#7ab865"));
      d.line(60, 250, W - 60, 250, "rgba(255,255,255,.8)", 3); d.line(60, 250, 8, 350, "rgba(255,255,255,.8)", 3); d.line(W - 60, 250, W - 8, 350, "rgba(255,255,255,.8)", 3); d.line(8, 350, W - 8, 350, "rgba(255,255,255,.8)", 3); ell(d, 320, 396, 9, 4, P.white);
      d.poly([L, B, L + 22, B - 22, R - 22, B - 22, R, B], "#5f9a4d"); range(17).forEach((i) => { const x = lerp(L, R, i / 16), q = lerp(L + 22, R - 22, i / 16); d.line(x, T, q, T + 16, "rgba(255,255,255,.55)", 1); d.line(q, T + 16, q, B - 22, "rgba(255,255,255,.55)", 1); }); range(8).forEach((i) => d.line(L + 22, T + 16 + i * 15.5, R - 22, T + 16 + i * 15.5, "rgba(255,255,255,.55)", 1)); d.line(L, B, L + 22, B - 22, "rgba(255,255,255,.7)", 2); d.line(R, B, R - 22, B - 22, "rgba(255,255,255,.7)", 2);
      const drawBall = () => { ell(d, ball.x, Math.max(B + 2, lerp(400, B + 2, (15 - ball.r) / 6)), ball.r, ball.r * 0.35, "rgba(23,33,31,.22)"); d.circle(ball.x, ball.y, ball.r + 1.5, P.ink); d.circle(ball.x, ball.y, ball.r, P.white); d.at(ball.x, ball.y, ball.x * 0.06, () => { const r = ball.r; d.poly(range(5).flatMap((i) => [Math.cos(i * 1.257) * r * 0.4, Math.sin(i * 1.257) * r * 0.4]), P.ink); range(5).forEach((i) => d.line(Math.cos(i * 1.257) * r * 0.4, Math.sin(i * 1.257) * r * 0.4, Math.cos(i * 1.257) * r * 0.9, Math.sin(i * 1.257) * r * 0.9, P.ink, 1.5)); }); };
      const behind = ph === "done" && res === "Goal"; if (behind) drawBall(); keeper(turn ? YOU : CPU); for (const [a, b, c, e] of [[L, B, L, T], [L, T, R, T], [R, T, R, B]]) { d.line(a, b, c, e, P.ink, 9); d.line(a, b, c, e, P.white, 6); }
      if (ph === "aim") { const s = 13 + pw * pw * 12; d.ring(aim.x, aim.y, s + 1, P.ink, 5); d.ring(aim.x, aim.y, s + 1, P.gold, 2.5); d.line(aim.x - 5, aim.y, aim.x + 5, aim.y, P.ink, 2); d.line(aim.x, aim.y - 5, aim.x, aim.y + 5, P.ink, 2); }
      kicker(turn ? CPU : YOU); if (!behind) drawBall();
      if (ph === "aim") { d.rect(448, 398, 176, 26, P.ink, 6); d.rect(452, 402, 168, 18, "#4b5a56", 4); d.rect(452 + 168 * 0.62, 402, 168 * 0.26, 18, P.leaf); d.rect(452 + 168 * 0.88, 402, 168 * 0.12, 18, P.tomato, 3); d.rect(452 + 164 * pw, 397, 5, 28, P.white, 2); d.text("Power", 448, 380, 22, P.ink, "left"); }
      d.rect(0, 0, W, 44, P.ink); [0, 1].forEach((i) => { const o = i ? 372 : 0, st = Math.max(0, Math.max(kicks[0].length, kicks[1].length) - 5); d.text(i ? "Computer" : "You", o + 16, 23, 22, i ? P.sky : "#f29a86", "left"); range(5).forEach((j) => { const v = kicks[i][st + j], x = o + (i ? 144 : 76) + j * 25; d.ring(x, 22, 8, "#8a948f", 2); if (v === 1) d.circle(x, 22, 8, P.gold); if (v === 0) { d.line(x - 4, 18, x + 4, 26, P.tomato, 3.5); d.line(x + 4, 18, x - 4, 26, P.tomato, 3.5); } }); }); d.text(`${sum(0)} : ${sum(1)}`, 285, 23, 26, P.white);
      if (ph === "done" && call) { d.rect(210, 290, 220, 54, P.ink, 8); d.text(call, 320, 318, 28, call === res && res !== "Goal" ? P.cream : P.gold); } if (ph === "wait") { d.rect(190, 60, 260, 32, P.ink, 6); d.text("Get ready to dive", 320, 77, 22, P.gold); } bits.draw(d, dt);
    });
    const at = (p: Pt) => { aim = { x: clamp(p.x, L - 20, R + 20), y: clamp(p.y, T - 12, B - 12) }; };
    // A press in the goal aims there. Anywhere else keeps the aim. Dragging moves it from that point.
    let grab = { x: 0, y: 0 }; pointer(g, d, { down: (p) => { if (turn) return reach(p); if (ph !== "aim") return; press = true; if (p.x > L - 40 && p.x < R + 40 && p.y > T - 30 && p.y < B) at(p); grab = { x: aim.x - p.x, y: aim.y - p.y }; }, move: (p, on) => { if (on && press && ph === "aim") at({ x: p.x + grab.x, y: p.y + grab.y }); }, up: () => (press = false) });
    g.onKey((k, e) => { const q = dirOf(k); if (!turn || !q || e?.repeat) return; const s = hd2(g); reach({ x: 320 + (q === "left" || s < 0 ? -128 : q === "right" || s > 0 ? 128 : 0), y: q === "up" ? 124 : q === "down" ? 224 : 178 }); });
    g.msg("Aim, hold to build power, let go to shoot. Too much power flies high.");
  },
};
const hd2 = (g: G) => +(g.held.has("right") || g.held.has("d")) - +(g.held.has("left") || g.held.has("a"));

// ---------- Basketball shots ----------
const basket: GameDef = {
  best: "high", live: true,
  run(g) {
    const W = 640, H = 460, FL = H - 46, GR = 900, r = 16, VM = 940, RW = 27, d = canvas(g, W, H, "Basketball shots"), bits = new Bits(), s = { a: -1.05, p: 0.8 };
    let px = 210, b: Ball = { x: 0, y: 0, vx: 0, vy: 0 }, air = false, t = 0, all = 0, made = 0, streak = 0, miss = 0, scored = false, clean = true, net = 0, end = 0, spin = 0, jump = 0, pops: { s: string; x: number; y: number; t: number }[] = [];
    const hoop = () => { const k = clamp((made - 4) / 8, 0, 1), m = clamp((made - 11) / 10, 0, 1); return { x: 500 - m * 45 + Math.sin(all * 0.9) * 45 * m, y: 196 + (made > 4 ? Math.sin(all * 1.15) * (24 + 42 * k) : 0) }; };
    const reset = () => { air = false; scored = false; clean = true; t = 0; b = { x: px + 4, y: FL - 104, vx: 0, vy: 0 }; };
    const fire = () => { air = true; t = 0; jump = 1; b.vx = Math.cos(s.a) * s.p * VM; b.vy = Math.sin(s.a) * s.p * VM; g.sfx("move"); };
    const done = () => { if (!scored) { miss++; streak = 0; g.sfx("bad"); g.msg(miss > 2 ? "Last miss." : `Missed. ${3 - miss} left.`); if (miss > 2) { air = false; end = 0.3; return; } } else px = 70 + rnd(210); reset(); };
    reset(); const step = sling(g, d, 170, s, () => !air && !end, fire);
    const person = (x: number) => {
      const y = FL - Math.sin(Math.min(1, 1 - jump) * Math.PI) * 22, up = !air; ell(d, x - 8, FL + 5, 24, 6, "rgba(23,33,31,.2)"); d.line(x - 14, y - 34, x - 17, y - 2, "#8a5a3a", 8); d.line(x - 3, y - 34, x, y - 2, "#8a5a3a", 8); d.rect(x - 25, y - 6, 16, 8, P.white, 3); d.rect(x - 6, y - 6, 16, 8, P.white, 3); d.rect(x - 22, y - 50, 27, 20, "#1c5f8b", 5); d.rect(x - 22, y - 78, 27, 34, P.sea, 7); d.text("7", x - 8, y - 61, 17, P.white);
      d.line(x - 2, y - 72, up ? x + 14 : x + 12, up ? y - 84 : y - 100, "#8a5a3a", 7); d.line(up ? x + 14 : x + 12, up ? y - 84 : y - 100, up ? x + 4 : x + 20, up ? y - 91 : y - 112, "#8a5a3a", 7); d.circle(x - 10, y - 91, 13, "#8a5a3a"); d.c.fillStyle = P.ink; d.c.beginPath(); d.c.arc(x - 11, y - 94, 13, Math.PI * 0.95, Math.PI * 1.95); d.c.fill(); d.rect(x - 24, y - 97, 27, 4, P.tomato); d.circle(x - 3, y - 90, 1.8, P.ink);
    };
    g.loop((dt) => {
      all += dt; step(dt); jump = Math.max(0, jump - dt * 2.2); net = Math.max(0, net - dt * 2.4); let h = hoop();
      if (air) {
        const n = Math.max(1, Math.ceil(dt * 360)), q = dt / n; t += dt;
        for (let i = 0; i < n; i++) {
          const oy = b.y; b.vy += GR * q; b.x += b.vx * q; b.y += b.vy * q; spin += b.vx * q * 0.03;
          const hit = Math.max(bump(b, [h.x - RW, h.y, h.x - RW, h.y], r + 3, 0.5), bump(b, [h.x + RW, h.y, h.x + RW, h.y], r + 3, 0.5), bump(b, [h.x + RW + 11, h.y - 78, h.x + RW + 11, h.y + 8], r + 3, 0.62));
          if (hit > 30) { clean = false; tone(hit > 200 ? 210 : 170, 0, 0.05, "square", 0.05); }
          if (!scored && oy < h.y + 5 && b.y >= h.y + 5 && b.vy > 0 && Math.abs(b.x - h.x) < RW - 3) { scored = true; made++; streak++; net = 1; const pts = 2 + (clean ? 1 : 0) + Math.min(5, Math.max(0, streak - 2)); g.add(pts); g.sfx("good"); pops.push({ s: `${clean ? "Swish" : "Good"} +${pts}`, x: Math.min(h.x, W - 90), y: h.y - 96, t: 1.2 }); bits.burst(h.x, h.y + 24, P.gold, 12); g.msg(streak > 2 ? `${streak} in a row. Bonus points.` : made === 5 ? "The hoop starts to move." : "Nice shot. Next spot."); b.vx *= 0.35; }
          if (scored && b.y < h.y + 58 && b.y > h.y) { b.x = clamp(b.x, h.x - RW + 13, h.x + RW - 13); b.vy = Math.min(b.vy, 300); }
          if (b.y > FL - r) { b.y = FL - r; b.vy *= -0.62; b.vx *= 0.8; if (Math.abs(b.vy) > 60) tone(110, 0, 0.05, "sine", 0.12); }
        }
        if (t > 4.5 || b.x < -40 || b.x > W + 40 || (scored && t > 0.4 && b.y > FL - r - 2 && b.vy < 0) || (b.y > FL - r - 2 && b.vy > -190)) done();
      } else if (!end) { b.x = px + 4; b.y = FL - 107 + Math.sin(all * 4) * 1.5; }
      h = hoop();
      d.clear("#f2dfb8"); range(8).forEach((i) => d.rect(i * 80, 0, 78, FL - 46, i % 2 ? "#efd9ac" : "#f3e1bc")); d.rect(0, 28, W, 6, "#dcc08a"); d.rect(36, 52, 168, 92, "#c9e8ee", 4); d.box(36, 52, 168, 92, "#b98550", 7, 4); d.line(120, 54, 120, 142, "#b98550", 5); d.poly([42, 140, 42, 118, 78, 104, 114, 122, 114, 140], "#9ccf8f"); d.poly([126, 140, 126, 112, 158, 100, 198, 124, 198, 140], "#8abb63");
      d.rect(0, FL - 46, W, 46, P.leaf); d.rect(0, FL - 46, W, 6, "#237a55"); d.rect(0, FL, W, 46, "#c98a4e"); range(9).forEach((i) => d.line(i * 80 + 20, FL + 2, i * 80 - 12, H, "#b3753c", 2)); d.line(0, FL + 1, W, FL + 1, "#8b5e34", 3);
      const bx = h.x + RW + 11; d.line(bx + 34, FL, bx + 34, h.y - 30, "#4b5a56", 10); d.line(bx + 34, h.y - 20, bx + 2, h.y - 34, "#4b5a56", 7); d.rect(bx + 14, FL - 12, 42, 14, P.ink, 4); d.rect(bx - 3, h.y - 78, 8, 88, P.white, 2); d.box(bx - 3, h.y - 78, 8, 88, P.ink, 2, 2); d.rect(bx - 3, h.y - 40, 8, 26, P.tomato);
      const sw = Math.sin(net * 14) * net * 7, back = () => { ell(d, h.x, h.y, RW, 6, "#a3321d"); ell(d, h.x, h.y + 1, RW - 5, 3.5, "#f2dfb8"); }, front = () => { range(6).forEach((i) => { const a = h.x - RW + (i * RW * 2) / 5, c = h.x - 15 + i * 6 + sw; d.line(a, h.y + 3, c, h.y + 50 + net * 6, "#fffaf0", 2.5); if (i < 5) { d.line(a + 11, h.y + 5, h.x - 15 + (i - 0.4) * 6 + sw, h.y + 48, "#fffaf0", 1.5); d.line(a, h.y + 3, h.x - 15 + (i + 1.3) * 6 + sw, h.y + 48, "#fffaf0", 1.5); } }); d.c.strokeStyle = P.tomato; d.c.lineWidth = 6; d.c.beginPath(); d.c.ellipse(h.x, h.y, RW, 6, 0, 0, Math.PI); d.c.stroke(); };
      back(); person(px);
      if (!air && !end) { const vx = Math.cos(s.a) * s.p * VM, vy = Math.sin(s.a) * s.p * VM, n = made < 6 ? 11 : 8; for (let i = 1; i <= n; i++) { const q = i * 0.055; d.circle(b.x + vx * q, b.y + vy * q + (GR * q * q) / 2, 4.6 - i * 0.2, "rgba(23,33,31,.55)"); } d.text("Power", 16, H - 16, 22, P.cream, "left"); meter(d, 92, H - 23, 120, s.p); }
      d.at(b.x, b.y, spin, () => { d.circle(0, 0, r, "#a34f16"); d.circle(0, 0, r - 1.5, "#e8812f"); d.line(-r + 2, 0, r - 2, 0, "#7a3b12", 2); d.line(0, -r + 2, 0, r - 2, "#7a3b12", 2); d.ring(-r * 1.1, 0, r * 0.85, "#7a3b12", 2, -0.8, 0.8); d.ring(r * 1.1, 0, r * 0.85, "#7a3b12", 2, Math.PI - 0.8, Math.PI + 0.8); });
      front(); bits.draw(d, dt); pops.forEach((p) => { p.t -= dt; p.y -= 24 * dt; d.text(p.s, p.x, p.y, 26, P.ink); }); pops = pops.filter((p) => p.t > 0);
      d.rect(228, H - 34, 104, 28, P.ink, 8); range(3).forEach((i) => { const x = 250 + i * 30, on = i < 3 - miss; d.circle(x, H - 17, 9, on ? "#e8812f" : "#4b5a56"); if (on) { d.line(x - 8, H - 17, x + 8, H - 17, "#7a3b12", 1.5); d.line(x, H - 25, x, H - 9, "#7a3b12", 1.5); } }); if (streak > 1) d.text(`Streak ${streak}`, W - 18, H - 16, 22, P.cream, "right");
      if (end) { end -= dt; if (end <= 0) g.over({ won: made > 0, title: "Three misses", detail: `${made} baskets, ${g.points} points` }); }
    });
    g.score(0); g.msg("Drag back and let go to shoot, or use arrows and space. Three misses end it.");
  },
};

// ---------- Mini golf ----------
interface Hole { par: number; edge: number[]; tee: number[]; cup: number[]; walls?: number[][]; posts?: number[][]; sand?: number[][]; water?: number[][]; slope?: number[][]; gate?: number[] }
const box4 = (x: number, y: number, X: number, Y: number) => [x, y, X, y, X, Y, x, Y];
// walls and water: x y w h. posts: x y r. sand: x y rx ry. slope: x y w h ax ay. gate: x y w h travel.
const HOLES: Hole[] = [
  { par: 2, edge: box4(80, 160, 560, 290), tee: [130, 225], cup: [500, 225], posts: [[330, 225, 13]] },
  { par: 2, edge: [80, 70, 220, 70, 220, 250, 560, 250, 560, 385, 150, 385, 80, 315], tee: [150, 110], cup: [505, 318] },
  { par: 3, edge: box4(70, 110, 570, 340), tee: [120, 225], cup: [515, 225], sand: [[330, 215, 62, 72], [480, 300, 40, 24]] },
  { par: 3, edge: box4(70, 85, 570, 365), tee: [120, 320], cup: [515, 130], walls: [[230, 85, 22, 170], [390, 195, 22, 170]] },
  { par: 3, edge: box4(70, 85, 570, 365), tee: [120, 150], cup: [515, 150], slope: [[230, 85, 180, 280, 0, 210]], walls: [[300, 85, 22, 40]] },
  { par: 3, edge: box4(70, 85, 570, 365), tee: [120, 135], cup: [515, 315], water: [[255, 85, 130, 105], [255, 262, 130, 103]] },
  { par: 3, edge: [70, 225, 150, 95, 490, 95, 570, 225, 490, 360, 150, 360], tee: [120, 225], cup: [505, 225], posts: [[260, 170, 20], [260, 285, 20], [340, 225, 24], [420, 165, 20], [420, 290, 20]] },
  { par: 3, edge: box4(70, 100, 570, 350), tee: [120, 225], cup: [515, 225], walls: [[310, 100, 24, 75], [310, 275, 24, 75]], gate: [310, 200, 24, 50, 48] },
  { par: 4, edge: box4(70, 62, 570, 395), tee: [110, 108], cup: [525, 345], walls: [[70, 158, 375, 14], [190, 274, 380, 14]], water: [[285, 172, 60, 46]], slope: [[455, 62, 115, 108, 0, 200]], sand: [[380, 365, 52, 26]] },
];
const PAR = HOLES.reduce((a, h) => a + h.par, 0);
const golf: GameDef = {
  best: "low", unit: "strokes",
  run(g) {
    const W = 640, H = 430, R = 7.5, VM = 620, d = canvas(g, W, H, "Mini golf"), bits = new Bits(), s = { a: 0, p: 0.45 }, card: number[] = [];
    let n = 0, h = HOLES[0], segs: number[][] = [], b: Ball = { x: 0, y: 0, vx: 0, vy: 0 }, from = { x: 0, y: 0 }, st = 0, roll = false, t = 0, slow = 0, rt = 0, sink = 0, wet = 0, note = "";
    const inR = ([x, y, w, k]: number[], m = 0) => b.x > x - m && b.x < x + w + m && b.y > y - m && b.y < y + k + m;
    const gate = () => { const [x, y, w, k, m] = h.gate!; return [x, y + Math.sin(t * 1.7) * m, w, k]; };
    const load = () => { h = HOLES[n]; segs = h.edge.flatMap((_, i) => (i % 2 ? [] : [[h.edge[i], h.edge[i + 1], h.edge[(i + 2) % h.edge.length], h.edge[(i + 3) % h.edge.length]]])).concat((h.walls ?? []).flatMap(([x, y, w, k]) => box(x, y, w, k))); b = { x: h.tee[0], y: h.tee[1], vx: 0, vy: 0 }; st = 0; roll = false; s.a = Math.atan2(h.cup[1] - b.y, h.cup[0] - b.x); s.p = 0.45; sink = 0; g.msg(`Hole ${n + 1}, par ${h.par}. Drag back and let go, or use arrows and space.`); };
    const count = () => g.score(card.reduce((a, c) => a + c, 0) + st);
    const finish = (txt: string) => { sink = 1.5; roll = false; note = txt; };
    const putt = () => { from = { x: b.x, y: b.y }; b.vx = Math.cos(s.a) * s.p * VM; b.vy = Math.sin(s.a) * s.p * VM; st++; count(); roll = true; slow = rt = 0; tone(300, 0, 0.06); };
    const stop = () => { b.vx = b.vy = 0; roll = false; if (h.gate) { const [x, y, w, k, m] = h.gate; if (inR([x, y - m, w, k + 2 * m], R + 1)) b.x = b.x < x + w / 2 ? x - R - 2 : x + w + R + 2; } if (st >= 10) finish("Ten strokes, next hole"); };
    const step = sling(g, d, 150, s, () => !roll && !sink && !wet, putt);
    const move = (dt: number) => {
      const m = Math.max(1, Math.ceil((Math.hypot(b.vx, b.vy) * dt) / 2)), q = dt / m; rt += dt;
      for (let i = 0; i < m && roll; i++) {
        const v = Math.hypot(b.vx, b.vy), sl = h.slope?.find((z) => inR(z)), sd = h.sand?.some(([x, y, rx, ry]) => ((b.x - x) / rx) ** 2 + ((b.y - y) / ry) ** 2 < 1), f = Math.max(0, v - (sd ? 620 : 165) * q) / (v || 1);
        b.vx = b.vx * f + (sl ? sl[4] * q : 0); b.vy = b.vy * f + (sl ? sl[5] * q : 0); b.x += b.vx * q; b.y += b.vy * q;
        let hit = 0; for (const z of segs) hit = Math.max(hit, bump(b, z, R + 3, 0.76)); for (const [x, y, r] of h.posts ?? []) hit = Math.max(hit, bump(b, [x, y, x, y], R + r, 0.92)); if (h.gate) for (const z of box(...(gate() as [number, number, number, number]))) hit = Math.max(hit, bump(b, z, R + 1, 0.7)); if (hit > 25) tone(180 + Math.min(300, hit), 0, 0.04);
        const c = Math.hypot(b.x - h.cup[0], b.y - h.cup[1]);
        if (c < 11 && v < 340) { b.x = h.cup[0]; b.y = h.cup[1]; const df = st - h.par; g.sfx("good"); bits.burst(b.x, b.y, P.gold, 14); return finish(st === 1 ? "Hole in one" : df < -1 ? "Eagle" : df < 0 ? "Birdie" : df === 0 ? "Par" : df === 1 ? "Bogey" : `${df} over par`); }
        if (h.water?.some((z) => inR(z, -3))) { roll = false; wet = 0.8; g.sfx("bad"); bits.burst(b.x, b.y, P.white, 12, 110); return; }
      }
      slow = Math.hypot(b.vx, b.vy) < 9 ? slow + dt : 0; if (slow > 0.15 || rt > 14) stop();
    };
    load(); g.loop((dt) => {
      t += dt; step(dt); if (roll) move(dt);
      if (wet > 0 && (wet -= dt) <= 0) { wet = 0; st = Math.min(10, st + 1); count(); b = { x: from.x, y: from.y, vx: 0, vy: 0 }; g.msg("In the water. One extra stroke."); if (st >= 10) finish("Ten strokes, next hole"); }
      d.clear("#7fb069"); range(46).forEach((i) => { const x = (i * i * 71 + i * 131 + 17) % W, y = 48 + ((i * i * 37 + i * 83) % 376); d.line(x, y, x - 3, y - 7, "#6f9f5b", 2.5); d.line(x, y, x + 3, y - 7, "#6f9f5b", 2.5); });
      const c = d.c; d.at(0, 6, 0, () => d.poly(h.edge, "#5d8a4b", 14)); c.save(); c.beginPath(); for (let i = 0; i < h.edge.length; i += 2) c.lineTo(h.edge[i], h.edge[i + 1]); c.closePath(); c.clip();
      range(16).forEach((i) => d.rect(i * 40, 0, 40, H, i % 2 ? "#a8d488" : "#b2dc92")); h.slope?.forEach(([x, y, w, k, ax, ay]) => { d.rect(x, y, w, k, "#8fc07a"); const a = Math.atan2(ay, ax); for (let u = 24; u < w; u += 40) for (let v = 22; v < k + 20; v += 40) d.at(x + u, y + v - 20 + ((t * 26) % 40), a - Math.PI / 2, () => { d.line(-8, -5, 0, 4, "#6fa35c", 4); d.line(8, -5, 0, 4, "#6fa35c", 4); }); });
      h.sand?.forEach(([x, y, rx, ry]) => { ell(d, x, y, rx, ry, "#d6b97c"); ell(d, x, y + 3, rx - 4, ry - 5, "#ecd6a2"); range(12).forEach((i) => d.circle(x + Math.cos(i * 2.4) * rx * 0.2 * Math.sqrt(i), y + Math.sin(i * 2.4) * ry * 0.2 * Math.sqrt(i), 1.6, "#cfae70")); });
      h.water?.forEach(([x, y, w, k]) => { d.rect(x - 3, y - 3, w + 6, k + 6, "#e6d5a5", 10); d.rect(x, y, w, k, "#6fb5cf", 8); for (let v = 16; v < k - 4; v += 22) for (let u = 12 + (v % 44 ? 14 : 0); u < w - 18; u += 38) { const o = Math.sin(t * 1.6 + v) * 3; d.ring(x + u + o, y + v, 6, "#a7d8e6", 2, 0.3, 2.8); d.ring(x + u + 11 + o, y + v, 6, "#a7d8e6", 2, 0.3, 2.8); } });
      c.restore(); d.poly(h.edge, "#8b5e34", 10); d.poly(h.edge, "#b98550", 5); h.walls?.forEach(([x, y, w, k]) => { d.rect(x - 2, y, w + 4, k + 4, "#6f4926", 3); d.rect(x - 2, y - 2, w + 4, k + 2, "#b98550", 3); d.rect(x + 2, y + 2, w - 4, k - 6, "#c99a63", 2); });
      h.posts?.forEach(([x, y, r]) => { d.circle(x, y + 4, r, "#5d8a4b"); d.circle(x, y, r, P.tomato); d.circle(x, y, r * 0.66, P.cream); d.circle(x, y, r * 0.33, P.tomato); });
      d.circle(h.cup[0], h.cup[1], 12, "#4f7a40"); d.circle(h.cup[0], h.cup[1], 10.5, P.ink); if (h.gate) { const [x, y, w, k] = gate(); d.rect(x + 9, h.gate[1] - h.gate[4], 6, h.gate[3] + h.gate[4] * 2, "#8abb63"); d.rect(x, y + 4, w, k, "#a3321d", 4); d.rect(x, y, w, k, P.tomato, 4); range(2).forEach((i) => d.rect(x, y + 10 + i * 20, w, 8, P.cream)); }
      if (!roll && !sink && !wet) { const q = 26 + s.p * 105, X = (k: number) => b.x + Math.cos(s.a) * k, Y = (k: number) => b.y + Math.sin(s.a) * k, col = s.p > 0.85 ? P.tomato : P.ink; for (let k = 16; k < q; k += 11) d.circle(X(k), Y(k), 2.6, col); d.at(X(q + 4), Y(q + 4), s.a, () => d.poly([9, 0, -4, 7, -4, -7], col)); const back = 14 + s.p * 26; d.at(X(-back), Y(-back), s.a, () => { d.rect(-5, -13, 9, 26, P.ink, 3); d.rect(-52, -2.5, 48, 5, "#6f4926", 2); d.rect(-70, -4, 22, 8, P.tomato, 3); }); }
      if (!wet) { const k = sink ? clamp((sink - 1) * 2, 0, 1) : 1; if (note.startsWith("Ten") && sink) d.circle(b.x, b.y, R, P.white); else if (k > 0) { ell(d, b.x + 1.5, b.y + 3, R * k, R * k, "rgba(23,33,31,.25)"); d.circle(b.x, b.y, R * k, P.white); d.circle(b.x - 2, b.y - 2, 1.2 * k, "#c9d3cc"); d.circle(b.x + 2, b.y + 1, 1.2 * k, "#c9d3cc"); } }
      d.line(h.cup[0], h.cup[1], h.cup[0], h.cup[1] - 50, P.cream, 3.5); d.poly([h.cup[0] + 1, h.cup[1] - 51, h.cup[0] + 28 + Math.sin(t * 4) * 2, h.cup[1] - 41, h.cup[0] + 1, h.cup[1] - 31], P.tomato); bits.draw(d, dt);
      d.rect(0, 0, W, 38, P.ink); d.text(`Hole ${n + 1}/9`, 14, 20, 22, P.cream, "left"); d.text(`Par ${h.par}`, 126, 20, 22, P.gold, "left"); d.text(`Strokes ${st}`, 206, 20, 22, P.cream, "left"); const df = card.reduce((a, q, i) => a + q - HOLES[i].par, 0); d.text(`Total ${df > 0 ? "+" : ""}${df || "even"}`, 348, 20, 22, P.mint, "left"); if (!sink) meter(d, W - 128, 13, 114, s.p);
      if (sink > 0) {
        d.rect(W / 2 - 160, 186, 320, 66, P.ink, 8); d.text(note, W / 2, 220, 28, P.gold); sink -= dt;
        if (sink <= 0) { card.push(st); if (++n === 9) { n = 8; const all = card.reduce((a, q) => a + q, 0), z = all - PAR; sink = 0.01; g.over({ won: true, title: z < 0 ? `${-z} under par` : z ? `${z} over par` : "Level par", detail: `${all} strokes. Holes: ${card.join(", ")}` }); } else load(); }
      }
    });
    g.score(0);
  },
};

// ---------- Eight ball pool ----------
const POOLC = ["", "#f0b433", "#2478ad", "#dc4a30", "#80406f", "#f07f2e", "#14503c", "#7a3f22", P.ink];
const pool: GameDef = {
  modes: ["Easy", "Normal", "Hard", "2 players"],
  run(g) {
    const small = g.el.clientWidth < 480, bar = small ? 86 : 36, W = 740, H = 416 + bar, L = 44, T = 48 + bar, R = 696, B = 374 + bar, CX = (L + R) / 2, CY = (T + B) / 2, r = 10.5, VM = 1750, D2 = r * 2, d = canvas(g, W, H, "Eight ball pool"), two = g.mode === "2 players", noise = { Easy: 0.04, Normal: 0.015, Hard: 0.004 }[g.mode] ?? 0, NAME = two ? ["Player 1", "Player 2"] : ["You", "Computer"];
    type PB = Ball & { n: number; on: boolean };
    const PK = [[L - 3, T - 3], [CX, T - 9], [R + 3, T - 3], [L - 3, B + 3], [CX, B + 9], [R + 3, B + 3]], m = 25, k = 20, RAIL = [[L + m, T, CX - k, T], [CX + k, T, R - m, T], [L + m, B, CX - k, B], [CX + k, B, R - m, B], [L, T + m, L, B - m], [R, T + m, R, B - m]];
    const bs: PB[] = [{ n: 0, x: L + 160, y: CY + between(-3, 3), vx: 0, vy: 0, on: true }], cue = bs[0], kind = (n: number) => (!n ? 3 : n < 8 ? 0 : n > 8 ? 1 : 2); // solid, stripe, eight, white
    let row = 0, col = 0; for (const n of [1, 9, 2, 10, 8, 3, 12, 7, 14, 4, 6, 15, 5, 11, 13]) { bs.push({ n, x: L + 470 + row * (D2 * 0.87 + 0.2), y: CY + (col - row / 2) * (D2 + 0.3), vx: 0, vy: 0, on: true }); if (++col > row) { row++; col = 0; } }
    const s = { a: 0, p: 0.9 }, grp = [-1, -1]; let turn = 0, ph: "aim" | "place" | "roll" | "think" | "end" = "aim", first = 0, got: number[] = [], opening = true, wait = 0, sinks: { x: number; y: number; n: number; t: number; px: number; py: number }[] = [], strike = 0, cuA = 0, cuP = 0, winner = 0, why = "", plan: { a: number; p: number } | null = null, quiet = 0;
    const bot = () => !two && turn === 1, left = (i: number) => bs.filter((b) => b.on && kind(b.n) === grp[i]).length, legal = (n: number) => (grp[turn] < 0 ? n !== 8 : left(turn) ? kind(n) === grp[turn] : n === 8);
    const free = (x: number, y: number, me: PB) => x >= L + r && x <= R - r && y >= T + r && y <= B - r && bs.every((b) => b === me || !b.on || Math.hypot(b.x - x, b.y - y) >= D2 + 0.5);
    const respot = (b: PB, x: number, y: number) => { for (let i = 0; i < 400 && !free(x, y, b); i++) { x = between(L + r + 30, R - r - 30); y = between(T + r + 30, B - r - 30); } Object.assign(b, { x, y, vx: 0, vy: 0, on: true }); };
    const clear = (ax: number, ay: number, bx: number, by: number, skip: PB) => { const l2 = (bx - ax) ** 2 + (by - ay) ** 2 || 1; return bs.every((b) => { if (!b.on || b === skip || b === cue) return true; const q = clamp(((b.x - ax) * (bx - ax) + (b.y - ay) * (by - ay)) / l2, 0, 1); return Math.hypot(b.x - lerp(ax, bx, q), b.y - lerp(ay, by, q)) > D2 - 0.3; }); };
    const best = (x: number, y: number) => {
      let top = { v: -9, a: 0, p: 0.5 };
      for (const b of bs) { if (!b.on || b === cue || !legal(b.n)) continue; PK.forEach(([px, py], i) => {
        const tx = px + (CX - px) * 0.012, ty = i % 3 === 1 ? py : py + (CY - py) * 0.03, l = Math.hypot(tx - b.x, ty - b.y), ux = (tx - b.x) / l, uy = (ty - b.y) / l; if (i % 3 === 1 && Math.abs(uy) < 0.55) return;
        const gx = b.x - ux * D2, gy = b.y - uy * D2, l2 = Math.hypot(gx - x, gy - y) || 1, cos = ((gx - x) * ux + (gy - y) * uy) / l2; if (cos < 0.28 || gx < L + r || gx > R - r || gy < T + r || gy > B - r || !clear(b.x, b.y, tx, ty, b) || !clear(x, y, gx, gy, b)) return;
        const v = cos * 2 - (l + l2 * 0.7) / 600; if (v > top.v) top = { v, a: Math.atan2(gy - y, gx - x), p: clamp((230 + l * 0.95 + l2 * 0.55) / cos / VM, 0.16, 0.65) }; }); }
      return top;
    };
    const think = () => { let q = best(cue.x, cue.y); if (q.v < -8) { const o = bs.filter((b) => b.on && b !== cue && legal(b.n)).sort((a, b) => +clear(cue.x, cue.y, b.x, b.y, b) - +clear(cue.x, cue.y, a.x, a.y, a) || Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(b.x - cue.x, b.y - cue.y))[0]; q = { v: 0, a: Math.atan2(o.y - cue.y, o.x - cue.x), p: 0.31 }; } plan = { a: q.a + spread() * noise * 1.4, p: clamp(q.p * between(0.94, 1.08), 0.1, 1) }; };
    const fire = () => { cuA = s.a; cuP = s.p; strike = 0.12; ph = "roll"; first = 0; got = []; };
    const over = (w: number, y: string) => { winner = w; why = y; ph = "end"; wait = 0.7; };
    const begin = (foul: string, note: string) => {
      wait = 0; plan = null; const who = NAME[turn], verb = !two && !turn ? "" : "s"; let txt = `${foul ? `${foul}. ` : note ? `${note}. ` : ""}${who} play${verb}${grp[turn] < 0 ? "" : left(turn) ? (grp[turn] ? " stripes" : " solids") : " for the 8"}.`;
      if (foul && bot()) { let top = { v: -99, x: cue.x, y: cue.y }; for (const _ of range(90)) { const x = between(L + 30, R - 30), y = between(T + 30, B - 30); if (free(x, y, cue)) { const v = best(x, y).v; if (v > top.v) top = { v, x, y }; } } cue.x = top.x; cue.y = top.y; }
      ph = bot() ? "think" : foul ? "place" : "aim"; if (ph === "place") txt += " Place the white ball."; g.msg(txt);
      const o = bs.filter((b) => b.on && b !== cue && legal(b.n)).sort((a, b) => Math.hypot(a.x - cue.x, a.y - cue.y) - Math.hypot(b.x - cue.x, b.y - cue.y))[0]; if (!bot()) s.p = 0.4; if (o && !bot()) s.a = Math.atan2(o.y - cue.y, o.x - cue.x);
    };
    const judge = () => {
      const mine = grp[turn], own = left(turn) + got.filter((n) => kind(n) === mine).length, on8 = mine >= 0 && !own;
      let foul = !cue.on ? "White ball potted" : !first ? "No ball was hit" : (on8 ? first !== 8 : mine >= 0 ? kind(first) !== mine : first === 8) ? "Wrong ball hit first" : "";
      if (!cue.on) respot(cue, L + 160, CY);
      if (got.includes(8)) { if (opening) respot(bs.find((b) => b.n === 8)!, L + 470, CY); else return over(on8 && !foul ? turn : 1 - turn, on8 && !foul ? "The 8 went down last" : foul ? `8 potted on a foul` : "The 8 went down too early"); }
      const real = got.filter((n) => n !== 8); opening = false; let note = "";
      if (mine < 0 && !foul && real.length) { grp[turn] = kind(real[0]); grp[1 - turn] = 1 - grp[turn]; note = `${NAME[turn]} got ${grp[turn] ? "stripes" : "solids"}`; }
      if (foul || !real.some((n) => kind(n) === grp[turn])) turn = 1 - turn; begin(foul, note);
    };
    const physics = (dt: number) => {
      const act = bs.filter((b) => b.on), top = Math.max(...act.map((b) => Math.hypot(b.vx, b.vy))), n = Math.max(1, Math.ceil((top * dt) / 3)), q = dt / n;
      for (let i = 0; i < n; i++) {
        for (const b of act) { if (!b.on) continue; const v = Math.hypot(b.vx, b.vy); if (!v) continue; const f = v < 5 ? 0 : Math.max(0, v - (95 + v * 0.42) * q) / v; b.vx *= f; b.vy *= f; b.x += b.vx * q; b.y += b.vy * q; }
        // Repeat the overlap pass so a tight pack is fully separated before the next sub-step.
        for (let pass = 0; pass < 4; pass++) {
          let moved = false;
          for (let a = 0; a < act.length; a++) for (let c = a + 1; c < act.length; c++) {
            const p = act[a], o = act[c]; if (!p.on || !o.on) continue; let nx = o.x - p.x, ny = o.y - p.y; const l = Math.hypot(nx, ny); if (l >= D2) continue;
            if (l) { nx /= l; ny /= l; } else { nx = 1; ny = 0; } const x = (D2 - l) / 2 + 0.001; p.x -= nx * x; p.y -= ny * x; o.x += nx * x; o.y += ny * x; moved = true; if (p === cue && !first) first = o.n;
            const v = (p.vx - o.vx) * nx + (p.vy - o.vy) * ny; if (v <= 0) continue; const j = v * 0.975; p.vx -= j * nx; p.vy -= j * ny; o.vx += j * nx; o.vy += j * ny; if (v > 25 && quiet <= 0) { quiet = 0.03; tone(620 + Math.min(500, v), 0, 0.03, "sine", Math.min(0.12, v / 4000)); }
          }
          for (const b of act) if (b.on) for (const z of RAIL) { const v = bump(b, z, r, 0.78); if (v > 60 && quiet <= 0) { quiet = 0.04; tone(150, 0, 0.05, "sine", 0.06); } }
          if (!moved) break;
        }
        for (const b of act) { if (!b.on) continue; const h = PK.map(([x, y], j) => ({ x, y, l: Math.hypot(b.x - x, b.y - y) - (j % 3 === 1 ? 17 : 19.5) })).sort((u, v) => u.l - v.l)[0]; if (h.l < 0 || b.x < L - 2 || b.x > R + 2 || b.y < T - 2 || b.y > B + 2) { b.on = false; b.vx = b.vy = 0; sinks.push({ x: b.x, y: b.y, n: b.n, t: 1, px: h.x, py: h.y }); if (b.n) got.push(b.n); g.sfx(b.n ? "pop" : "bad"); } }
      }
      return top;
    };
    const paint = (n: number, x: number, y: number, q = 1) => { const R0 = r * q, c = d.c; if (!n) { d.circle(x, y, R0, "#fdfaf2"); d.circle(x - 3 * q, y - 3 * q, 2.2 * q, P.white); return; } const h = POOLC[n > 8 ? n - 8 : n]; d.circle(x, y, R0, n > 8 ? "#fdfaf2" : h); if (n > 8) { c.save(); c.beginPath(); c.arc(x, y, R0, 0, 7); c.clip(); d.rect(x - R0, y - R0 * (small ? 0.5 : 0.62), R0 * 2, R0 * (small ? 1 : 1.24), h); c.restore(); } if (small) return; d.circle(x, y, R0 * 0.52, "#fdfaf2"); d.text(n, x, y + 0.5, R0 * (n > 9 ? 0.72 : 0.86), P.ink); };
    const ray = (a: number) => { const dx = Math.cos(a), dy = Math.sin(a); let l = Math.min(dx > 0 ? (R - r - cue.x) / dx : dx < 0 ? (L + r - cue.x) / dx : 1e9, dy > 0 ? (B - r - cue.y) / dy : dy < 0 ? (T + r - cue.y) / dy : 1e9), hit: PB | null = null; for (const b of bs) { if (!b.on || b === cue) continue; const ex = b.x - cue.x, ey = b.y - cue.y, al = ex * dx + ey * dy, off = ex * ex + ey * ey - al * al; if (al > 0 && off < D2 * D2) { const q = al - Math.sqrt(D2 * D2 - off); if (q < l) { l = Math.max(0, q); hit = b; } } } return { x: cue.x + dx * l, y: cue.y + dy * l, hit }; };
    const stick = (a: number, back: number) => d.at(cue.x, cue.y, a, () => { const x = -r - 5 - back; d.poly([x, -2, x, 2, x - 210, 4.5, x - 210, -4.5], "#d9a866"); d.rect(x - 4, -2.2, 5, 4.4, "#6fb5cf"); d.poly([x - 140, -3.7, x - 140, 3.7, x - 210, 4.8, x - 210, -4.8], "#6b2f22"); d.rect(x - 146, -3.8, 7, 7.6, P.cream); });
    const step = sling(g, d, 190, s, () => ph === "aim", fire);
    g.loop((dt) => {
      step(dt); quiet -= dt;
      if (ph === "place") { const v = (a: string, b: string) => +(g.held.has(a) || g.held.has(b)); cue.x = clamp(cue.x + (v("right", "d") - v("left", "a")) * 190 * dt, L + r, R - r); cue.y = clamp(cue.y + (v("down", "s") - v("up", "w")) * 190 * dt, T + r, B - r); }
      if (ph === "think") { wait += dt; if (wait > 0.45 && !plan) think(); if (plan) { s.a = plan.a + Math.exp(-(wait - 0.45) * 5) * 0.35; s.p = plan.p * clamp((wait - 0.6) * 1.6, 0.1, 1); if (wait > 1.35) { s.a = plan.a; s.p = plan.p; fire(); } } }
      if (ph === "roll") { if (strike > 0) { strike -= dt; if (strike <= 0) { cue.vx = Math.cos(cuA) * cuP * VM; cue.vy = Math.sin(cuA) * cuP * VM; tone(420, 0, 0.05, "triangle", 0.1); } } else if (dt && physics(dt) < 0.01 && !sinks.length) judge(); }
      d.clear("#e8dcc0"); d.rect(L - 32, T - 28, R - L + 64, B - T + 62, "#5a3420", 20); d.rect(L - 32, T - 32, R - L + 64, B - T + 62, "#8a5230", 20); d.rect(L - 12, T - 12, R - L + 24, B - T + 24, "#2f7a5c", 6); d.rect(L, T, R - L, B - T, "#46997a"); d.line(L + 160, T, L + 160, B, "rgba(255,255,255,.22)", 1.5); d.circle(L + 470, CY, 2.5, "rgba(255,255,255,.35)"); for (const i of range(7)) if (i) { const x = L + ((R - L) * i) / 8 + (i > 3 ? (R - L) / 8 : 0); d.circle(x, T - 22, 2.4, P.cream); d.circle(x, B + 22, 2.4, P.cream); }
      for (const [x, y] of PK) { d.circle(x, y, 22, "#3a2417"); d.circle(x, y, 18.5, P.ink); }
      sinks.forEach((q) => { q.t -= dt * 4; paint(q.n, lerp(q.px, q.x, Math.max(0, q.t)), lerp(q.py, q.y, Math.max(0, q.t)), 0.55 + Math.max(0, q.t) * 0.45); }); sinks = sinks.filter((q) => q.t > 0);
      bs.forEach((b) => b.on && ell(d, b.x + 2, b.y + 4, r, r, "rgba(19,32,29,.28)"));
      const aim = ph === "aim" || (ph === "think" && plan);
      if (aim) { const q = ray(s.a), l = Math.hypot(q.x - cue.x, q.y - cue.y); d.c.setLineDash([7, 6]); if (l > r) d.line(cue.x + Math.cos(s.a) * r, cue.y + Math.sin(s.a) * r, q.x, q.y, "rgba(255,255,255,.8)", 2); d.c.setLineDash([]); d.ring(q.x, q.y, r, "rgba(255,255,255,.9)", 1.8); if (q.hit) { const nx = (q.hit.x - q.x) / D2, ny = (q.hit.y - q.y) / D2, ok = legal(q.hit.n), cr = Math.cos(s.a) * -ny + Math.sin(s.a) * nx, dt2 = Math.cos(s.a) * nx + Math.sin(s.a) * ny; if (!ok) { d.line(q.x - 5, q.y - 5, q.x + 5, q.y + 5, P.tomato, 3); d.line(q.x + 5, q.y - 5, q.x - 5, q.y + 5, P.tomato, 3); } d.line(q.hit.x + nx * r, q.hit.y + ny * r, q.hit.x + nx * (r + 12 + 45 * dt2), q.hit.y + ny * (r + 12 + 45 * dt2), P.gold, 2.5); if (Math.abs(cr) > 0.08) d.line(q.x - ny * cr * r, q.y + nx * cr * r, q.x - ny * cr * 42, q.y + nx * cr * 42, "rgba(255,255,255,.55)", 2); } }
      bs.forEach((b) => b.on && paint(b.n, b.x, b.y)); if (ph === "place") d.ring(cue.x, cue.y, r + 6, free(cue.x, cue.y, cue) ? P.gold : P.tomato, 3);
      if (aim) stick(s.a, 4 + s.p * 48); else if (ph === "roll" && strike > 0) stick(cuA, (4 + cuP * 48) * clamp(strike / 0.12, 0, 1));
      [0, 1].forEach((i) => { const x = i ? W - 12 - 268 : 12, on = turn === i && ph !== "end"; d.rect(x, 6, 268, bar, on ? P.ink : "#d8c9a5", 7); if (on) d.rect(x, 6, 7, bar, P.gold, 3); d.text(NAME[i], x + 18, small ? 28 : 25, small ? 28 : 18, on ? P.cream : "#5b5342", "left"); if (grp[i] < 0) d.text("open table", small ? x + 18 : x + 256, small ? 66 : 25, small ? 25 : 15, on ? "#b9cac2" : "#5b5342", small ? "left" : "right"); else { const l = bs.filter((b) => b.on && kind(b.n) === grp[i]); (l.length ? l : bs.filter((b) => b.n === 8)).forEach((b, j) => small ? paint(b.n, x + 32 + j * 33, 67, 1.4) : paint(b.n, x + 128 + j * 20, 24, 0.84)); } });
      d.text("Power", W / 2, small ? 28 : 13, small ? 26 : 13, P.ink); meter(d, W / 2 - 58, small ? 58 : 24, 116, ph === "roll" ? cuP : s.p);
      if (ph === "end" && (wait -= dt) <= 0) g.over({ won: two || winner === 0, title: two ? `${NAME[winner]} wins` : winner ? "The computer wins" : "You win", detail: why });
    });
    const put = (p: Pt) => { if (ph === "place") { cue.x = clamp(p.x, L + r, R - r); cue.y = clamp(p.y, T + r, B - r); } }, drop = () => { if (ph === "place" && free(cue.x, cue.y, cue)) { ph = "aim"; g.sfx("tap"); g.msg("Drag back to aim, let go to shoot."); } };
    pointer(g, d, { down: put, move: put, up: drop }); g.onKey((q, e) => { if (q === "space" && !e?.repeat && ph === "place") g.after(0, drop); });
    g.msg("Drag back anywhere to aim, let go to shoot. Arrows and space work too.");
  },
};

export const games: Record<string, GameDef> = {
  "fruit-slice": fruitSlice, "whack-a-mole": whack, "piano-tiles": pianoTiles, "penalty-shootout": penalty,
  "basketball-shots": basket, "mini-golf": golf, "eight-ball-pool": pool,
};
