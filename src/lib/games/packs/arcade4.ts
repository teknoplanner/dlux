import { Ball, Bits, Draw, G, GameDef, P, Pt, between, btn, bump, canvas, clamp, ell, h, pad, pick, pointer, range, rnd, row, tone } from "./shared.ts";
import { oddDots, oneLineMake } from "../logic.ts";

// ---------- Pinball ----------
const pinball: GameDef = {
  best: "high", live: true,
  run(g) {
    const W = 400, H = 620, d = canvas(g, W, H, "Pinball table"), BR = 8, bits = new Bits();
    const arc = range(25).map((i) => { const a = Math.PI + (i / 24) * Math.PI; return [200 + Math.cos(a) * 186, 200 + Math.sin(a) * 186]; });
    const walls = [[14, 200, 14, 470], [14, 470, 112, 546], [352, 150, 352, 470], [352, 470, 254, 546], [386, 200, 386, H], [352, 470, 352, H], [62, 392, 62, 440], [62, 440, 102, 472], [304, 392, 304, 440], [304, 440, 264, 472], [92, 48, 104, 96], ...arc.slice(1).map((p, i) => [...arc[i], ...p])];
    const gate = [352, 150, 386, 118], slings = [[62, 392, 102, 472], [304, 392, 264, 472]], caps = [[352, 150, 352, 150], [104, 96, 104, 96], [62, 392, 62, 392], [304, 392, 304, 392], [102, 472, 102, 472], [264, 472, 264, 472]];
    const bumpers = [{ x: 118, y: 178, t: 0, c: P.tomato }, { x: 248, y: 178, t: 0, c: P.sea }, { x: 183, y: 104, t: 0, c: P.gold }], lamps = [..."LUCKY"].map((s, i) => ({ s, x: 87 + i * 48, y: 290 + Math.abs(i - 2) * -14, on: false, t: 0 })), glow = [0, 0];
    const flip = [{ x: 116, y: 550, a: 0.48, dir: 1, w: 0 }, { x: 250, y: 550, a: Math.PI - 0.48, dir: -1, w: 0 }], LEN = 52;
    let b: Ball = { x: 369, y: 590, vx: 0, vy: 0 }, inLane = true, open = true, balls = 3, mult = 1, charge = 0, stuck = 0, tap = [0, 0], loading = false;
    const reset = () => { b = { x: 369, y: 590, vx: 0, vy: 0 }; inLane = open = true; charge = 0; };
    const launch = () => { if (!inLane || b.y < 580) return; b.vy = -(812 + charge * 400); charge = 0; g.sfx("move"); };
    const fire = () => { if (inLane && charge > 0) launch(); loading = false; };
    g.on(d.el, "pointerdown", (e: PointerEvent) => { if (g.ended) return; if (inLane && b.y > 580) { loading = true; return; } const i = d.pos(e).x < W / 2 ? 0 : 1; tap[i] = e.pointerId + 1; });
    for (const k of ["pointerup", "pointercancel"]) g.on(window, k, (e: PointerEvent) => { tap = tap.map((v) => (v === e.pointerId + 1 ? 0 : v)); if (loading) fire(); });
    d.el.style.touchAction = "none"; g.onKeyUp((k) => { if (k === "space" || k === "down") fire(); });
    pad(g, "left:Left", "space:Launch", "right:Right");
    const step = (dt: number) => {
      const on = [g.held.has("left") || g.held.has("a") || !!tap[0], g.held.has("right") || g.held.has("d") || !!tap[1]];
      flip.forEach((f, i) => { const goal = f.dir > 0 ? (on[i] ? -0.52 : 0.48) : on[i] ? Math.PI + 0.52 : Math.PI - 0.48, old = f.a; f.a += clamp(goal - f.a, -17 * dt, 17 * dt); f.w = (f.a - old) / dt; });
      b.vy += 560 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      for (const w of walls) if (bump(b, w, BR, 0.42) > 160) tone(190, 0, 0.03, "triangle", 0.04);
      for (const w of caps) bump(b, w, BR, 0.4);
      if (!open) bump(b, gate, BR, 0.3);
      slings.forEach((s, i) => { if (bump(b, s, BR + 2, 0.6) > 60) { const n = i ? -1 : 1; b.vx += 210 * n; b.vy -= 130; glow[i] = 0.15; g.add(20 * mult); tone(420, 0, 0.05, "square", 0.05); } });
      for (const u of bumpers) if (bump(b, [u.x, u.y, u.x, u.y], BR + 26, 0.7)) { const l = Math.hypot(b.x - u.x, b.y - u.y) || 1; b.vx += ((b.x - u.x) / l) * 230; b.vy += ((b.y - u.y) / l) * 230; u.t = 0.16; g.add(100 * mult); bits.burst(b.x, b.y, u.c, 6, 130); tone(560 + rnd(3) * 90, 0, 0.07, "square", 0.05); }
      for (const l of lamps) if (bump(b, [l.x, l.y, l.x, l.y], BR + 10, 0.55) > 20) { l.t = 0.2; g.add((l.on ? 25 : 150) * mult); tone(700, 0, 0.05); if (!l.on) { l.on = true; if (lamps.every((q) => q.on)) { g.add(2500 * mult); mult = Math.min(5, mult + 1); lamps.forEach((q) => (q.on = false)); g.sfx("win"); g.msg(`LUCKY complete. All points now count ${mult} times.`); } } }
      for (const f of flip) {
        const tx = f.x + Math.cos(f.a) * LEN, ty = f.y + Math.sin(f.a) * LEN, dx = tx - f.x, dy = ty - f.y, k = clamp(((b.x - f.x) * dx + (b.y - f.y) * dy) / (LEN * LEN), 0, 1), rx = dx * k, ry = dy * k, nx = b.x - f.x - rx, ny = b.y - f.y - ry, l = Math.hypot(nx, ny), R = BR + 7 - k * 2;
        if (l >= R || !l) continue;
        const ux = nx / l, uy = ny / l, v = (b.vx + f.w * ry) * ux + (b.vy - f.w * rx) * uy; // speed relative to the moving flipper
        b.x += ux * (R - l); b.y += uy * (R - l); if (v < 0) { b.vx -= 1.35 * v * ux; b.vy -= 1.35 * v * uy; }
      }
      const s = Math.hypot(b.vx, b.vy); if (s > 1250) { b.vx *= 1250 / s; b.vy *= 1250 / s; }
    };
    g.loop((dt) => {
      if (inLane && b.y > 580) { if (g.held.has("space") || g.held.has("down") || loading) charge = Math.min(1, charge + dt * 1.1); }
      for (let i = 0; i < 12; i++) step(dt / 12);
      if (inLane && b.x > 352 && b.y > 590) { b.y = 590; b.x = 369; b.vx = 0; if (b.vy > 0) b.vy = 0; }
      if (inLane && b.x < 344) { inLane = open = false; }
      stuck = !inLane && Math.hypot(b.vx, b.vy) < 16 ? stuck + dt : 0; if (stuck > 1.5) { b.vx = between(-160, 160); b.vy = -260; stuck = 0; }
      if (b.y > H + 20) { balls--; g.sfx("bad"); if (!balls) g.over({ title: `${g.points.toLocaleString("en")} points`, detail: g.points > 20000 ? "You own this table." : "Spell LUCKY to raise the multiplier." }); else { reset(); g.msg(`${balls} ${balls === 1 ? "ball" : "balls"} left. Hold space or press the table to launch.`); } }
      d.clear("#17211f"); d.poly([14, H, ...arc.flat(), 386, H], "#1f5f4a"); d.poly([60, H, 14, 470, 14, 330, 183, 470, 352, 330, 352, 470, 306, H], "#26715a"); d.ring(183, 178, 92, "#2c7f65", 18); d.ring(183, 290, 128, "#26715a", 10, 0.4, Math.PI - 0.4);
      for (const w of walls) d.line(w[0], w[1], w[2], w[3], "#f7ecd0", 5); d.poly([14, 472, 112, 548, 112, H, 14, H], "#17211f"); d.poly([352, 472, 254, 548, 254, H, 352, H], "#17211f"); if (!open) d.line(gate[0], gate[1], gate[2], gate[3], P.gold, 3);
      slings.forEach((s, i) => { glow[i] -= dt; const x = i ? 304 : 62; d.poly([s[0], s[1], s[2], s[3], x, 440], glow[i] > 0 ? "#ffd35c" : P.tomato); d.line(s[0], s[1], s[2], s[3], "#fffaf0", 4); });
      lamps.forEach((l) => { l.t -= dt; d.circle(l.x, l.y, 13, "#f7ecd0"); d.circle(l.x, l.y, 10, l.on || l.t > 0 ? P.gold : "#3b4b46"); d.text(l.s, l.x, l.y + 1, 13, l.on || l.t > 0 ? P.ink : "#f7ecd0"); });
      bumpers.forEach((u) => { u.t -= dt; const r = 26 + (u.t > 0 ? 3 : 0); d.circle(u.x, u.y + 4, r + 2, "rgba(0,0,0,.3)"); d.circle(u.x, u.y, r, "#f7ecd0"); d.circle(u.x, u.y, r - 5, u.t > 0 ? "#fffaf0" : u.c); d.text("100", u.x, u.y + 1, 13, u.t > 0 || u.c === P.gold ? P.ink : "#fffaf0"); });
      flip.forEach((f) => { const tx = f.x + Math.cos(f.a) * LEN, ty = f.y + Math.sin(f.a) * LEN; d.line(f.x, f.y, tx, ty, P.gold, 13); d.circle(f.x, f.y, 4, P.ink); });
      const sp = inLane ? charge * 16 : 0; for (const i of range(5)) d.line(361, 602 + sp + i * 4, 377, 604 + sp + i * 4, "#9aa7a1", 2); d.rect(360, 598 + sp, 18, 5, P.tomato, 2);
      d.circle(b.x, b.y, BR, "#d9e0dc"); d.circle(b.x - 2.5, b.y - 3, 2.6, "#ffffff");
      for (const i of range(balls - 1)) d.circle(30 + i * 20, H - 24, 7, "#d9e0dc"); d.text(`x${mult}`, 303, H - 24, 24, P.gold); bits.draw(d, dt);
      if (inLane && b.y > 580 && charge > 0) { d.rect(150, 392, 66, 12, "#17211f", 6); d.rect(152, 394, 62 * charge, 8, P.gold, 4); }
    });
    g.msg("Hold space to launch. Left and right arrows move the flippers. On a phone, press the left or right side.");
  },
};

// ---------- Gold miner ----------
interface Ore { x: number; y: number; r: number; v: number; w: number; k: "gold" | "rock" | "gem" | "bag" }
const goldMiner: GameDef = {
  best: "high", live: true,
  run(g) {
    const W = 620, H = 480, d = canvas(g, W, H, "Gold mine"), OX = 310, OY = 84, bits = new Bits();
    let level = 1, goal = 500, time = 45, ores: Ore[] = [], a = 0, t = 0, len = 34, ph: "swing" | "out" | "back" | "shop" = "swing", got: Ore | null = null, dyn = 2, wait = 0, pops: { x: number; y: number; s: string; t: number }[] = [];
    const fill = () => {
      ores = [];
      const add = (k: Ore["k"], r: number, v: number, w: number, y0: number) => { for (let i = 0; i < 80; i++) { const o = { k, r, v, w, x: between(r + 14, W - r - 14), y: between(Math.max(y0, 170), H - r - 12) }; if (ores.every((q) => Math.hypot(q.x - o.x, q.y - o.y) > q.r + r + 10)) return void ores.push(o); } };
      range(1 + (level > 2 ? 1 : 0)).forEach(() => add("gold", 38, 450, 5.2, 320)); range(3).forEach(() => add("gold", 23, 200, 2.6, 240)); range(5).forEach(() => add("gold", 13, 75, 1.4, 170));
      range(2 + Math.min(4, level)).forEach((i) => add("rock", i % 2 ? 26 : 19, i % 2 ? 25 : 15, i % 2 ? 5.5 : 4, 180)); range(1 + (level >> 1)).slice(0, 4).forEach(() => add("gem", 9, 500, 1, 330)); range(2).forEach(() => add("bag", 16, pick([60, 150, 300, 600]), 1.8, 200));
    };
    fill();
    const drop = () => { if (ph === "swing") { ph = "out"; g.sfx("move"); } };
    const blast = () => { if (ph === "back" && got && dyn) { dyn--; bits.burst(OX + Math.sin(a) * len, OY + Math.cos(a) * len, P.tomato, 22, 260); got = null; g.sfx("hit"); } };
    pointer(g, d, { down: () => (ph === "back" && got?.k === "rock" ? blast() : drop()) });
    g.onKey((k, e) => { if (e?.repeat) return; if (k === "space" || k === "down" || k === "s") drop(); if (k === "up" || k === "w" || k === "x") blast(); });
    pad(g, "down:Drop claw", "up:Dynamite");
    const ore = (o: Ore) => {
      const r = o.r;
      if (o.k === "gem") { d.poly([o.x - r, o.y - 3, o.x - r / 2, o.y - r, o.x + r / 2, o.y - r, o.x + r, o.y - 3, o.x, o.y + r], "#8fd0e3"); d.poly([o.x - r / 2, o.y - 3, o.x + r / 2, o.y - 3, o.x, o.y + r], "#d8f1f7"); }
      else if (o.k === "bag") { ell(d, o.x, o.y + 3, r, r * 0.86, "#c49a5e"); d.poly([o.x - 7, o.y - r + 3, o.x + 7, o.y - r + 3, o.x + 10, o.y - r - 6, o.x - 10, o.y - r - 6], "#c49a5e"); d.line(o.x - 8, o.y - r + 3, o.x + 8, o.y - r + 3, "#7a4a2c", 3); d.text("?", o.x, o.y + 4, 18, "#4b3423"); }
      else { const c = o.k === "gold" ? ["#c98a12", "#f0b433", "#ffdf86"] : ["#59655f", "#87948d", "#a9b4ae"], pts = (k: number) => range(9).flatMap((i) => { const q = (i / 9) * Math.PI * 2, u = r * k * (0.86 + (((i * 37 + ((o.r * 13) | 0)) % 10) / 10) * 0.2); return [o.x + Math.cos(q) * u, o.y + Math.sin(q) * u]; }); d.poly(pts(1), c[0]); d.c.save(); d.c.translate(-r * 0.08, -r * 0.1); d.poly(pts(0.84), c[1]); d.c.restore(); ell(d, o.x - r * 0.3, o.y - r * 0.38, r * 0.26, r * 0.15, c[2]); }
    };
    g.loop((dt) => {
      t += dt;
      if (ph === "shop") { if ((wait -= dt) < 0) { level++; goal += 500 + level * 90; time = 45; dyn = Math.min(5, dyn + 1); fill(); ph = "swing"; len = 34; g.msg(`Day ${level}. Reach ${goal} before the time is up.`); } }
      else time -= dt;
      if (ph === "swing") a = Math.sin(t * 1.75) * 1.28;
      if (ph === "out") {
        len += 400 * dt; const x = OX + Math.sin(a) * len, y = OY + Math.cos(a) * len;
        const hit = ores.find((o) => Math.hypot(o.x - x, o.y - y) < o.r + 9);
        if (hit) { ores.splice(ores.indexOf(hit), 1); got = hit; ph = "back"; tone(hit.k === "rock" ? 140 : 620, 0, 0.09, "square", 0.07); if (hit.k === "rock" && dyn) g.msg("A heavy rock. Tap or press up to use dynamite."); } else if (x < 6 || x > W - 6 || y > H - 6) ph = "back";
      }
      if (ph === "back") { len -= (got ? 330 / got.w : 520) * dt; if (got) { got.x = OX + Math.sin(a) * (len + got.r * 0.7); got.y = OY + Math.cos(a) * (len + got.r * 0.7); } if (len <= 34) { len = 34; if (got) { g.add(got.v); pops.push({ x: OX + 60, y: 60, s: `+${got.v}`, t: 1.1 }); g.sfx(got.v > 100 ? "good" : "pop"); got = null; } ph = "swing"; t = Math.asin(clamp(a / 1.28, -1, 1)) / 1.75; if (!ores.some((o) => o.k !== "rock")) time = Math.min(time, 0); } }
      if (time <= 0 && ph !== "shop" && !g.ended) { if (g.points >= goal) { ph = "shop"; wait = 1.7; got = null; g.sfx("win"); } else g.over({ title: `${g.points} earned`, detail: `Day ${level} needed ${goal}. Go for small, near gold first and leave the rocks.` }); }
      d.clear("#a9d8e6"); d.rect(0, 66, W, 34, "#7fb46d"); d.rect(0, 94, W, H, "#8b5e34"); d.rect(0, 94, W, 9, "#5f3f22"); for (const [y, c] of [[200, "#7d532d"], [310, "#6f4926"], [410, "#613f20"]] as [number, string][]) { d.rect(0, y, W, H, c); for (const i of range(9)) ell(d, i * 80 + 20, y, 46, 9, c); } for (const i of range(26)) d.circle((i * 97) % W, 124 + ((i * 61) % 340), 2.5, "rgba(251,243,225,.18)");
      ores.forEach(ore);
      // miner on the winch
      d.rect(OX - 60, 72, 120, 9, "#7a4a2c", 3); d.rect(OX - 26, 32, 26, 34, P.sea, 6); d.circle(OX - 13, 24, 12, "#efc59b"); d.rect(OX - 28, 8, 30, 10, P.gold, 5); d.rect(OX - 30, 15, 36, 4, P.gold, 2); d.rect(OX - 24, 64, 9, 10, P.ink); d.rect(OX - 11, 64, 9, 10, P.ink); d.circle(OX + 14, 62, 11, "#4b5a56"); const w = len * 0.1; d.line(OX + 14, 62, OX + 14 + Math.cos(w) * 11, 62 + Math.sin(w) * 11, "#cfd8d3", 4); d.line(OX - 4, 46, OX + 12, 58, "#efc59b", 6);
      const cx = OX + Math.sin(a) * len, cy = OY + Math.cos(a) * len; d.line(OX, 80, cx, cy, "#2a1a0e", 3); if (got) ore(got);
      d.at(cx, cy, -a, () => { const o = got ? 0.35 : 0.75; for (const s of [-1, 1]) { d.line(0, 0, s * 13 * o * 1.3, 9, "#cfd8d3", 4.5); d.line(s * 13 * o * 1.3, 9, s * 6 * o, 21, "#cfd8d3", 4.5); } d.circle(0, 0, 5, "#8a948f"); });
      d.text(`Goal ${goal}`, 14, 24, 20, P.ink, "left"); d.text(`Day ${level}`, 14, 48, 15, "#33443e", "left"); d.text(`${Math.max(0, Math.ceil(time))} s`, W - 14, 24, 24, time < 10 ? "#a8351c" : P.ink, "right"); for (const i of range(dyn)) { d.rect(W - 26 - i * 17, 40, 10, 22, P.tomato, 3); d.line(W - 21 - i * 17, 40, W - 17 - i * 17, 34, P.ink, 2); }
      pops.forEach((p) => { p.t -= dt; d.text(p.s, p.x, p.y - (1.1 - p.t) * 26, 22, "#1f5f4a", "left"); }); pops = pops.filter((p) => p.t > 0); bits.draw(d, dt);
      if (ph === "shop") { d.rect(W / 2 - 150, 200, 300, 80, P.ink, 12); d.text("Goal reached", W / 2, 228, 26, P.gold); d.text(`Day ${level + 1} is next`, W / 2, 257, 16, "#fffaf0"); }
    });
    g.msg("Tap or press space to drop the claw. Reach 500 before the time is up.");
  },
};

// ---------- Marble shooter ----------
const marbles: GameDef = {
  modes: ["Relaxed", "Normal", "Fast"], best: "high", live: true,
  run(g) {
    const W = 620, H = 480, d = canvas(g, W, H, "Marble track"), D = 27, CX = 310, CY = 246, rate = { Relaxed: 0.7, Normal: 1, Fast: 1.4 }[g.mode] ?? 1, bits = new Bits();
    const COL = [P.tomato, P.gold, P.sea, "#58b981", P.plum, "#fffaf0"];
    // The track is a spiral, sampled so a distance along it gives a point.
    const path: Pt[] = [], sum = [0];
    for (let i = 0; i <= 900; i++) { const k = i / 900, a = Math.PI * 0.86 + k * Math.PI * 4.15, s = 1 - k * 0.63; path.push({ x: CX + Math.cos(a) * 288 * s, y: CY + 4 + Math.sin(a) * 214 * s }); if (i) sum.push(sum[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y)); }
    const END = sum[900];
    const at = (s: number): Pt => { if (s <= 0) return { x: path[0].x + s * 0.2 - 0, y: path[0].y + s }; let lo = 0, hi = 900; while (hi - lo > 1) { const m = (lo + hi) >> 1; sum[m] <= s ? (lo = m) : (hi = m); } const k = clamp((s - sum[lo]) / (sum[hi] - sum[lo] || 1), 0, 1); return { x: path[lo].x + (path[hi].x - path[lo].x) * k, y: path[lo].y + (path[hi].y - path[lo].y) * k }; };
    type M = { s: number; v: number; c: number }; // v is the drawn position, it glides to s
    let level = 1, chain: M[] = [], left = 0, shot: (Ball & { c: number }) | null = null, a = -Math.PI / 2, now = 0, next = 1, combo = 0, wait = 0, rush = 0, dead = 0, lastC = 0, mouse = false;
    const kinds = () => Math.min(6, 3 + (level > 1 ? 1 : 0) + (level > 3 ? 1 : 0) + (level > 6 ? 1 : 0));
    const live = () => { const s = [...new Set(chain.map((m) => m.c))]; return s.length ? pick(s) : rnd(kinds()); };
    const spawn = () => { const c = Math.random() < 0.42 ? lastC : rnd(kinds()); lastC = c; left--; return c; };
    const begin = () => { left = 34 + level * 8; chain = []; rush = 2.2; shot = null; combo = 0; const n = 14; for (let i = 0; i < n; i++) { const s = 60 + (i - n) * D + 340; chain.push({ s, v: s, c: spawn() }); } now = live(); next = live(); };
    begin(); rush = 0;
    const swap = () => { [now, next] = [next, now]; g.sfx("tap"); }, shoot = () => { if (shot || dead || wait > 0) return; shot = { x: CX, y: CY, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780, c: now }; now = next; next = live(); g.sfx("move"); };
    const turn = (p: Pt) => { if (Math.hypot(p.x - CX, p.y - CY) > 14) a = Math.atan2(p.y - CY, p.x - CX); };
    pointer(g, d, { move: (p) => { mouse = true; turn(p); }, down: (p) => { if (Math.hypot(p.x - CX, p.y - CY) < 34) return swap(); turn(p); shoot(); } });
    g.onKey((k, e) => { if (k === "space" && !e?.repeat) shoot(); if (["down", "s", "x", "up", "w"].includes(k) && !e?.repeat) swap(); });
    // Removes the run around i when it is long enough and reports whether it did.
    const pop = (i: number) => {
      const m = chain[i]; if (!m) return false;
      let lo = i, hi = i; while (lo && chain[lo - 1].c === m.c && chain[lo].s - chain[lo - 1].s < D + 3) lo--; while (hi < chain.length - 1 && chain[hi + 1].c === m.c && chain[hi + 1].s - chain[hi].s < D + 3) hi++;
      const n = hi - lo + 1; if (n < 3) return false;
      chain.splice(lo, n).forEach((q) => { const p = at(q.v); bits.burst(p.x, p.y, COL[q.c], 7, 150); }); combo++; g.add(n * 10 * combo); range(Math.min(n, 5)).forEach((k) => tone(440 + combo * 60 + k * 70, k * 0.04, 0.07));
      if (combo > 1) g.msg(`Chain of ${combo}. Points times ${combo}.`);
      if (!chain.some((q) => q.c === now) && chain.length) now = live(); if (!chain.some((q) => q.c === next) && chain.length) next = live();
      return true;
    };
    g.loop((dt) => {
      const turnK = +(g.held.has("right") || g.held.has("d")) - +(g.held.has("left") || g.held.has("a")); a += turnK * 2.4 * dt;
      if (wait > 0 && (wait -= dt) <= 0) { level++; begin(); g.msg(`Level ${level}`); }
      if (!wait || wait <= 0) {
        rush -= dt; const v = dead ? 900 : (rush > 0 ? 170 : 17 + level * 2.2 + (chain[0]?.s < 120 ? 26 : 0)) * rate;
        if (chain.length) chain[0].s += v * dt;
        while (left > 0 && (!chain.length || chain[0].s > D)) { const s = chain.length ? chain[0].s - D : 0; chain.unshift({ s, v: s, c: spawn() }); }
        for (let i = 1; i < chain.length; i++) if (chain[i].s < chain[i - 1].s + D) chain[i].s = chain[i - 1].s + D;
        // A gap closes by itself when both ends have the same color.
        for (let i = 1; i < chain.length; i++) if (chain[i].s - chain[i - 1].s > D + 3 && chain[i].c === chain[i - 1].c) {
          const by = Math.min(420 * dt, chain[i].s - chain[i - 1].s - D); let j = i; do chain[j++].s -= by; while (j < chain.length && chain[j].s - chain[j - 1].s < D + by + 3);
          if (chain[i].s - chain[i - 1].s <= D + 1) { g.sfx("hit"); if (pop(i)) break; combo = 0; }
        }
        if (shot) for (let k = 0; k < 4 && shot; k++) {
          shot.x += (shot.vx * dt) / 4; shot.y += (shot.vy * dt) / 4;
          let near = -1, best = D * 0.94; chain.forEach((m, i) => { const p = at(m.v), l = Math.hypot(p.x - shot!.x, p.y - shot!.y); if (m.v > 0 && l < best) { best = l; near = i; } });
          if (near >= 0) { const p = at(chain[near].v), q = at(chain[near].v + 4), front = (shot.x - p.x) * (q.x - p.x) + (shot.y - p.y) * (q.y - p.y) > 0, i = front ? near + 1 : near, s = chain[near].s + (front ? D : 0); chain.splice(i, 0, { s: front ? s : chain[near].s, v: chain[near].v + (front ? D / 2 : -D / 2), c: shot.c }); for (let j = i + 1; j < chain.length; j++) if (chain[j].s < chain[j - 1].s + D) chain[j].s = chain[j - 1].s + D; shot = null; combo = 0; if (!pop(i)) g.sfx("hit"); }
          else if (shot.x < -20 || shot.y < -20 || shot.x > W + 20 || shot.y > H + 20) shot = null;
        }
        chain.forEach((m) => (m.v += (m.s - m.v) * Math.min(1, dt * 16)));
        if (!dead && chain.length && chain[chain.length - 1].s > END - 6) { dead = 1; g.sfx("bad"); }
        if (dead) { chain = chain.filter((m) => m.s < END); if (!chain.length || (dead += dt) > 2.4) g.over({ title: `${g.points} points`, detail: `Level ${level}. Clear the marbles nearest the hole first when it gets tight.` }); }
        else if (!chain.length && left <= 0 && wait <= 0) { g.add(200 * level); wait = 1.6; g.sfx("win"); }
      }
      d.clear("#d9b77c"); for (const i of range(40)) d.circle((i * 157) % W, (i * 89) % H, 2 + (i % 3), "#cda768");
      const track = (w: number, c: string) => { d.c.strokeStyle = c; d.c.lineWidth = w; d.c.lineJoin = d.c.lineCap = "round"; d.c.beginPath(); path.forEach((p) => d.c.lineTo(p.x, p.y)); d.c.stroke(); }; track(36, "#a97f45"); track(30, "#7a5a30"); track(20, "#8a683a");
      const e = path[900]; d.circle(e.x, e.y, 23, "#a97f45"); d.circle(e.x, e.y, 18, P.ink); const danger = chain.length && chain[chain.length - 1].s > END - 260; if (danger) d.ring(e.x, e.y, 23, P.tomato, 4);
      const ball = (x: number, y: number, c: number, r = D / 2) => { d.circle(x, y, r, "rgba(23,33,31,.55)"); d.circle(x, y, r - 1, COL[c]); ell(d, x - r * 0.3, y - r * 0.36, r * 0.34, r * 0.2, "rgba(255,255,255,.7)"); [() => 0, () => d.ring(x, y, r * 0.42, "rgba(23,33,31,.55)", 2), () => d.line(x - r * 0.4, y + 2, x + r * 0.4, y + 2, "rgba(255,255,255,.75)", 2.4), () => d.poly([x, y - r * 0.4, x + r * 0.42, y + r * 0.35, x - r * 0.42, y + r * 0.35], "rgba(23,33,31,.5)"), () => d.rect(x - 3.5, y - 3, 7, 7, "rgba(255,255,255,.7)"), () => d.circle(x, y, 3, P.ink)][c](); }; // a mark per color, for color blind players
      chain.forEach((m) => { if (m.v < -20) return; const p = at(m.v); ball(p.x, p.y, m.c); });
      if (!g.ended && (mouse || turnK)) for (let i = 3; i < 12; i++) d.circle(CX + Math.cos(a) * i * 17, CY + Math.sin(a) * i * 17, 2, "rgba(23,33,31,.3)");
      d.circle(CX, CY + 4, 36, "rgba(23,33,31,.25)"); d.circle(CX, CY, 34, "#4b5a56"); d.at(CX, CY, a, () => { d.rect(6, -13, 34, 26, "#33443e", 6); d.circle(0, 0, 25, "#6e7f78"); }); ball(CX - Math.cos(a) * 11, CY - Math.sin(a) * 11, next, 8); if (!shot) ball(CX + Math.cos(a) * 28, CY + Math.sin(a) * 28, now);
      if (shot) ball(shot.x, shot.y, shot.c);
      d.rect(8, H - 34, 176, 26, "#fffaf0", 6); d.text(`Level ${level}   ${chain.length + left} left`, 18, H - 20, 15, P.ink, "left"); bits.draw(d, dt);
      if (wait > 0) { d.rect(W / 2 - 130, 300, 260, 56, P.ink, 12); d.text("Track cleared", W / 2, 329, 26, P.gold); }
    });
    g.msg("Point and tap to shoot. Three of a color pop. Tap the launcher or press down to swap marbles.");
  },
};

// ---------- Hill driver ----------
const hillDriver: GameDef = {
  modes: ["Hills", "Moon"], best: "high", unit: "meters", live: true,
  run(g) {
    const W = 640, H = 420, d = canvas(g, W, H, "Hilly road"), moon = g.mode === "Moon", GR = moon ? 300 : 700, M = 28, seed = Math.random() * 1000, bits = new Bits(); // M: pixels per meter
    const ground = (x: number) => { const k = clamp((x - 260) / 1400, 0, 1), big = clamp(x / 26000, 0, 1), u = x + seed * 50; return 300 - (Math.sin(u * 0.0042) * (44 + big * 60) + Math.sin(u * 0.0097) * (22 + big * 24) + Math.sin(u * 0.021) * (6 + big * 6)) * k; };
    const car = { x: 160, y: 0, a: 0, vx: 0, vy: 0, w: 0 }, wheels = [{ ox: -30, oy: 16, spin: 0, off: 0, on: false }, { ox: 31, oy: 16, spin: 0, off: 0, on: false }], WR = 15;
    car.y = ground(160) - WR - 16;
    let fuel = 1, far = 0, coins = 0, airT = 0, out = 0, items: { x: number; k: "coin" | "fuel"; dy: number }[] = [], laid = 500, nextFuel = 1300, crash = 0, touch = 0;
    const lay = (to: number) => { while (laid < to) { if (laid > nextFuel) { items.push({ x: laid, k: "fuel", dy: 26 }); nextFuel = laid + 1500 + Math.min(1500, laid * 0.05); laid += 160; } else { const n = 3 + rnd(4), arch = rnd(2) * 44; range(n).forEach((i) => items.push({ x: laid + i * 34, k: "coin", dy: 26 + arch * Math.sin(((i + 0.5) / n) * Math.PI) })); laid += n * 34 + between(150, 420); } } };
    lay(1500);
    g.on(d.el, "pointerdown", (e: PointerEvent) => { touch = d.pos(e).x > W / 2 ? 1 : -1; }); for (const k of ["pointerup", "pointercancel"]) g.on(window, k, () => (touch = 0)); d.el.style.touchAction = "none"; pad(g, "left:Brake", "right:Gas");
    const step = (dt: number, gas: number) => {
      const c = Math.cos(car.a), s = Math.sin(car.a); car.vy += GR * dt;
      wheels.forEach((w, i) => {
        const rx = w.ox * c - w.oy * s, ry = w.ox * s + w.oy * c, wx = car.x + rx, wy = car.y + ry, sl = (ground(wx + 3) - ground(wx - 3)) / 6, l = Math.hypot(1, sl), nx = sl / l, ny = -1 / l, pen = (wy + WR - ground(wx)) / l;
        w.on = pen > 0; w.off = clamp(pen, 0, 9);
        if (!w.on) { w.spin += gas * 26 * dt; return; }
        const vx = car.vx - car.w * ry, vy = car.vy + car.w * rx, vn = vx * nx + vy * ny, tx = -ny, ty = nx, vt = vx * tx + vy * ty, N = clamp(pen * 190 - vn * 11, 0, 4200), top = 470;
        let F = gas > 0 ? (vt < top ? 330 * (1 - vt / top / 1.25) : 0) * (i ? 0.75 : 1.1) : gas < 0 ? (vt > 12 ? -480 : vt > -130 ? -230 : 0) : -vt * 0.35;
        F = clamp(F, -N * 1.25, N * 1.25); w.spin = vt / WR;
        const fx = nx * N + tx * F, fy = ny * N + ty * F; car.vx += fx * dt; car.vy += fy * dt; car.w += ((rx * fy - ry * fx) / 950) * dt;
      });
      if (!wheels[0].on && !wheels[1].on) car.w += -gas * (moon ? 1.9 : 5.2) * dt; car.w *= Math.pow(0.28, dt); car.x += car.vx * dt; car.y += car.vy * dt; car.a += car.w * dt;
      if (car.x < 40) { car.x = 40; car.vx = Math.max(0, car.vx); }
    };
    let ang = [0, 0], lastAng = 0, flips = 0;
    g.loop((dt) => {
      const h = (...k: string[]) => k.some((q) => g.held.has(q)), gas = crash || fuel <= 0 ? 0 : touch || +h("right", "d", "up", "w") - +h("left", "a", "down", "s");
      for (let i = 0; i < 10; i++) step(dt / 10, gas); lay(car.x + 1400);
      const m = Math.max(0, Math.floor((car.x - 160) / M)); if (m > far && !crash) { far = m; g.score(far + coins); }
      fuel = Math.max(0, fuel - dt * (gas ? 0.034 : 0.012));
      const air = !wheels[0].on && !wheels[1].on; airT = air ? airT + dt : 0; if (!air) { lastAng = car.a; flips = 0; } else if (!crash && Math.abs(car.a - lastAng) > Math.PI * 1.7 * (flips + 1)) { flips++; coins += 25; g.score(far + coins); g.msg("Flip! 25 bonus points."); g.sfx("good"); }
      items = items.filter((o) => { const y = ground(o.x) - o.dy; if (Math.hypot(o.x - car.x, y - car.y) < 46 && !crash) { if (o.k === "coin") { coins++; tone(900, 0, 0.05); } else { fuel = 1; g.sfx("good"); } g.score(far + coins); return false; } return o.x > car.x - 500; });
      const hx = car.x + Math.sin(car.a) * 34 - Math.cos(car.a) * 4, hy = car.y - Math.cos(car.a) * 34 - Math.sin(car.a) * 4; // the driver's head
      if (!crash && hy + 7 > ground(hx)) { crash = 1; bits.burst(W * 0.34, 210, P.tomato, 20, 200); g.sfx("bad"); }
      out = fuel <= 0 && Math.abs(car.vx) < 12 ? out + dt : 0; if (crash) crash += dt;
      if (crash > 1.4 || out > 1.2) g.over({ title: `${far} meters`, detail: `${crash ? "You landed on your head." : "The tank is empty."} ${coins} bonus points from coins and flips.` });
      const cx = car.x - W * 0.34, cy = clamp(car.y - 235, -260, 160);
      d.clear(moon ? "#1c2430" : "#a9d8e6"); if (moon) { for (const i of range(50)) d.circle((i * 131) % W, (i * 71) % 260, 1 + (i % 3) * 0.5, "#dfe6ea"); d.circle(520, 76, 32, "#3f7fae"); ell(d, 512, 68, 14, 8, "#6fae7c"); } else d.circle(540, 70, 30, "#fbe58f");
      for (const [k, y, c] of (moon ? [[0.15, 270, "#2c3644"], [0.35, 310, "#39434f"]] : [[0.15, 250, "#8fc0b4"], [0.35, 300, "#6ba889"]]) as [number, number, string][]) { const pts = [0, H]; for (let x = 0; x <= W; x += 16) { const u = (x + cx * k) * 0.012; pts.push(x, y - cy * k - Math.sin(u) * 34 - Math.sin(u * 2.3) * 14); } pts.push(W, H); d.poly(pts, c); }
      const pts = [0, H + 5], top: number[] = []; for (let x = -8; x <= W + 8; x += 8) { const y = ground(x + cx) - cy; pts.push(x, y); top.push(x, y); } pts.push(W + 8, H + 5); d.poly(pts, moon ? "#8a948f" : "#8b5e34"); d.c.strokeStyle = moon ? "#cfd8d3" : "#4f9a56"; d.c.lineWidth = 11; d.c.lineJoin = "round"; d.c.beginPath(); for (let i = 0; i < top.length; i += 2) d.c.lineTo(top[i], top[i + 1] + 5); d.c.stroke();
      for (let k = Math.ceil(cx / (M * 50)); k * M * 50 < cx + W; k++) { const x = k * M * 50 + 160 - cx, y = ground(x + cx) - cy; if (k > 0) { d.line(x, y, x, y - 40, "#4b3423", 4); d.rect(x - 27, y - 58, 54, 22, "#fffaf0", 4); d.text(`${k * 50} m`, x, y - 46, 14, P.ink); } }
      items.forEach((o) => { const x = o.x - cx, y = ground(o.x) - o.dy - cy; if (x > W + 30) return; if (o.k === "coin") { d.circle(x, y, 11, "#c98a12"); d.circle(x, y, 8.5, P.gold); } else { d.rect(x - 12, y - 15, 24, 30, "#c8452b", 4); d.rect(x - 7, y - 21, 11, 7, "#c8452b", 2); d.line(x - 6, y - 7, x + 6, y + 8, "#fffaf0", 3); d.line(x + 6, y - 7, x - 6, y + 8, "#fffaf0", 3); } });
      wheels.forEach((w, i) => (ang[i] += w.spin * dt));
      d.at(car.x - cx, car.y - cy, car.a, () => {
        d.rect(-17, -30, 13, 20, P.sea, 4); d.circle(-9, -36, 8.5, "#efc59b"); d.c.fillStyle = P.gold; d.c.beginPath(); d.c.arc(-9, -38, 9.5, Math.PI, 0); d.c.fill(); d.line(-8, -23, 7, -17, P.sea, 5); d.line(8, -10, 5, -20, P.ink, 3);
        d.poly([-46, -14, -20, -14, -16, -6, 12, -6, 17, -15, 46, -11, 49, 8, -48, 8], "#c8452b"); d.rect(-48, 3, 97, 6, "#8f2f1b", 2); d.rect(42, -9, 7, 7, "#fbe58f", 2); d.line(-34, -14, -34, -28, P.ink, 3); d.line(-34, -28, -20, -28, P.ink, 3);
        wheels.forEach((w, i) => d.at(w.ox, w.oy - w.off, ang[i], () => { d.circle(0, 0, WR, P.ink); d.circle(0, 0, 8, "#cfd8d3"); d.line(-7, 0, 7, 0, "#5b6a63", 3); d.line(0, -7, 0, 7, "#5b6a63", 3); }));
      });
      bits.draw(d, dt); d.rect(10, 10, 180, 30, P.ink, 8); d.text("Fuel", 20, 26, 14, "#fffaf0", "left"); d.rect(60, 19, 120, 12, "#4b5a56", 6); if (fuel > 0) d.rect(60, 19, Math.max(10, 120 * fuel), 12, fuel < 0.25 ? P.tomato : P.gold, 6); d.rect(W - 130, 10, 120, 30, P.ink, 8); d.text(`${far} m`, W - 70, 26, 18, "#fffaf0"); if (airT > 0.8 && !crash) d.text("Air time", W / 2, 60, 20, moon ? "#fffaf0" : P.ink);
    });
    g.msg("Right arrow or right side: gas. Left arrow or left side: brake. In the air they tilt the car.");
  },
};

// ---------- One line drawing ----------
const oneLine: GameDef = {
  modes: ["Easy", "Medium", "Hard"], timed: true,
  run(g) {
    const [n, lines] = ({ Easy: [3, 8], Medium: [4, 15], Hard: [5, 26] } as Record<string, [number, number]>)[g.mode], { edges, start } = oneLineMake(n, lines), odd = oddDots(edges), key = (a: number, b: number) => `${Math.min(a, b)}-${Math.max(a, b)}`, all = new Set(edges.map(([a, b]) => key(a, b))), used = [...new Set(edges.flat())];
    const at = (i: number) => [((i % n) + 0.5) * (100 / n), (((i / n) | 0) + 0.5) * (100 / n)], NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"), segs = new Map<string, SVGLineElement>();
    svg.setAttribute("viewBox", "0 0 100 100"); svg.setAttribute("aria-hidden", "true");
    for (const k of all) { const [a, b] = k.split("-").map(Number), l = document.createElementNS(NS, "line"), [x1, y1] = at(a), [x2, y2] = at(b); Object.entries({ x1, y1, x2, y2 }).forEach(([q, v]) => l.setAttribute(q, String(v))); svg.append(l); segs.set(k, l); }
    const dots = new Map(used.map((i) => [i, h("button", { "data-i": i, style: { left: `${at(i)[0]}%`, top: `${at(i)[1]}%` } })])), box = h("div.gx-one", { role: "group", "aria-label": "Figure to draw", style: { "--n": n } }, svg as unknown as Node, ...dots.values());
    let trail: number[] = [];
    const drawn = () => new Set(trail.slice(1).map((v, i) => key(trail[i], v))), here = () => trail[trail.length - 1];
    const paint = () => {
      const s = drawn(); segs.forEach((l, k) => l.classList.toggle("on", s.has(k)));
      dots.forEach((b, i) => { const can = trail.length > 0 && all.has(key(here(), i)) && !s.has(key(here(), i)); b.className = i === here() ? "now" : can ? "can" : ""; b.setAttribute("aria-label", `Dot row ${((i / n) | 0) + 1}, column ${(i % n) + 1}${i === here() ? ", you are here" : can ? ", open line" : ""}`); });
      const left = lines - s.size;
      if (!left) { box.classList.add("won"); g.msg(""); return g.over({ won: true, title: "Drawn in one line", detail: `${lines} lines without lifting the pen.` }); }
      g.msg(!trail.length ? "Pick a dot to start, then drag along the lines. Each line only once." : [...dots.values()].some((b) => b.className === "can") ? `${left} ${left === 1 ? "line" : "lines"} left` : `Dead end with ${left} left. Undo or start over.`);
    };
    const go = (i: number, tap: boolean) => {
      if (g.ended) return; if (!trail.length) { trail = [i]; g.sfx("tap"); return paint(); }
      if (i === here()) return; const k = key(here(), i);
      if (trail.length > 1 && i === trail[trail.length - 2] && drawn().has(k)) { trail.pop(); return paint(); } // back over the last line takes it away
      if (all.has(k) && !drawn().has(k)) { trail.push(i); tone(380 + drawn().size * 22, 0, 0.06); paint(); } else if (tap) { if (trail.length === 1) { trail = [i]; paint(); } else { g.sfx("bad"); const b = dots.get(i)!; b.classList.add("nope"); g.after(300, () => b.classList.remove("nope")); } }
    };
    const find = (e: PointerEvent) => { const r = box.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.height) * 100; return used.find((i) => Math.hypot(at(i)[0] - x, at(i)[1] - y) < 34 / n); };
    let on = false, last = -1; g.on(box, "pointerdown", (e: PointerEvent) => { const i = find(e); on = true; last = i ?? -1; if (i !== undefined) go(i, true); }); g.on(window, "pointermove", (e: PointerEvent) => { if (!on) return; const i = find(e); if (i !== undefined && i !== last) { last = i; go(i, false); } }); for (const k of ["pointerup", "pointercancel"]) g.on(window, k, () => (on = false));
    g.on(box, "click", (e: MouseEvent) => { const b = (e.target as HTMLElement).closest<HTMLElement>("[data-i]"); if (b && !e.detail) go(+b.dataset.i!, true); }); // detail 0: Enter or Space
    g.on(box, "keydown", (e: KeyboardEvent) => { const v = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], b = (e.target as HTMLElement).dataset.i; if (!v || !b) return; e.preventDefault(); e.stopPropagation(); let x = +b % n, y = (+b / n) | 0; for (;;) { x += v[0]; y += v[1]; if (x < 0 || y < 0 || x >= n || y >= n) return; const q = dots.get(y * n + x); if (q) return q.focus({ preventScroll: true }); } });
    const wipe = (t: number[]) => { if (!g.ended) { trail = t; paint(); } };
    g.el.append(box, row(btn("Undo", () => wipe(trail.slice(0, -1))), btn("Start over", () => wipe([])), btn("Where to start", () => { if (g.ended) return; wipe([]); const s = odd.length ? odd : [start]; s.forEach((i) => dots.get(i)!.classList.add("tip")); g.msg(odd.length ? "Begin at a marked dot. The line will end at the other one." : "Every dot has an even number of lines, so any dot works."); })));
    paint();
  },
};

export const games: Record<string, GameDef> = { pinball, "gold-miner": goldMiner, "marble-shooter": marbles, "hill-driver": hillDriver, "one-line-drawing": oneLine };
