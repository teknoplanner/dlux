import { Bits, Draw, G, GameDef, P, between, btn, canvas, clamp, dirOf, h, pick, pointer, range, rnd, row, shuffle, tone } from "./shared.ts";

const TAU = Math.PI * 2;
const mod = (v: number, m: number) => ((v % m) + m) % m;
const angGap = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
const narrow = () => window.matchMedia("(max-width: 640px)").matches;
// Rising labels such as "+20".
class Floats {
  private l: { x: number; y: number; t: number; s: string; c: string; z: number }[] = [];
  add(x: number, y: number, s: string, c: string, z = 18) { if (this.l.length < 30) this.l.push({ x, y, t: 1, s, c, z }); }
  draw(d: Draw, dt: number) { for (const f of this.l) { f.t -= dt * 1.3; f.y -= 46 * dt; d.c.globalAlpha = clamp(f.t * 2, 0, 1); d.text(f.s, f.x, f.y, f.z, f.c); } d.c.globalAlpha = 1; this.l = this.l.filter((f) => f.t > 0); }
}

// ---------- Knife throw ----------
const knifeArt = (d: Draw, y: number, c: string) => {
  d.poly([0, y, 6, y + 13, 6, y + 42, -6, y + 42, -6, y + 8], "#d5dedb"); d.poly([0, y, 6, y + 13, 6, y + 42, 1, y + 42], "#a9b7b2");
  d.rect(-9, y + 41, 18, 5, "#c98f2c", 2); d.rect(-6, y + 46, 12, 32, c, 4); d.circle(0, y + 54, 1.8, P.cream); d.circle(0, y + 68, 1.8, P.cream);
};
const knife: GameDef = {
  best: "high", unit: "points", live: true,
  run(g) {
    const W = 420, H = 560, cx = W / 2, cy = 205, r = 84, d = canvas(g, W, H, "Spinning log with knives"), bits = new Bits(), fl = new Floats(), HOME = 440, LAND = cy + r - 22;
    let n = 0, t = 0, rot = 0, left = 0, need = 0, boss = false, spin = 0, dir = 1, shake = 0, stuck: { a: number; own: boolean }[] = [], apples: number[] = [], fly: number | null = null, queued = false, fail: { x: number; y: number; vx: number; vy: number; a: number; t: number } | null = null, broken = 0;
    const load = () => {
      n++; t = 0; rot = 0; boss = n % 5 === 0; dir = pick([-1, 1]); spin = boss ? 4 : n < 3 ? n - 1 : rnd(4); need = left = boss ? 9 + Math.min(4, n / 5) : 5 + Math.min(5, n >> 1); fly = null; queued = false; broken = 0;
      const slots = shuffle(range(14)).map((i) => (i / 14) * TAU), pre = n < 3 ? 0 : boss ? 2 : 1 + rnd(Math.min(4, 1 + (n >> 2))); stuck = slots.splice(0, pre).map((a) => ({ a, own: false })); apples = slots.splice(0, boss ? 3 : 1 + rnd(2));
      if (n > 1) g.msg(boss ? "Boss log. It changes direction, so wait for the gap." : `Stage ${n}`);
    };
    const speed = () => dir * (1 + Math.min(0.7, n * 0.03)) * [1.7, 2 + 0.8 * Math.sin(t * 1.4), 2.7 * Math.sin(t * 0.95 + 1), 0.35 + 2.7 * clamp(Math.sin(t * 2.1) * 2 + 0.7, 0, 1), 2.1 * Math.sin(t * 0.8 + 0.6) + 1.5 * Math.sin(t * 2.1)][spin];
    const fling = () => { if (fail || broken || !left) return; if (fly === null) { fly = HOME; tone(520, 0, 0.05); } else queued = true; };
    const land = () => {
      fly = null; const a = mod(Math.PI / 2 - rot, TAU);
      if (stuck.some((s) => angGap(s.a, a) < 0.155)) { fail = { x: cx, y: LAND + 10, vx: pick([-1, 1]) * 150, vy: 160, a: 0, t: 0.75 }; g.sfx("bad"); bits.burst(cx, cy + r + 30, P.gold, 14); return; }
      left--; stuck.push({ a, own: true }); shake = 1; g.add(1); g.sfx("hit"); bits.burst(cx, cy + r, "#d9a96c", 7, 110);
      const hit = apples.filter((q) => angGap(q, a) < 0.2); if (hit.length) { apples = apples.filter((q) => !hit.includes(q)); g.add(5); g.sfx("good"); bits.burst(cx, cy + r + 14, P.tomato, 16); fl.add(cx + 48, cy + r + 34, "+5", P.tomato, 24); }
      if (!left) { broken = 1; if (boss) { g.add(10); fl.add(cx, cy - 20, "+10 boss", P.tomato, 26); } g.sfx("win"); bits.burst(cx, cy, "#8b5e34", 34, 300); bits.burst(cx, cy, "#d9a96c", 24, 240); } else if (queued) { queued = false; fling(); }
    };
    load(); g.loop((dt) => {
      t += dt; shake = Math.max(0, shake - dt * 8); if (!fail && !broken) rot = mod(rot + speed() * dt, TAU);
      if (fly !== null) { fly -= 1750 * dt; if (fly <= LAND) land(); }
      if (fail) { fail.t -= dt; fail.vy += 900 * dt; fail.x += fail.vx * dt; fail.y += fail.vy * dt; fail.a += 11 * dt; if (fail.t <= 0) g.over({ won: false, title: "Blades clashed", detail: `Stage ${n}` }); }
      if (broken) { broken -= dt * 1.4; if (broken <= 0) load(); }
      d.clear("#3d5a50"); for (let i = 0; i < 7; i++) { d.rect(i * 62 - 6, 0, 58, H, i % 2 ? "#426156" : "#466659"); d.rect(i * 62 + 14, 60 + ((i * 97) % 260), 3, 70, "#3a554b", 1); } d.rect(0, H - 62, W, 62, "#7a5230"); d.rect(0, H - 62, W, 8, "#96683f");
      const y0 = cy - shake * 5, out = broken ? 1 - broken : 0;
      if (!broken) {
        for (const s of stuck) d.at(cx, y0, s.a + rot - Math.PI / 2, () => knifeArt(d, r - 22, s.own ? P.tomato : P.sea));
        for (const q of apples) d.at(cx, y0, q + rot - Math.PI / 2, () => { d.circle(-4, r + 12, 10, P.tomato); d.circle(4, r + 12, 10, P.tomato); d.circle(-5, r + 9, 3, "#f3a08d"); d.line(0, r + 20, 2, r + 28, "#5b3a29", 3); d.poly([2, r + 25, 12, r + 24, 8, r + 31], P.leaf); });
        d.circle(cx, y0, r, boss ? "#4a2f22" : "#6f4527"); d.circle(cx, y0, r - 9, boss ? "#a8683c" : "#d9a96c"); for (const [k, q] of [[62, 3], [46, 2.5], [30, 3], [14, 2.5]]) d.ring(cx, y0, k, boss ? "#8a5230" : "#bd8a50", q);
        d.at(cx, y0, rot, () => { d.poly([4, -2, r - 14, -5, r - 14, 4], boss ? "#6d3f26" : "#a87440"); d.poly([-10, 4, -52, 34, -49, 39], boss ? "#6d3f26" : "#a87440"); if (boss) { for (const i of range(8)) { const a = (i / 8) * TAU + 0.2; d.circle(Math.cos(a) * (r - 14), Math.sin(a) * (r - 14), 5, "#c9d3cc"); } } }); if (boss) { for (const q of [-1, 1]) { d.poly([cx + q * 40, y0 - 30, cx + q * 9, y0 - 14, cx + q * 14, y0 - 4, cx + q * 34, y0 - 8], P.cream); d.circle(cx + q * 21, y0 - 13, 4, P.ink); } d.poly([-34, 14, -22, 20, -14, 15, -5, 21, 5, 15, 14, 21, 22, 15, 34, 14, 24, 34, 0, 40, -24, 34].map((q, i) => q + (i % 2 ? y0 : cx)), P.ink); }
      } else for (const i of range(4)) { const a = rot + (i * TAU) / 4 + 0.78, q = out * 190; d.c.globalAlpha = broken; d.at(cx + Math.cos(a) * q, cy + Math.sin(a) * q + out * out * 210, rot + out * (i % 2 ? 4 : -4) + (i * TAU) / 4, () => { for (const [k, q] of [[r, boss ? "#4a2f22" : "#6f4527"], [r - 9, boss ? "#a8683c" : "#d9a96c"]] as const) { d.c.fillStyle = q; d.c.beginPath(); d.c.moveTo(0, 0); d.c.arc(0, 0, k, 0, TAU / 4); d.c.fill(); } for (const k of [30, 46, 62]) d.ring(0, 0, k, boss ? "#8a5230" : "#bd8a50", 2.5, 0, TAU / 4); }); d.c.globalAlpha = 1; }
      if (fail) d.at(fail.x, fail.y, fail.a, () => knifeArt(d, -40, P.tomato)); else if (fly !== null) d.at(cx, 0, 0, () => knifeArt(d, fly!, P.tomato)); if (left > (fly !== null ? 1 : 0) && (fly === null || fly < HOME - 84) && !fail && !broken) d.at(cx, 0, 0, () => knifeArt(d, HOME, P.tomato));
      for (const i of range(need)) d.at(26, H - 88 - i * 19, Math.PI / 2, () => { const c = i < left ? P.cream : "#2f463e"; d.poly([0, -14, 4, -8, 4, 3, -4, 3, -4, -8], c); d.rect(-3, 4, 6, 10, c, 2); });
      d.text(`Stage ${n}`, W / 2, 34, 22, P.cream); for (const i of range(5)) { const x = W / 2 + (i - 2) * 22, on = i < (n - 1) % 5, now = i === (n - 1) % 5; d.circle(x, 62, i === 4 ? 7 : 5, on || now ? P.gold : "#2f463e"); if (now) d.ring(x, 62, i === 4 ? 10 : 8, P.cream, 2); }
      bits.draw(d, dt); fl.draw(d, dt);
    });
    pointer(g, d, { down: fling }); g.onKey((k, e) => { if (["space", "up", "enter"].includes(k) && !e?.repeat) fling(); }); g.score(0); g.msg("Tap or press space to throw. Do not hit another knife.");
  },
};

// ---------- Color gate ----------
const GATE = [P.tomato, P.gold, "#3fae7c", P.sky];
// Every colour owns a shape too: dot, triangle, square, plus.
const mark = (d: Draw, k: number, x: number, y: number, s: number, c: string) => { if (k === 0) d.circle(x, y, s * 0.8, c); else if (k === 1) d.poly([x, y - s, x + s, y + s * 0.8, x - s, y + s * 0.8], c); else if (k === 2) d.rect(x - s * 0.75, y - s * 0.75, s * 1.5, s * 1.5, c); else { d.rect(x - s, y - s * 0.32, s * 2, s * 0.64, c); d.rect(x - s * 0.32, y - s, s * 0.64, s * 2, c); } };
const gate: GameDef = {
  best: "high", unit: "gates", live: true,
  run(g) {
    const W = 400, H = 560, bx = W / 2, R0 = 11, d = canvas(g, W, H, "Ball climbing through colored gates"), bits = new Bits(), dark = "#1d2c28", floor = 470;
    type Ob = { k: "ring" | "bar" | "cross" | "twin"; y: number; half: number; v: number; a: number; done: boolean; sw: boolean };
    let y = floor - R0, v = 0, cam = 0, col = 0, dead = 0, topY = floor, last = "", t = 0, obs: Ob[] = [];
    const more = () => { while (topY > cam - 260) { const i = obs.length ? obs.length + g.points : 0, hard = Math.min(1, i / 28), opts = (i < 2 ? ["ring"] : i < 4 ? ["ring", "bar"] : ["ring", "bar", "cross", "twin"]).filter((k) => k !== last || i < 2), k = pick(opts) as Ob["k"], half = { ring: 92, bar: 11, cross: 88, twin: 66 }[k], cy = topY - 145 - half; last = k; obs.push({ k, y: cy, half, v: pick([-1, 1]) * (1.15 + hard * 1.05) * (k === "cross" ? 1.05 : 1), a: Math.random() * TAU, done: false, sw: false }); topY = cy - half; } };
    // Colour touching the ball at height py, or -1.
    const touch = (o: Ob, py: number): number => {
      const dy = py - o.y, reach = 9 + R0 * 0.75;
      if (o.k === "ring") return Math.abs(Math.abs(dy) - o.half + 9) < reach ? Math.floor(mod((dy > 0 ? 0.25 : 0.75) * TAU - o.a, TAU) / (TAU / 4)) : -1;
      if (o.k === "bar" || o.k === "twin") { for (const [q, s] of o.k === "bar" ? [[0, 1]] : [[-55, 1], [55, -1]]) if (Math.abs(dy - q) < reach) return Math.floor(mod(bx - o.a * s * 64, W) / 100); return -1; }
      const X = bx - (bx - 66); for (const i of range(4)) { const a = o.a + (i * TAU) / 4, ux = Math.cos(a), uy = Math.sin(a), along = X * ux + dy * uy; if (along > 4 && along < 90 && Math.abs(-X * uy + dy * ux) < reach) return i; } return -1;
    };
    const hop = () => { if (dead) return; v = -318; tone(400 + col * 40, 0, 0.06, "sine"); }, die = () => { dead = 0.6; g.sfx("bad"); for (const c of GATE) bits.burst(bx, y - cam, c, 9, 260); };
    more(); g.loop((dt) => {
      t += dt; if (dead) { dead -= dt; if (dead <= 0) { dead = 0.001; g.over({ won: false, title: "Wrong color", detail: `${g.points} gates` }); } } else { v = Math.min(v + 930 * dt, 520); y += v * dt; if (y > floor - R0) { y = floor - R0; v = 0; } if (y - cam > H + 14) die(); }
      if (y < cam + H * 0.52) cam = y - H * 0.52; more();
      for (const o of obs) { o.a += o.v * dt; if (dead || !dt) continue; const k = touch(o, y); if (k >= 0 && k !== col) { die(); break; } if (!o.done && y < o.y - o.half - 16) { o.done = true; g.add(1); g.sfx("pop"); } if (!o.sw && y < o.y - o.half - 62) { o.sw = true; col = pick(range(4).filter((c) => c !== col)); bits.burst(bx, y - cam, GATE[col], 12, 130); g.sfx("good"); } } obs = obs.filter((o) => o.y - cam < H + 200);
      d.clear(dark); for (const i of range(9)) { const Y = mod(i * 80 - cam * 0.35, 720) - 60; d.rect(i % 2 ? 22 : W - 34, Y, 12, 44, "#263a34", 6); } d.rect(0, floor - cam, W, 400, "#2f463e"); d.rect(0, floor - cam, W, 6, "#49685d");
      for (const o of obs) {
        const Y = o.y - cam; if (Y < -130 || Y > H + 130) continue;
        if (o.k === "ring") for (const i of range(4)) { const a = o.a + (i * TAU) / 4; d.c.lineCap = "butt"; d.ring(bx, Y, o.half - 9, GATE[i], 20, a + 0.015, a + TAU / 4 - 0.015); for (const q of [0.25, 0.75]) { const b = a + (q * TAU) / 4; mark(d, i, bx + Math.cos(b) * (o.half - 9), Y + Math.sin(b) * (o.half - 9), 5.5, dark); } }
        else if (o.k === "cross") { for (const i of range(4)) { const a = o.a + (i * TAU) / 4, X = bx - 66; d.line(X + Math.cos(a) * 14, Y + Math.sin(a) * 14, X + Math.cos(a) * 80, Y + Math.sin(a) * 80, GATE[i], 20); for (const q of [38, 74]) mark(d, i, X + Math.cos(a) * q, Y + Math.sin(a) * q, 5.5, dark); } d.circle(bx - 66, Y, 13, P.cream); d.circle(bx - 66, Y, 5, dark); }
        else for (const [q, s] of o.k === "bar" ? [[0, 1]] : [[-55, 1], [55, -1]]) for (const i of range(5)) { const x = mod(i * 100 + o.a * s * 64, 500) - 100, c = mod(Math.round((x - o.a * s * 64) / 100), 4); d.rect(x + 1, Y + q - 10, 98, 20, GATE[c], 3); for (const m of [25, 75]) mark(d, c, x + m, Y + q, 5.5, dark); }
        if (!o.sw) { const sy = Y - o.half - 73; for (const i of range(4)) { const a = t * 1.5 + (i * TAU) / 4; d.c.beginPath(); d.c.moveTo(bx, sy); d.c.arc(bx, sy, 13, a, a + TAU / 4); d.c.fillStyle = GATE[i]; d.c.fill(); } d.circle(bx, sy, 5, dark); }
      }
      if (!dead) { d.circle(bx, y - cam, R0 + 2, dark); d.circle(bx, y - cam, R0, GATE[col]); mark(d, col, bx, y - cam, 5.5, dark); } bits.draw(d, dt); d.rect(16, 18, 32 + String(g.points).length * 20, 44, "#2f463e", 10); d.text(g.points, 32, 42, 32, P.cream, "left");
      d.circle(W - 40, 40, 17, GATE[col]); mark(d, col, W - 40, 40, 9, dark);
    });
    pointer(g, d, { down: hop }); g.onKey((k, e) => { if (["space", "up", "enter"].includes(k) && !e?.repeat) hop(); }); g.score(0); g.msg("Tap or press space to hop. Pass only through your own color and shape.");
  },
};

// ---------- Cave copter ----------
const copter: GameDef = {
  best: "high", unit: "meters", live: true,
  run(g) {
    const slim = narrow(), W = slim ? 520 : 640, H = 380, hx = slim ? 100 : 140, seg = 40, d = canvas(g, W, H, "Helicopter in a cave"), bits = new Bits(); type C = { a: number; b: number };
    let y = 180, v = 0, x = 0, t = 0, dead = 0, first = 0, slope = 0, nextOb = 900; const cs: C[] = [], puff: { x: number; y: number; t: number }[] = []; let obs: { x: number; y: number; h: number; up: boolean }[] = [];
    const wallAt = (wx: number): C => { const i = clamp(Math.floor(wx / seg) - first, 0, cs.length - 2), f = wx / seg - first - i; return { a: cs[i].a + (cs[i + 1].a - cs[i].a) * f, b: cs[i].b + (cs[i + 1].b - cs[i].b) * f }; };
    const more = () => {
      while ((first + cs.length) * seg < x + W + 200) { const i = first + cs.length, far = Math.min(1, (i * seg) / 26000), gap = 270 - 118 * far, l = cs[cs.length - 1], mid = l ? (l.a + l.b) / 2 : 185; if (i % 3 === 0) slope = between(-1, 1) * (6 + 12 * far); if (mid < gap / 2 + 26) slope = Math.abs(slope); if (mid > H - gap / 2 - 26) slope = -Math.abs(slope); const m = i < 12 ? 185 : clamp(mid + slope, gap / 2 + 14, H - gap / 2 - 14), j = i < 12 ? 0 : 9; cs.push({ a: m - gap / 2 + between(-j, j), b: m + gap / 2 + between(-j, j) }); }
      while (nextOb < x + W + 60) { const w = wallAt(nextOb), room = w.b - w.a, hh = Math.min(room - 104, between(46, 110)), up = Math.random() < 0.5; if (hh > 22) obs.push({ x: nextOb, h: hh, y: up ? w.a : w.b, up }); nextOb += between(330, 470) + Math.min(120, x / 200); }
      while ((first + 2) * seg < x - 40) { cs.shift(); first++; } obs = obs.filter((o) => o.x > x - 60);
    };
    const crash = () => { dead = 0.7; g.sfx("bad"); bits.burst(hx, y, P.tomato, 22, 240); bits.burst(hx, y, P.stone, 16, 180); };
    more(); g.loop((dt) => {
      t += dt; const sp = 205 + Math.min(200, x / 170), up = g.held.has("space") || g.held.has("up") || g.held.has("w") || g.held.has("hold");
      if (dead) { dead -= dt; if (dead <= 0) { dead = 0.001; g.over({ won: false, title: "Rotor down", detail: `${g.points} meters into the cave` }); } } else {
        v = clamp(v + (up ? -720 : 640) * dt, -270, 290); y += v * dt; x += sp * dt; const m = Math.floor(x / 20); if (m > g.points) g.score(m); more(); if (up && Math.random() < dt * 14) puff.push({ x: x + hx - 30, y: y + 2, t: 1 });
        const spike = (o: { x: number; y: number; h: number; up: boolean }, px: number, py: number) => { const q = 1 - Math.abs(px - o.x) / 25; return q > 0 && (o.up ? py < o.y + o.h * q : py > o.y - o.h * q); };
        const pts = [[-26, -5], [-10, -13], [10, -13], [19, 0], [10, 11], [-10, 11]]; if (dt && pts.some(([a, b]) => { const w = wallAt(x + hx + a); return y + b < w.a || y + b > w.b || obs.some((o) => spike(o, x + hx + a, y + b)); })) crash();
      }
      d.clear("#d8b78a"); for (const l of [0, 1]) for (const i of range(9)) { const q = mod(i * 104 - x * (0.18 + l * 0.2), 936) - 130, k = (i * 53 + l * 31) % 70; d.poly([q, 0, q + 120, 0, q + 74, 60 + k, q + 48, 70 + k], l ? "#cba878" : "#d1b081"); d.poly([q + 30, H, q + 160, H, q + 104, H - 56 - k, q + 80, H - 64 - k], l ? "#cba878" : "#d1b081"); }
      const top: number[] = [], bot: number[] = []; cs.forEach((c, i) => { const X = (first + i) * seg - x; top.push(X, c.a); bot.push(X, c.b); }); const L = top[0], Rr = top[top.length - 2];
      for (const o of obs) { const X = o.x - x, s = o.up ? 1 : -1; d.poly([X - 26, o.y - s * 14, X + 26, o.y - s * 14, X + 4, o.y + s * o.h, X - 3, o.y + s * o.h], "#8c5f3c"); d.poly([X + 4, o.y - s * 14, X + 26, o.y - s * 14, X + 4, o.y + s * o.h], "#6f4527"); }
      d.poly([L, -20, ...top, Rr, -20], "#4a3024"); d.poly([L, H + 20, ...bot, Rr, H + 20], "#4a3024");
      for (let i = 0; i < top.length - 2; i += 2) { d.line(top[i], top[i + 1], top[i + 2], top[i + 3], "#7a5236", 7); d.line(bot[i], bot[i + 1], bot[i + 2], bot[i + 3], i % 8 ? "#7a5236" : "#8b9a4a", 7); const k = ((first + i / 2) * 37) % 23; d.rect(top[i] + k, top[i + 1] - 26 - k, 12, 6, "#5d3e2e", 3); d.rect(bot[i] + k, bot[i + 1] + 20 + k, 14, 6, "#5d3e2e", 3); }
      for (const p of puff) { p.t -= dt * 1.6; d.circle(p.x - x, p.y, 4 + (1 - p.t) * 6, `rgba(251,243,225,${clamp(p.t * 0.7, 0, 1)})`); } while (puff[0]?.t <= 0) puff.shift();
      if (!dead) d.at(hx, y, clamp(v / 900, -0.25, 0.25), () => { d.poly([-10, -5, -34, -7, -34, -2, -10, 6], "#b93f28"); d.poly([-34, -16, -28, -5, -36, 2], P.tomato); d.at(-34, -6, t * 30, () => d.rect(-8, -1.5, 16, 3, P.cream, 1)); d.line(-10, 17, 12, 17, "#4b3528", 3); d.line(-5, 10, -7, 17, "#4b3528", 3); d.line(7, 10, 9, 17, "#4b3528", 3); const c = d.c; c.fillStyle = P.tomato; c.beginPath(); c.ellipse(1, 0, 19, 13, 0, 0, 7); c.fill(); c.fillStyle = "#d6ecf2"; c.beginPath(); c.moveTo(4, -11); c.quadraticCurveTo(18, -8, 19, 1); c.lineTo(4, 1); c.fill(); d.rect(-12, 4, 22, 3, P.gold, 1); d.rect(-1, -19, 4, 8, "#4b3528"); const w = 30 * Math.abs(Math.cos(t * 26)) + 4; d.rect(1 - w, -21, w * 2, 3.5, "#4b3528", 2); });
      bits.draw(d, dt); d.rect(14, 12, 104, 30, "#2b1c15", 8); d.text(`${g.points} m`, 66, 28, 18, P.cream);
    });
    pointer(g, d, { down: () => g.held.add("hold"), up: () => g.held.delete("hold") }); g.score(0); g.msg("Hold space, up or the screen to rise. Let go to sink.");
  },
};

// ---------- Tower defense ----------
const TW = [
  { n: "Arrow", cost: 50, dmg: 9, rate: 1.7, range: 105, splash: 0, c: P.leaf, tip: "Fast and cheap. Weak against armor." },
  { n: "Cannon", cost: 90, dmg: 19, rate: 0.75, range: 105, splash: 48, c: P.tomato, tip: "Hits a group. Best at bends." },
  { n: "Frost", cost: 70, dmg: 4, rate: 1, range: 92, splash: 40, c: P.sky, tip: "Slows a group. Put it near other towers." },
  { n: "Ballista", cost: 130, dmg: 52, rate: 0.52, range: 175, splash: 0, c: P.plum, tip: "Long range. Ignores armor." },
];
const FOE = {
  grub: { n: "grubs", hp: 26, sp: 50, gold: 5, armor: 0, r: 10, hurt: 1, gap: 0.8 },
  runner: { n: "runners", hp: 20, sp: 96, gold: 5, armor: 0, r: 9, hurt: 1, gap: 0.5 },
  beetle: { n: "armored beetles", hp: 46, sp: 44, gold: 9, armor: 6, r: 12, hurt: 1, gap: 1 },
  brute: { n: "brutes", hp: 165, sp: 34, gold: 17, armor: 2, r: 16, hurt: 2, gap: 1.6 },
  boss: { n: "a boss", hp: 1000, sp: 27, gold: 110, armor: 3, r: 23, hurt: 8, gap: 3 },
};
type FoeK = keyof typeof FOE;
const LAST = 20;
const waveOf = (n: number): [FoeK, number][] => {
  const w: [FoeK, number][] = [["grub", 6 + Math.floor(n * 0.7)]];
  if (n >= 3 && n % 3 !== 1) w.push(["runner", 4 + Math.floor(n * 0.6)]); if (n >= 5 && n % 2) w.push(["beetle", 2 + Math.floor(n * 0.5)]); if (n >= 7 && n % 4 > 1) w.push(["brute", 1 + Math.floor(n / 4)]); if (n % 10 === 0) w.push(["boss", n / 10]);
  return w;
};
const MAPS: Record<string, { path: number[][]; deco: number[][]; g: [string, string]; road: string; edge: string }> = {
  Canyon: { path: [[-1, 8], [13, 8], [13, 5], [2, 5], [2, 1], [16, 1]], deco: [[0, 0], [15, 9], [5, 3], [0, 4], [15, 6], [10, 3], [7, 9]], g: ["#e8c793", "#e3bf87"], road: "#c98f5a", edge: "#b0753f" },
  Meadow: { path: [[-1, 1], [3, 1], [3, 7], [7, 7], [7, 2], [11, 2], [11, 7], [16, 7]], deco: [[0, 4], [5, 0], [15, 1], [1, 9], [14, 9], [9, 9], [13, 3]], g: ["#b9d892", "#b1d188"], road: "#e3c795", edge: "#c7a56c" },
  Coast: { path: [[-1, 5], [4, 5], [4, 2], [9, 2], [9, 7], [16, 7]], deco: [[1, 1], [6, 8], [12, 1], [14, 4], [2, 8], [7, 0]], g: ["#a8d3c0", "#9fcbb7"], road: "#efdcae", edge: "#cdb47c" },
};
const towerArt = (d: Draw, k: number, lvl: number, a: number, kick = 0) => {
  d.circle(0, 3, 16, "rgba(23,33,31,.22)"); d.circle(0, 0, 15.5, "#6d7873"); d.circle(0, -1, 13, "#a3aea8");
  if (k === 2) { d.circle(0, -1, 9, "#3d8fae"); for (const i of range(3)) d.at(0, -1, a * 0.3 + (i * Math.PI) / 3, () => d.rect(-9, -1.5, 18, 3, P.white, 1)); d.circle(0, -1, 3.5, P.white); } else d.at(0, -1, a, () => {
    if (k === 0) { d.circle(0, 0, 8, "#237a55"); d.ring(1 - kick * 3, 0, 9, "#7a5230", 3.4, -1.25, 1.25); d.line(-6 - kick * 4, 0, 13 - kick * 4, 0, P.cream, 2.4); d.poly([17 - kick * 4, 0, 11 - kick * 4, 4, 11 - kick * 4, -4], P.cream); }
    if (k === 1) { d.circle(-2, 0, 9.5, "#b93f28"); d.rect(-3 - kick * 4, -5.5, 20, 11, "#3a4643", 3); d.rect(12 - kick * 4, -7, 5, 14, "#26302d", 2); d.circle(-3, 0, 3.4, P.gold); }
    if (k === 3) { d.rect(-12, -4.5, 25, 9, "#5e2c52", 3); d.line(5, -14, 11, 0, "#c9a267", 4); d.line(5, 14, 11, 0, "#c9a267", 4); d.line(-10 - kick * 5, 0, 18 - kick * 5, 0, P.cream, 3); d.poly([24 - kick * 5, 0, 15 - kick * 5, 4.5, 15 - kick * 5, -4.5], P.gold); }
  });
  for (const i of range(lvl)) { d.circle((i - (lvl - 1) / 2) * 8, 15, 3.8, P.ink); d.circle((i - (lvl - 1) / 2) * 8, 15, 2.5, P.gold); }
};
const foeArt = (d: Draw, k: FoeK, t: number, a: number, slow: boolean) => {
  const r = FOE[k].r, w = Math.sin(t * 9); d.circle(0, r * 0.55, r * 0.95, "rgba(23,33,31,.18)");
  d.at(0, 0, a, () => {
    if (k === "grub") { for (const i of [2, 1, 0]) d.circle(-i * 7 + 5, Math.sin(t * 9 + i) * 1.6, 8.5 - i * 1.4, i % 2 ? "#7ea33a" : "#94bb48"); d.circle(9, -3, 2, P.ink); d.circle(9, 3, 2, P.ink); }
    else if (k === "runner") { d.line(-4, -7 + w * 3, 4, -7 - w * 3, "#a8501c", 3); d.line(-4, 7 - w * 3, 4, 7 + w * 3, "#a8501c", 3); d.poly([13, 0, 0, 7, -11, 4, -11, -4, 0, -7], "#f07f2e"); d.line(-11, 0, -18, w * 3, "#a8501c", 2.5); d.circle(6, -2.6, 1.8, P.ink); d.circle(6, 2.6, 1.8, P.ink); }
    else if (k === "beetle") { for (const i of [-6, 0, 6]) d.line(i + w * 2, -14, i - w * 2, 14, "#26302d", 2.5); d.circle(9, 0, 6, "#26302d"); d.circle(-1, 0, 11.5, "#3f6f8f"); d.line(-12, 0, 9, 0, "#26302d", 2); d.circle(-3, -5, 2.4, "#8fc1da"); d.circle(-3, 5, 2.4, "#8fc1da"); }
    else { const c = k === "boss" ? "#c8432a" : "#80406f", q = k === "boss" ? "#8f2a18" : "#5e2c52", s = r / 16; d.circle(6 * s + w * 2, -13 * s, 5 * s, q); d.circle(6 * s - w * 2, 13 * s, 5 * s, q); d.circle(0, 0, r, c); d.circle(-3 * s, 0, r * 0.62, q); d.poly([8 * s, -9 * s, 19 * s, -11 * s, 11 * s, -4 * s], P.cream); d.poly([8 * s, 9 * s, 19 * s, 11 * s, 11 * s, 4 * s], P.cream); d.circle(10 * s, -4 * s, 2.4 * s, P.white); d.circle(10 * s, 4 * s, 2.4 * s, P.white); if (k === "boss") { d.circle(-3, 0, 10, P.gold); for (const i of range(5)) d.circle(-3 + Math.cos(i * 1.257) * 10, Math.sin(i * 1.257) * 10, 3.6, P.gold); d.circle(-3, 0, 5, q); } }
  });
  if (slow) d.ring(0, 0, r + 2, "#e4f5fa", 2.5);
};
const icon = (paint: (d: Draw) => void) => { const el = h("canvas.gx-a3-icon", { width: 88, height: 88, "aria-hidden": "true" }) as HTMLCanvasElement, c = el.getContext("2d")!; c.scale(2, 2); c.translate(22, 22); paint(new Draw(c, 44, 44, el)); return el; };
const defense: GameDef = {
  modes: ["Canyon", "Meadow", "Coast"], best: "high", unit: "waves", live: true,
  run(g) {
    const u = 40, C = 16, R = 10, top = 34, W = C * u, H = R * u + top, d = canvas(g, W, H, "Tower defense field"), bits = new Bits(), fl = new Floats(), M = MAPS[g.mode] ?? MAPS.Meadow;
    type Foe = { k: FoeK; hp: number; max: number; at: number; x: number; y: number; a: number; slow: number; f: number }; type Tw = { k: number; c: number; r: number; lvl: number; cd: number; a: number; kick: number; paid: number }; type Shot = { x: number; y: number; t: Foe; k: number; dmg: number; lvl: number; gone: boolean };
    const road = new Set<number>(), segs: { x: number; y: number; dx: number; dy: number; len: number; from: number }[] = []; let total = 0;
    M.path.slice(1).forEach(([bx, by], i) => { const [ax, ay] = M.path[i], len = Math.abs(bx - ax) + Math.abs(by - ay), dx = Math.sign(bx - ax), dy = Math.sign(by - ay); segs.push({ x: ax, y: ay, dx, dy, len: len * u, from: total }); total += len * u; for (const q of range(len + 1)) { const X = ax + dx * q, Y = ay + dy * q; if (X >= 0 && X < C) road.add(Y * C + X); } }); const deco = new Set(M.deco.map(([x, y]) => y * C + x));
    let cash = 170, lives = 15, wave = 0, tool = 0, sel: Tw | null = null, cur = { c: 5, r: 4 }, show = false, fast = false, t = 0, queue: { k: FoeK; at: number }[] = [], qt = 0, busy = false, foes: Foe[] = [], shots: Shot[] = [], blasts: { x: number; y: number; r: number; t: number; c: string }[] = []; const tws: Tw[] = [];
    const dmg = (w: Tw) => TW[w.k].dmg * 1.75 ** (w.lvl - 1), reach = (k: number, l: number) => TW[k].range + (l - 1) * 12, upCost = (w: Tw) => Math.round((TW[w.k].cost * (w.lvl === 1 ? 0.9 : 1.5)) / 5) * 5, value = (w: Tw) => Math.floor(w.paid * 0.7), at = (c: number, r: number) => tws.find((w) => w.c === c && w.r === r) ?? null, X = (c: number) => (c + 0.5) * u, Y = (r: number) => top + (r + 0.5) * u;
    const place = (f: Foe) => { const s = segs.find((q) => f.at < q.from + q.len) ?? segs[segs.length - 1], q = f.at - s.from; f.x = X(s.x) + s.dx * q; f.y = Y(s.y) + s.dy * q; const to = Math.atan2(s.dy, s.dx); f.a += Math.atan2(Math.sin(to - f.a), Math.cos(to - f.a)) * 0.2; };
    const picks = TW.map((q, i) => h("button.gx-btn.gx-a3-pick", { "aria-pressed": "false", title: q.tip, onclick: () => choose(i) }, icon((e) => towerArt(e, i, 0, -0.6)), h("span", {}, h("b", {}, q.n), h("small", {}, `${q.cost} coins`))));
    const start = btn("Start wave 1", () => go()), speed = btn("Speed x1", () => { fast = !fast; ui(); }), up = btn("Upgrade", () => upgrade()), sell = btn("Sell", () => drop()), info = h("p.gx-a3-info", { "aria-live": "polite" });
    g.el.append(h("div.gx-a3-td", {}, d.el, h("div.gx-a3-panel", {}, h("div.gx-a3-shop", { role: "group", "aria-label": "Towers" }, ...picks), row(start, speed, up, sell), info)));
    const off = (b: HTMLElement, v: boolean) => { b.setAttribute("aria-disabled", String(v)); b.classList.toggle("gx-a3-off", v); };
    const ui = () => {
      picks.forEach((b, i) => { b.setAttribute("aria-pressed", String(!sel && tool === i)); b.classList.toggle("gx-a3-on", !sel && tool === i); b.classList.toggle("gx-a3-off", cash < TW[i].cost); });
      start.textContent = busy ? "Running" : `Start wave ${wave + 1}`; off(start, busy); speed.textContent = fast ? "Speed x2" : "Speed x1"; speed.setAttribute("aria-pressed", String(fast));
      up.textContent = sel ? (sel.lvl < 3 ? `Upgrade ${upCost(sel)}` : "Top level") : "Upgrade"; off(up, !sel || sel.lvl > 2 || cash < upCost(sel)); sell.textContent = sel ? `Sell ${value(sel)}` : "Sell"; off(sell, !sel);
      info.textContent = sel ? `${TW[sel.k].n}, level ${sel.lvl}. Damage ${Math.round(dmg(sel))}, range ${reach(sel.k, sel.lvl)}.` : `${TW[tool].n}: ${TW[tool].tip}`;
    };
    const focus = () => d.el.focus({ preventScroll: true }), choose = (i: number) => { tool = i; sel = null; ui(); focus(); };
    const next = () => { if (wave < LAST) g.msg(`Wave ${wave + 1} of ${LAST}: ${waveOf(wave + 1).map(([k, n]) => (k === "boss" && n > 1 ? "two bosses" : FOE[k].n)).join(", ")}.`); };
    const go = () => { if (busy || g.ended) return; wave++; busy = true; qt = 0; let q = 0; queue = waveOf(wave).flatMap(([k, n]) => range(n).map(() => ({ k, at: (q += FOE[k].gap) }))); g.sfx("good"); ui(); };
    const upgrade = () => { if (!sel || sel.lvl > 2 || g.ended) return; const c = upCost(sel); if (cash < c) return g.msg("Not enough coins to upgrade."); cash -= c; sel.paid += c; sel.lvl++; bits.burst(X(sel.c), Y(sel.r), P.gold, 14); g.sfx("good"); ui(); };
    const drop = () => { if (!sel || g.ended) return; cash += value(sel); bits.burst(X(sel.c), Y(sel.r), P.stone, 12); tws.splice(tws.indexOf(sel), 1); sel = null; g.sfx("pop"); ui(); };
    const act = (c: number, r: number) => { if (c < 0 || r < 0 || c >= C || r >= R) return; cur = { c, r }; const w = at(c, r), i = r * C + c; if (w) { sel = sel === w ? null : w; g.sfx("tap"); return ui(); } if (sel) { sel = null; return ui(); } if (road.has(i) || deco.has(i)) return g.msg("Build on open ground, beside the road."); if (cash < TW[tool].cost) { g.sfx("bad"); return g.msg("Not enough coins for that tower."); } cash -= TW[tool].cost; tws.push({ k: tool, c, r, lvl: 1, cd: 0, a: 0, kick: 0, paid: TW[tool].cost }); bits.burst(X(c), Y(r) + 8, "#c7a56c", 10, 90); g.sfx("hit"); next(); ui(); };
    const harm = (f: Foe, n: number, pierce: boolean) => { if (f.hp <= 0) return; f.hp -= pierce ? n : Math.max(n * 0.25, n - FOE[f.k].armor); if (f.hp <= 0) { cash += FOE[f.k].gold; fl.add(f.x, f.y - 8, `+${FOE[f.k].gold}`, P.ink, 13); bits.burst(f.x, f.y, f.k === "grub" ? "#94bb48" : f.k === "runner" ? "#f07f2e" : f.k === "beetle" ? "#3f6f8f" : P.plum, f.k === "boss" ? 40 : 8, 120); tone(260, 0, 0.05); ui(); } };
    const boom = (s: Shot) => { const q = TW[s.k], { x, y } = s.t; if (q.splash) { const r = q.splash + s.lvl * 4; blasts.push({ x, y, r, t: 1, c: s.k === 2 ? "#e4f5fa" : "#f6c667" }); for (const f of foes) if (Math.hypot(f.x - x, f.y - y) < r + FOE[f.k].r * 0.5) { harm(f, s.dmg, false); if (s.k === 2) { f.slow = 1.3 + s.lvl * 0.3; f.f = f.k === "boss" ? 0.75 : 0.62 - s.lvl * 0.07; } } } else harm(s.t, s.dmg, s.k === 3); };
    const sim = (dt: number) => {
      t += dt; if (busy) { qt += dt; while (queue.length && queue[0].at < qt) { const { k } = queue.shift()!, hp = FOE[k].hp * 1.17 ** (wave - 1) * (k === "boss" ? 0.62 : 1), f: Foe = { k, hp, max: hp, at: 0, x: 0, y: 0, a: 0, slow: 0, f: 1 }; place(f); foes.push(f); } }
      for (const f of foes) { f.slow -= dt; f.at += FOE[f.k].sp * (f.slow > 0 ? f.f : 1) * dt; place(f); if (f.at >= total) { f.hp = -1; lives = Math.max(0, lives - FOE[f.k].hurt); g.sfx("bad"); fl.add(W - 36, f.y - 14, `-${FOE[f.k].hurt}`, P.tomato, 22); if (!lives) return g.over({ won: false, title: "The gate has fallen", detail: `You held ${wave - 1} of ${LAST} waves` }); } } foes = foes.filter((f) => f.hp > 0);
      for (const w of tws) { w.cd -= dt; w.kick = Math.max(0, w.kick - dt * 6); if (w.k === 2) w.a += dt; let best: Foe | null = null; const rr = reach(w.k, w.lvl); for (const f of foes) if (Math.hypot(f.x - X(w.c), f.y - Y(w.r)) < rr && (!best || f.at > best.at)) best = f; if (!best) continue; if (w.k !== 2) w.a = Math.atan2(best.y - Y(w.r), best.x - X(w.c)); if (w.cd <= 0) { w.cd = 1 / TW[w.k].rate; w.kick = 1; shots.push({ x: X(w.c), y: Y(w.r), t: best, k: w.k, dmg: dmg(w), lvl: w.lvl, gone: false }); } }
      for (const s of shots) { const q = Math.hypot(s.t.x - s.x, s.t.y - s.y), st = [430, 300, 330, 640][s.k] * dt; if (q <= st) { s.gone = true; boom(s); } else { s.x += ((s.t.x - s.x) / q) * st; s.y += ((s.t.y - s.y) / q) * st; } } shots = shots.filter((s) => !s.gone); foes = foes.filter((f) => f.hp > 0);
      if (busy && !queue.length && !foes.length) { busy = false; shots = []; cash += 18 + wave * 3; g.score(wave); if (wave === LAST) return g.over({ won: true, title: "The gate stands", detail: `All ${LAST} waves held with ${lives} lives left` }); g.sfx("win"); next(); ui(); }
    };
    g.loop((dt) => {
      if (dt) { sim(dt); if (fast && !g.ended) sim(dt); }
      for (const i of range(C * R)) { const c = i % C, r = (i / C) | 0; d.rect(c * u, top + r * u, u + 0.5, u + 0.5, M.g[(c + r) % 2]); }
      const trace = (lw: number, col: string) => { const c = d.c; c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = "round"; c.lineCap = "butt"; c.beginPath(); M.path.forEach(([a, b]) => c.lineTo(X(a), Y(b))); c.stroke(); }; trace(38, M.edge); trace(31, M.road); for (const s of segs) for (let q = 14; q < s.len; q += 46) { const j = ((q * 7) % 13) - 6; d.rect(X(s.x) + s.dx * q + s.dy * j - 3, Y(s.y) + s.dy * q + s.dx * j - 2, 7, 4, M.edge, 2); }
      for (const [c, r] of M.deco) { const x = X(c), y = Y(r); if (g.mode === "Canyon") { if (c % 2) { d.rect(x - 4, y - 14, 9, 28, P.leaf, 4); d.rect(x - 13, y - 5, 6, 12, P.leaf, 3); d.rect(x - 13, y + 2, 12, 5, P.leaf, 2); d.rect(x + 8, y - 9, 6, 12, P.leaf, 3); d.rect(x + 3, y - 2, 10, 5, P.leaf, 2); } else { d.poly([x - 16, y + 12, x - 10, y - 8, x + 4, y - 13, x + 16, y + 12], "#a8683c"); d.poly([x - 10, y - 8, x + 4, y - 13, x + 1, y + 2], "#c98a5a"); } } else { d.circle(x, y + 9, 13, "rgba(23,33,31,.15)"); d.rect(x - 3, y, 7, 14, "#7a5230", 2); d.circle(x, y - 4, 14, g.mode === "Coast" ? "#2f8f7a" : "#3f8f4e"); d.circle(x - 5, y - 8, 6, g.mode === "Coast" ? "#4fae97" : "#5bad68"); } }
      const [ex, ey] = M.path[M.path.length - 1]; d.rect(X(ex) - 44, Y(ey) - 27, 12, 54, "#7d8a85", 3); d.rect(X(ex) - 48, Y(ey) - 32, 20, 12, "#97a49e", 3); d.rect(X(ex) - 48, Y(ey) + 20, 20, 12, "#97a49e", 3); d.line(X(ex) - 38, Y(ey) - 30, X(ex) - 38, Y(ey) - 52, "#5b3a29", 3); d.poly([X(ex) - 38, Y(ey) - 35, X(ex) - 38, Y(ey) - 52, X(ex) - 56, Y(ey) - 45, X(ex) - 38, Y(ey) - 39], P.tomato);
      if (sel) { d.circle(X(sel.c), Y(sel.r), reach(sel.k, sel.lvl), "rgba(255,255,255,.22)"); d.ring(X(sel.c), Y(sel.r), reach(sel.k, sel.lvl), P.white, 2); } else if (show && !at(cur.c, cur.r)) { const i = cur.r * C + cur.c, ok = !road.has(i) && !deco.has(i) && cash >= TW[tool].cost; if (ok) { d.circle(X(cur.c), Y(cur.r), TW[tool].range, "rgba(255,255,255,.2)"); d.c.globalAlpha = 0.6; d.at(X(cur.c), Y(cur.r), 0, () => towerArt(d, tool, 0, -0.6)); d.c.globalAlpha = 1; } d.box(cur.c * u + 2, top + cur.r * u + 2, u - 4, u - 4, ok ? P.white : P.tomato, 3, 6); } if (show && at(cur.c, cur.r)) d.box(cur.c * u + 2, top + cur.r * u + 2, u - 4, u - 4, P.gold, 3, 6);
      for (const f of foes) d.at(f.x, f.y, 0, () => foeArt(d, f.k, t + f.max, f.a, f.slow > 0)); for (const w of tws) d.at(X(w.c), Y(w.r), 0, () => towerArt(d, w.k, w.lvl, w.a, w.kick));
      for (const f of foes) if (f.hp < f.max) { const w = f.k === "boss" ? 44 : 24, y = f.y - FOE[f.k].r - 9; d.rect(f.x - w / 2 - 1, y - 1, w + 2, 6, P.ink, 2); d.rect(f.x - w / 2, y, w * clamp(f.hp / f.max, 0, 1), 4, f.hp / f.max > 0.4 ? "#7fd06a" : P.tomato, 1); }
      for (const s of shots) { const a = Math.atan2(s.t.y - s.y, s.t.x - s.x), [q, z] = [Math.cos(a), Math.sin(a)]; if (s.k === 1) d.circle(s.x, s.y, 5, P.ink); else if (s.k === 2) { d.circle(s.x, s.y, 5, "#3d8fae"); d.circle(s.x, s.y, 3, P.white); } else d.line(s.x - q * 9, s.y - z * 9, s.x, s.y, s.k ? P.plum : "#5b3a29", s.k ? 4 : 2.5); }
      for (const b of blasts) { b.t -= dt * 4; d.c.globalAlpha = clamp(b.t, 0, 1) * 0.6; d.circle(b.x, b.y, b.r * (1.1 - b.t * 0.5), b.c); d.c.globalAlpha = 1; } blasts = blasts.filter((b) => b.t > 0); bits.draw(d, dt); fl.draw(d, dt);
      d.rect(0, 0, W, top, "#26352f"); d.circle(22, 17, 9, P.gold); d.circle(22, 17, 5, "#d58f1c"); d.text(cash, 38, 18, 18, P.cream, "left"); d.circle(125, 14, 5.5, P.tomato); d.circle(134, 14, 5.5, P.tomato); d.poly([120, 17, 139, 17, 129.5, 27], P.tomato); d.text(lives, 148, 18, 18, P.cream, "left"); d.text(`Wave ${Math.max(wave, busy ? 1 : 0)} of ${LAST}`, W - 14, 18, 16, P.cream, "right");
    });
    d.el.tabIndex = 0; const cell = (p: { x: number; y: number }) => [Math.floor(p.x / u), Math.floor((p.y - top) / u)] as const;
    
    // Cells are small on a phone: a first touch only previews, a second one near it builds.
    const near = (p: { x: number; y: number }, c: number, r: number) => Math.hypot(p.x - X(c), p.y - Y(r)) < u * 1.3, touchAt = (p: { x: number; y: number }) => {
      const open = (i: number) => !road.has(i) && !deco.has(i) && !at(i % C, (i / C) | 0), i = cur.r * C + cur.c; if (show && !sel && open(i) && near(p, cur.c, cur.r)) { act(cur.c, cur.r); show = false; return; }
      const by = (c: number, r: number) => Math.hypot(p.x - X(c), p.y - Y(r)), w = [...tws].sort((a, b) => by(a.c, a.r) - by(b.c, b.r))[0], q = range(C * R).filter(open).sort((a, b) => by(a % C, (a / C) | 0) - by(b % C, (b / C) | 0))[0]; if (w && by(w.c, w.r) < u * 0.75) { show = false; return act(w.c, w.r); }
      if (sel || q === undefined || !near(p, q % C, (q / C) | 0)) { sel = null; show = false; return ui(); } cur = { c: q % C, r: (q / C) | 0 }; show = true; g.msg(cash < TW[tool].cost ? "Not enough coins for that tower." : `Tap again to build ${TW[tool].n === "Arrow" ? "an" : "a"} ${TW[tool].n.toLowerCase()} tower here.`);
    }; let touch = false; g.on(d.el, "pointerdown", (e: PointerEvent) => (touch = e.pointerType === "touch"), { capture: true });
    pointer(g, d, { down: (p) => { if (touch) return touchAt(p); const [c, r] = cell(p); act(c, r); }, move: (p) => { if (touch) return; const [c, r] = cell(p); show = c >= 0 && r >= 0 && c < C && r < R; if (show) cur = { c, r }; } }); g.on(d.el, "pointerleave", () => { if (!touch) show = false; });
    g.onKey((k) => { const m = dirOf(k); if (k.length > 1 && m) { show = true; cur = { c: clamp(cur.c + +(m === "right") - +(m === "left"), 0, C - 1), r: clamp(cur.r + +(m === "down") - +(m === "up"), 0, R - 1) }; } else if (k === "space" || k === "enter") { show = true; act(cur.c, cur.r); } else if (k >= "1" && k <= "4" && k.length === 1) choose(+k - 1); else if (k === "u") upgrade(); else if (k === "x") drop(); else if (k === "n") go(); else if (k === "f") { fast = !fast; ui(); } });
    ui(); g.score(0); g.msg("Pick a tower, tap open ground, then start the wave.");
  },
};

// ---------- Lane racer ----------
const carArt = (d: Draw, k: number, c: string, w: number, l: number, brake = false) => {
  d.rect(-w / 2 + 3, -l / 2 + 5, w, l, "rgba(23,33,31,.22)", 9); for (const s of [-1, 1]) for (const y of [-l / 2 + 12, l / 2 - 26]) d.rect(s * (w / 2 - 1) - 3, y, 6, 15, P.ink, 2); d.rect(-w / 2, -l / 2, w, l, c, k ? 6 : 10);
  if (k === 2) { d.rect(-w / 2, -l / 2 + 27, w, l - 27, P.cream, 3); d.rect(-w / 2 + 4, -l / 2 + 31, w - 8, l - 36, "#e2d5b8", 2); d.rect(-w / 2 + 5, -l / 2 + 8, w - 10, 11, "#d6ecf2", 3); } else if (k === 1) { d.rect(-w / 2 + 5, -l / 2 + 10, w - 10, 13, "#d6ecf2", 3); d.rect(-w / 2 + 5, -l / 2 + 28, w - 10, l - 40, "rgba(255,255,255,.22)", 4); } else { d.rect(-w / 2 + 5, -l / 2 + 20, w - 10, l - 36, "rgba(23,33,31,.28)", 6); d.poly([-w / 2 + 6, -l / 2 + 30, -w / 2 + 9, -l / 2 + 20, w / 2 - 9, -l / 2 + 20, w / 2 - 6, -l / 2 + 30], "#d6ecf2"); d.rect(-w / 2 + 9, l / 2 - 20, w - 18, 7, "#d6ecf2", 2); d.rect(-w / 2 + 8, -l / 2 + 33, w - 16, l - 57, c, 4); }
  for (const s of [-1, 1]) { d.rect(s * (w / 2 - 8) - 4, -l / 2 + 1, 8, 4, "#fbe7a1", 2); d.rect(s * (w / 2 - 8) - 4, l / 2 - 5, 8, 4, brake ? "#ff8a70" : "#a32a18", 2); }
};
const racer: GameDef = {
  best: "high", unit: "points", live: true,
  run(g) {
    const W = 400, H = 560, L0 = 56, lw = 72, my = 452, d = canvas(g, W, H, "Highway with four lanes"), bits = new Bits(), fl = new Floats(), LX = (l: number) => L0 + (l + 0.5) * lw; type Car = { l: number; x: number; y: number; k: number; len: number; c: string; near: boolean; passed: boolean; to: number };
    let lane = 1, x = LX(1), sp = 330, dist = 0, bonus = 0, fuel = 100, t = 0, dead = 0, free = 1, rowY = 60, canT = 6, end = "", chain = 0, cars: Car[] = [], cans: { x: number; y: number }[] = [], scroll = 0;
    const spawn = () => { const n = pick(dist < 60 ? [1, 1, 2] : dist < 250 ? [1, 2, 2, 3] : [1, 2, 3, 3]); free = clamp(free + pick([-2, -1, -1, 1, 1, 2]), 0, 3); const ls = shuffle(range(4).filter((l) => l !== free)).slice(0, n), hop = n === 1 && dist > 90 && Math.random() < 0.5; for (const l of ls) { const k = pick([0, 0, 0, 1, 2]), to = hop ? pick([l - 1, l + 1].filter((q) => q >= 0 && q < 4)) : l; cars.push({ l, x: LX(l), y: -90, k, len: [74, 84, 112][k], c: pick([P.sea, P.gold, P.leaf, P.plum, "#f07f2e", P.sky, "#f08fa0"]), near: false, passed: false, to }); } if (canT <= 0) { canT = 8; cans.push({ x: LX(clamp(free + pick([-1, 0, 1]), 0, 3)), y: -90 - 125 }); } };
    // Fill the first view with distant traffic.
    for (const [l, y, k] of [[3, 40, 0], [0, 150, 1]]) cars.push({ l, x: LX(l), y, k, len: [74, 84][k], c: k ? P.gold : P.sea, near: false, passed: false, to: l });
    const go = (l: number) => { const n = clamp(l, 0, 3); if (n !== lane && !dead) { lane = n; tone(330, 0, 0.04); } }, stop = (m: string) => { dead = 0.8; end = m; g.sfx("bad"); };
    g.loop((dt) => {
      if (dead) { dead -= dt; sp *= Math.max(0, 1 - dt * 5); if (dead <= 0) { dead = 0.001; g.over({ won: false, title: end, detail: `${Math.floor(dist)} meters driven` }); } } else { sp = Math.min(690, 330 + dist * 0.42); fuel -= dt * (4.2 + dist / 900); canT -= dt; if (fuel <= 0) { fuel = 0; stop("Out of fuel"); } }
      t += dt; const px = x; x += clamp((LX(lane) - x) * 14, -520, 520) * dt; dist += (sp * dt) / 32; scroll += sp * dt; const rel = dead ? sp * 0.62 : sp * 0.62; rowY += rel * dt; if (rowY > 205 + sp * 0.2) { rowY = 0; spawn(); } const s = Math.floor(dist) + bonus; if (s !== g.points) g.score(s);
      for (const c of cars) { c.y += rel * dt; if (c.to !== c.l && c.y > 60) { const q = LX(c.to) - c.x; c.x += clamp(q, -95 * dt, 95 * dt); } const dx = Math.abs(c.x - x), dy = my - c.y; if (dead || !dt) continue; if (dx < 40 && Math.abs(dy) < (c.len + 72) / 2 - 5) { bits.burst((c.x + x) / 2, (c.y + my) / 2, P.gold, 24, 240); bits.burst(x, my, P.tomato, 16, 200); stop("Bumper to bumper"); } if (dx < 34 && dy > 0 && dy < (c.len + 72) / 2 + 74) c.near = true; if (!c.passed && c.y > my + 20) { c.passed = true; if (c.near) { chain = Math.min(5, chain + 1); bonus += 20 * chain; fl.add(clamp(x, 80, W - 80), my - 62, chain > 1 ? `Close! +${20 * chain}` : "Close! +20", P.white, 21); tone(620 + chain * 70, 0, 0.09); } else if (dx < 90) chain = 0; } } cars = cars.filter((c) => c.y < H + 90);
      for (const c of cans) { c.y += rel * dt; if (Math.abs(c.x - x) < 42 && Math.abs(c.y - my) < 52 && !dead) { c.y = H + 99; fuel = Math.min(100, fuel + 45); g.sfx("good"); fl.add(x, my - 60, "Fuel", P.gold, 20); } } cans = cans.filter((c) => c.y < H + 40);
      d.clear("#9cc873"); for (const i of range(16)) { const y = mod(i * 43 + scroll, 16 * 43) - 40, L = i % 2, q = (i * 29) % 18; if (i % 3) { d.circle(L ? W - 18 + q * 0.4 : 18 - q * 0.4, y, 15, "#3f8f4e"); d.circle(L ? W - 23 : 12, y - 5, 6, "#5bad68"); } else { d.poly([L ? W - 30 : 8, y + 10, L ? W - 22 : 14, y - 6, L ? W - 10 : 27, y - 3, L ? W - 6 : 32, y + 10], "#b8b3a2"); } }
      d.rect(L0 - 12, 0, lw * 4 + 24, H, "#e6dcc2"); d.rect(L0 - 6, 0, lw * 4 + 12, H, "#54625d"); for (const l of [1, 3]) d.rect(L0 + l * lw - lw, 0, lw, H, "#586762"); for (const i of range(9)) for (const l of [1, 2, 3]) d.rect(L0 + l * lw - 2.5, mod(i * 72 + scroll, 648) - 60, 5, 34, P.cream, 2); for (const e of [L0 - 1, L0 + lw * 4 - 2]) d.rect(e, 0, 3, H, P.gold);
      for (const c of cans) { d.rect(c.x - 14, c.y - 15, 28, 33, "#c8432a", 5); d.rect(c.x - 12, c.y - 22, 14, 6, "#8f2a18", 2); d.rect(c.x + 5, c.y - 21, 8, 7, P.cream, 2); d.line(c.x - 7, c.y - 7, c.x + 7, c.y + 10, P.cream, 3); d.line(c.x + 7, c.y - 7, c.x - 7, c.y + 10, P.cream, 3); }
      for (const c of cars) { d.at(c.x, c.y, 0, () => carArt(d, c.k, c.c, 44, c.len, c.near)); if (c.to !== c.l && Math.abs(LX(c.to) - c.x) > 4 && (t * 5) % 2 < 1.2) for (const y of [-1, 1]) d.circle(c.x + (c.to > c.l ? 20 : -20), c.y + y * (c.len / 2 - 6), 5, "#ffb52e"); }
      d.at(x, my, clamp((x - px) * 0.03, -0.2, 0.2) + (dead ? 0.25 : 0), () => { carArt(d, 0, P.tomato, 42, 74); d.rect(-8, -36, 4, 12, P.cream); d.rect(4, -36, 4, 12, P.cream); d.rect(-8, 27, 4, 9, P.cream); d.rect(4, 27, 4, 9, P.cream); d.rect(-19, 31, 38, 5, "#a32a18", 2); }); bits.draw(d, dt, 60); fl.draw(d, dt);
      d.rect(L0, 12, 146, 26, P.ink, 7); d.text("Fuel", L0 + 10, 26, 13, P.cream, "left"); d.rect(L0 + 44, 19, 94, 12, "#3a4643", 4); if (fuel > 0) d.rect(L0 + 44, 19, 94 * (fuel / 100), 12, fuel < 25 && (t * 6) % 2 < 1 ? P.cream : fuel < 25 ? P.tomato : P.gold, 4); d.rect(W - L0 - 92, 12, 92, 26, P.ink, 7); d.text(`${Math.round(sp * 0.27)} km/h`, W - L0 - 46, 26, 14, P.cream);
    });
    pointer(g, d, { down: (p) => go(Math.floor((p.x - L0) / lw)), move: (p, on) => { if (on) go(Math.floor((p.x - L0) / lw)); } }); g.onKey((k, e) => { const m = dirOf(k); if (e?.repeat) return; if (m === "left") go(lane - 1); if (m === "right") go(lane + 1); }); g.score(0); g.msg("Left and right change lane, or tap a lane. Dodge late for a bonus, and pick up fuel.");
  },
};

// ---------- Bakery clicker ----------
const BAKERS: { n: string; cost: number; ps: number; art: (d: Draw) => void }[] = [
  { n: "Whisk", cost: 15, ps: 0.2, art: (d) => { d.line(-10, 11, -2, 3, "#8b5e34", 6); d.at(5, -4, 0.78, () => { for (const w of [3, 7]) { d.c.strokeStyle = P.stone; d.c.lineWidth = 2.4; d.c.beginPath(); d.c.ellipse(0, 0, w, 11, 0, 0, 7); d.c.stroke(); } }); } },
  { n: "Apprentice", cost: 110, ps: 1.3, art: (d) => { d.rect(-11, 5, 22, 13, P.sea, 5); d.circle(0, 0, 8.5, "#e2a878"); d.rect(-8, -14, 16, 9, "#d9e2dd", 2); for (const x of [-6, 0, 6]) d.circle(x, -14, 5, "#d9e2dd"); d.rect(-8, -8, 16, 2.5, P.stone); d.circle(-3, 0, 1.4, P.ink); d.circle(3, 0, 1.4, P.ink); } },
  { n: "Oven", cost: 850, ps: 8, art: (d) => { d.rect(-15, -15, 30, 31, "#4b5a56", 4); d.rect(-11, -5, 22, 16, P.ink, 3); d.rect(-8, 2, 16, 6, P.gold, 2); for (const x of [-8, 0, 8]) d.circle(x, -10, 2.4, P.tomato); } },
  { n: "Flour mill", cost: 7200, ps: 46, art: (d) => { d.poly([-9, 17, -6, -5, 6, -5, 9, 17], "#cbb98d"); d.poly([-8, -5, 0, -14, 8, -5], P.tomato); d.rect(-3, 9, 6, 8, "#7a5230", 1); for (const i of range(4)) d.at(0, -4, i * 1.571 + 0.5, () => d.rect(2, -2.5, 14, 5, "#8b5e34", 1)); } },
  { n: "Corner shop", cost: 62000, ps: 270, art: (d) => { d.rect(-15, -4, 30, 20, P.sand, 2); d.rect(-11, 3, 11, 9, P.sky, 1); d.rect(4, 3, 8, 13, "#7a5230", 1); for (const i of range(5)) d.rect(-16 + i * 6.4, -13, 6.5, 11, i % 2 ? P.white : P.leaf, 2); } },
  { n: "Delivery van", cost: 540000, ps: 1650, art: (d) => { d.rect(-18, -10, 23, 20, P.plum, 3); d.poly([5, -4, 12, -4, 18, 3, 18, 10, 5, 10], "#a35b90"); d.poly([8, -1, 12, -1, 15, 3, 8, 3], "#d6ecf2"); d.circle(-10, 11, 4.6, P.ink); d.circle(10, 11, 4.6, P.ink); d.circle(-7, 0, 5, P.gold); } },
  { n: "Factory", cost: 4800000, ps: 10500, art: (d) => { d.rect(8, -16, 6, 20, "#8b5e34", 1); d.poly([-17, 16, -17, -1, -9, -7, -9, -1, -1, -7, -1, -1, 7, -7, 7, -1, 17, -1, 17, 16], P.tomato); for (const x of [-12, -3, 6]) d.rect(x, 5, 6, 5, "#fbe7a1", 1); } },
  { n: "Cookie island", cost: 44000000, ps: 72000, art: (d) => { d.rect(-19, 8, 38, 9, P.sea, 4); d.c.fillStyle = P.sand; d.c.beginPath(); d.c.ellipse(0, 9, 14, 6, 0, 0, 7); d.c.fill(); d.line(0, 7, 3, -8, "#7a5230", 4); for (const a of [-2.7, -2, -1.1, -0.3]) d.line(3, -8, 3 + Math.cos(a) * 12, -8 + Math.sin(a) * 9 + 4, P.leaf, 4); d.circle(-7, 5, 4.5, "#c98a4b"); } },
];
const BOOST = [
  { n: "Big spoon", cost: 100, tip: "Clicks bake 3 times more", click: 3, all: 1, share: 0 },
  { n: "Real butter", cost: 1500, tip: "Helpers bake 2 times more", click: 1, all: 2, share: 0 },
  { n: "Warm hands", cost: 12000, tip: "Each click adds 5% of a second", click: 1, all: 1, share: 0.05 },
  { n: "Night shift", cost: 160000, tip: "Helpers bake 2 times more", click: 1, all: 2, share: 0 },
  { n: "Secret recipe", cost: 2500000, tip: "Everything bakes 3 times more", click: 3, all: 3, share: 0 },
  { n: "Town festival", cost: 90000000, tip: "Helpers bake 4 times more", click: 1, all: 4, share: 0 },
];
const short = (n: number) => { if (n < 1000) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n)); let i = 0; while (n >= 1000 && i < 6) { n /= 1000; i++; } return `${n < 100 ? (Math.floor(n * 10) / 10).toFixed(1) : Math.floor(n)}${["", "K", "M", "B", "T", "Qa", "Qi"][i]}`; };
const KEY = "dlx-bakery", CAP = 1e18, AWAY = 4 * 3600;
const bakery: GameDef = {
  run(g) {
    let got = 0, own = BAKERS.map(() => 0), ups = BOOST.map(() => false), last = Date.now(), pop = 0, t = 0, shown = -1; const bits = new Bits(), fl = new Floats(), slim = narrow(), W = 420, H = slim ? 210 : 470, cx = slim ? 104 : W / 2, cy = slim ? 122 : 262, cr = slim ? 68 : 92, tx = slim ? 298 : cx, ty = slim ? 92 : 96, desk = slim ? 172 : 336;
    const num = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, 0, max) : 0), save = () => { try { localStorage.setItem(KEY, JSON.stringify({ got, own, ups, t: last })); } catch { /* storage blocked: play without saving */ } };
    const all = () => BOOST.reduce((a, b, i) => a * (ups[i] ? b.all : 1), 1), ps = () => BAKERS.reduce((a, b, i) => a + b.ps * own[i], 0) * all(), per = () => BOOST.reduce((a, b, i) => a * (ups[i] ? b.click : 1), 1) + BOOST.reduce((a, b, i) => a + (ups[i] ? b.share : 0), 0) * ps(), price = (i: number) => Math.ceil(BAKERS[i].cost * 1.15 ** own[i]);
    let hello = "Click the cookie or press space to bake. Keys 1 to 8 hire helpers.";
    try { const s = JSON.parse(localStorage.getItem(KEY) ?? "null"); if (s && typeof s === "object") { got = num(s.got, CAP); if (Array.isArray(s.own)) own = own.map((_, i) => Math.floor(num(s.own[i], 400))); if (Array.isArray(s.ups)) ups = ups.map((_, i) => s.ups[i] === true); const gain = ps() * Math.min(AWAY, Math.max(0, (Date.now() - num(s.t, Date.now())) / 1000)); if (num(s.t, CAP) && gain >= 1) { got = Math.min(CAP, got + gain); hello = `Welcome back. Your helpers baked ${short(gain)} cookies.`; } } } catch { /* unreadable save: start fresh */ }
    const d = canvas(g, W, H, "A large cookie on a bakery counter"), icons = BAKERS.map((b) => icon(b.art));
    const helpers = BAKERS.map((_, i) => h("button.gx-btn.gx-a3-item", { onclick: () => hire(i) }, icons[i], h("span", {}, h("b", {}, BAKERS[i].n), h("small", {}, ""), h("small", {}, "")), h("em", {}, "0"))), boosts = BOOST.map((b, i) => h("button.gx-btn.gx-a3-boost", { onclick: () => boost(i) }, h("b", {}, b.n), h("small", {}, b.tip), h("small", {}, `${short(b.cost)} cookies`))), foot = h("div.gx-a3-foot"), none = h("p.gx-a3-info", {}, "All upgrades bought.");
    g.el.append(h("div.gx-a3-bakery", {}, h("div.gx-a3-left", {}, d.el, foot), h("div.gx-a3-right", {}, h("h3", {}, "Helpers"), h("div.gx-a3-list", {}, ...helpers), h("h3", {}, "Upgrades"), h("div.gx-a3-boosts", {}, ...boosts, none))));
    const ui = () => { helpers.forEach((b, i) => { const c = price(i), max = own[i] >= 400, no = max || got < c; b.setAttribute("aria-disabled", String(no)); b.classList.toggle("gx-a3-off", no); const [cost, rate] = b.querySelectorAll("small"); cost.textContent = max ? "Full team" : `${short(c)} cookies`; rate.textContent = `${short(BAKERS[i].ps * all())} ${slim ? "per sec" : "a second"}`; b.querySelector("em")!.textContent = String(own[i]); }); boosts.forEach((b, i) => { b.hidden = ups[i]; b.classList.toggle("gx-a3-off", got < BOOST[i].cost); b.setAttribute("aria-disabled", String(got < BOOST[i].cost)); }); none.hidden = !ups.every(Boolean); const n = Math.floor(got); if (n !== shown) g.score((shown = n)); };
    const earn = () => { const now = Date.now(); got = Math.min(CAP, got + ps() * clamp((now - last) / 1000, 0, AWAY)); last = now; };
    const hire = (i: number) => { earn(); const c = price(i); if (got < c || own[i] >= 400) return g.sfx("bad"); got -= c; own[i]++; g.sfx("good"); if (!slim) bits.burst(38 + i * 49, 424, P.gold, 12); ui(); save(); }, boost = (i: number) => { earn(); if (ups[i] || got < BOOST[i].cost) return g.sfx("bad"); got -= BOOST[i].cost; ups[i] = true; g.sfx("win"); g.msg(`${BOOST[i].n}: ${BOOST[i].tip.toLowerCase()}.`); ui(); save(); boosts.find((b) => !b.hidden)?.focus({ preventScroll: true }); };
    const bake = (x = cx + between(-50, 50), y = cy - 40) => { const n = per(); got = Math.min(CAP, got + n); pop = 1; bits.burst(x, y, pick(["#c98a4b", "#e0ab6c", "#5b3a29"]), 6, 150); fl.add(x, y - 14, `+${short(n)}`, P.ink, 22); tone(between(360, 440), 0, 0.05, "sine"); ui(); };
    const ask = (open: boolean) => { const no = btn("Keep baking", () => ask(false)), first = btn("Start over", () => ask(true)); foot.replaceChildren(...(open ? [h("p", {}, "Erase every cookie and helper?"), row(btn("Yes, erase", () => { got = 0; own = own.map(() => 0); ups = ups.map(() => false); last = Date.now(); ui(); save(); ask(false); g.msg("Fresh start. Click the cookie to bake."); }), no)] : [first])); if (asked) (open ? no : first).focus({ preventScroll: true }); asked = true; }; let asked = false; ask(false);
    const chips = [[-46, -30], [-8, -56], [36, -40], [58, 4], [20, 6], [-24, 2], [-60, 22], [-20, 46], [30, 50], [6, -22]];
    g.loop((dt) => {
      t += dt; earn(); pop = Math.max(0, pop - dt * 7);
      d.clear("#f3dfba"); for (const r of range(9)) for (const i of range(9)) d.rect(i * 56 - (r % 2) * 28 - 14, 44 + r * 42, 52, 38, "#f7e7c8", 3); d.rect(0, desk, W, H - desk, "#a86f3f"); d.rect(0, desk, W, 12, "#c48a55"); for (const i of range(5)) d.rect(i * 96 - 20, desk + (slim ? 22 : 36) + (i % 2) * (slim ? 9 : 70), 64, 3, "#96602f", 1);
      for (const i of range(9)) { const c = i % 2 ? P.cream : P.tomato, y = slim ? 10 : 34; d.rect(i * 47, 0, 47.5, y, c); d.circle(i * 47 + 23.5, y, 23.5, c); } d.rect(0, 0, W, 6, "#b93f28");
      d.text(`${short(got)}`, tx, ty, 46, P.ink); d.text(`cookies, ${short(ps())} a second`, tx, ty + 36, slim ? 18 : 16, "#5b4631");
      d.c.fillStyle = "rgba(91,58,41,.35)"; d.c.beginPath(); d.c.ellipse(cx, desk + (slim ? 20 : 22), cr * 1.2, slim ? 9 : 15, 0, 0, 7); d.c.fill(); d.at(cx, cy, Math.sin(t * 0.8) * 0.04, () => { const s = (1 - Math.sin(pop * Math.PI) * 0.06) * (cr / 92), cr0 = 92; d.c.scale(s, s); for (const i of range(14)) { const a = (i / 14) * TAU; d.circle(Math.cos(a) * (cr0 - 8), Math.sin(a) * (cr0 - 8), 17 + (i % 3) * 2, "#a86a35"); } d.circle(0, 0, cr0, "#a86a35"); d.circle(-2, -4, cr0 - 5, "#d59a58"); d.circle(-10, -14, cr0 - 24, "#dfa968"); chips.forEach(([x, y], i) => d.at(x, y, i * 0.9, () => { d.rect(-9, -7, 18, 15, "#4a2c1e", 6); d.rect(-5, -4, 7, 4, "#6f4632", 2); })); });
      if (!slim) d.rect(12, 448, W - 24, 10, "#7a4c26", 3); if (!slim) BAKERS.forEach((_, i) => { const x = 38 + i * 49; if (!own[i]) return d.circle(x, 426, 4, "#8f5c30"); d.rect(x - 21, 398, 42, 50, "#e9c998", 6); d.at(x, 424 + Math.abs(Math.sin(t * 2.4 + i)) * -2.5, 0, () => { d.c.scale(0.95, 0.95); BAKERS[i].art(d); }); d.rect(x - 15, 449, 30, 17, P.ink, 5); d.text(own[i], x, 458, 12, P.cream); }); bits.draw(d, dt); fl.draw(d, dt);
    });
    pointer(g, d, { down: (p) => { if (Math.hypot(p.x - cx, p.y - cy) < cr + 16) bake(p.x, p.y); } }); g.on(d.el, "pointermove", (e: PointerEvent) => { const p = d.pos(e); d.el.style.cursor = Math.hypot(p.x - cx, p.y - cy) < cr + 16 ? "pointer" : ""; });
    g.onKey((k, e) => { if (e?.repeat) return; if (k === "space" || k === "enter") bake(); else if (/^[1-8]$/.test(k)) hire(+k - 1); }); g.every(250, () => { earn(); ui(); }); g.every(4000, save); const quit = g.destroy.bind(g); g.destroy = () => { if (!g.dead) { earn(); save(); } quit(); }; g.on(window, "pagehide", save); g.on(document, "visibilitychange", save); ui(); g.msg(hello);
  },
};

export const games: Record<string, GameDef> = { "knife-throw": knife, "color-gate": gate, "cave-copter": copter, "tower-defense": defense, "lane-racer": racer, "bakery-clicker": bakery };
