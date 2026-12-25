import { Bits, Draw, G, GameDef, P, Pt, between, canvas, clamp, ell, pointer, range, rnd, tone } from "./shared.ts";
import { DART_ORDER, PIN_Z, bowlScore, bowlStep, dartAt, pinRack } from "../logic.ts";

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(Math.random() * Math.PI * 2);
const coarse = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

// ---------- Bowling ----------
const bowling: GameDef = {
  modes: ["10 frames", "5 frames"], best: "high",
  run(g) {
    const W = 440, H = 560, d = canvas(g, W, H, "Bowling lane"), frames = g.mode === "5 frames" ? 5 : 10, bits = new Bits();
    // Perspective: scale in pixels per meter at distance z. Pin rows are spread a little so all ten can be seen.
    const sc = (z: number) => 330 / (1 + 0.09 * z), Y = (z: number) => (z > PIN_Z ? Y0(PIN_Z) - (z - PIN_Z) * 46 : Y0(z)), Y0 = (z: number) => 84 + (sc(z) / 330) * 430, X = (x: number, z: number) => W / 2 + x * sc(Math.min(z, 20));
    const rolls: number[] = [];
    let pins = pinRack(), standing = 10, ball = { x: 0, z: 0, vx: 0, vz: 0, gutter: false }, ph: "place" | "aim" | "roll" | "sweep" = "place", aim = 0, t = 0, rest = 0, frame = 0, inFrame = 0, flash = "", flashT = 0, downMarked = false;
    const say = () => g.msg(ph === "place" ? "Move the ball left or right, then tap or press space to lock it." : ph === "aim" ? "Tap or press space when the arrow points where you want." : "Hold left or right to curve the ball a little.");
    const act = () => { if (ph === "place") { ph = "aim"; t = 0; g.sfx("tap"); } else if (ph === "aim") { ph = "roll"; t = 0; rest = 0; ball.vx = Math.sin(aim) * 8.6; ball.vz = Math.cos(aim) * 8.6; g.sfx("move"); } say(); };
    const settle = () => {
      const up = pins.filter((p) => !p.down).length, n = standing - up;
      rolls.push(n); inFrame++;
      const strike = n === 10 && standing === 10, spare = !strike && up === 0, last = frame === frames - 1;
      flash = strike ? "STRIKE" : spare ? "SPARE" : ball.gutter && !n ? "Gutter ball" : `${n} ${n === 1 ? "pin" : "pins"}`; flashT = 1.5;
      if (strike) { bits.burst(W / 2, 220, P.gold, 30, 280); g.sfx("win"); } else if (spare) g.sfx("good"); else if (!n) g.sfx("bad");
      const s = bowlScore(rolls, frames); g.score(s[s.length - 1] ?? 0);
      const fresh = up === 0;
      let done = false;
      if (last) { const r = rolls.slice(rolls.length - inFrame); done = inFrame === 3 || (inFrame === 2 && r[0] + r[1] < 10); if (fresh) pins = pinRack(); }
      else if (strike || inFrame === 2) { frame++; inFrame = 0; pins = pinRack(); }
      pins = pins.filter((p) => !p.down); standing = pins.length;
      ball = { x: ball.gutter ? 0 : clamp(ball.x, -0.3, 0.3), z: 0, vx: 0, vz: 0, gutter: false };
      if (done) { const total = s[s.length - 1]; g.score(total); return g.over({ won: total >= frames * 8, title: `${total} points`, detail: `${total >= frames * 16 ? "That is a score to brag about." : total >= frames * 10 ? "Solid bowling." : "Aim just beside the front pin to clear more."} The maximum is ${frames * 30}.` }); }
      ph = "place"; say();
    };
    pointer(g, d, { move: (p) => { if (ph === "place") ball.x = clamp((p.x - W / 2) / 330, -0.4, 0.4); }, down: (p) => { if (ph === "place") ball.x = clamp((p.x - W / 2) / 330, -0.4, 0.4); if (ph === "aim") { act(); downMarked = true; } }, up: () => { if (downMarked) downMarked = false; else if (ph === "place") act(); } });
    g.onKey((k, e) => { if ((k === "space" || k === "enter") && !e?.repeat) act(); });
    const pin = (x: number, z: number, down: boolean, vx: number) => {
      const s = sc(z) / 100, px = X(x, z), py = Y(z);
      ell(d, px, py, 7 * s, 2.6 * s, "rgba(23,33,31,.28)");
      d.at(px, py, down ? (vx < 0 ? -1 : 1) * 1.35 : 0, () => { d.rect(-5.5 * s, -24 * s, 11 * s, 24 * s, "#fffaf0", 5 * s); d.rect(-3 * s, -32 * s, 6 * s, 12 * s, "#fffaf0", 3 * s); d.circle(0, -34 * s, 4.4 * s, "#fffaf0"); d.rect(-3 * s, -28 * s, 6 * s, 2.4 * s, P.tomato); d.rect(2.5 * s, -22 * s, 3 * s, 20 * s, "#dfd3b8", 2 * s); });
    };
    g.loop((dt) => {
      t += dt; flashT -= dt;
      const turn = +(g.held.has("right") || g.held.has("d")) - +(g.held.has("left") || g.held.has("a"));
      if (ph === "place") ball.x = clamp(ball.x + turn * 0.5 * dt, -0.4, 0.4);
      if (ph === "aim") aim = Math.sin(t * 1.9) * 0.034;
      if (ph === "roll") {
        if (!ball.gutter && ball.z < PIN_Z - 1) ball.vx += turn * 0.16 * dt * 8;
        for (let i = 0; i < 6; i++) { if (Math.abs(ball.x) > 0.525 && ball.z < PIN_Z - 0.2 && !ball.gutter) { ball.gutter = true; ball.vx = 0; ball.x = Math.sign(ball.x) * 0.63; g.sfx("bad"); } const n = bowlStep(ball, pins, dt / 6); if (n) tone(240 + rnd(120), 0, 0.05, "square", 0.05); }
        if (ball.z > 21) { rest += dt; if (rest > 0.9 && pins.every((p) => Math.hypot(p.vx, p.vz) < 0.2) || rest > 2.4) settle(); }
      }
      // room, side lanes, lane
      d.clear("#26443b"); d.rect(0, 130, W, H, "#31584b"); d.rect(W / 2 - 104, 84, 208, 60, "#17211f", 6);
      const quad = (x1: number, x2: number, z1: number, z2: number, c: string) => d.poly([X(x1, z1), Y0(z1), X(x2, z1), Y0(z1), X(x2, z2), Y0(z2) - (z2 > 19 ? 36 : 0), X(x1, z2), Y0(z2) - (z2 > 19 ? 36 : 0)], c);
      d.poly([X(-0.78, -0.6), H, X(0.78, -0.6), H, X(0.74, 20), Y0(20) - 42, X(-0.74, 20), Y0(20) - 42], "#1c2f29");
      quad(-0.525, 0.525, -1.2, 20, "#dcae6c"); for (const i of range(6)) quad(-0.525 + i * 0.175 + 0.0875, -0.525 + i * 0.175 + 0.092, -1.2, 20, "#c4934f");
      quad(-0.525, 0.525, -1.2, 0.02, "#c98f4a"); quad(-0.525, 0.525, 0, 0.05, P.ink);
      for (const i of [-3, -2, -1, 0, 1, 2, 3]) { const z = 5.2 - Math.abs(i) * 0.5, x = X(i * 0.13, z), y = Y0(z); d.poly([x, y - 11, x + 5, y + 4, x - 5, y + 4], "#8d4a24"); }
      if (ph === "place" || ph === "aim") { const a = ph === "aim" ? aim : 0; for (const i of range(12)) { const z = 1.2 + i * 0.95; d.circle(X(ball.x + Math.tan(a) * z, z), Y0(z), Math.max(2, 5 - i * 0.25), ph === "aim" ? "#c8452b" : "rgba(23,33,31,.35)"); } }
      const drawBall = () => { const z = Math.min(ball.z, 20.6), r = 0.115 * sc(z), x = X(ball.x, z), y = (ball.z > PIN_Z ? Y(z) : Y0(z)) - r * 0.7 + (ball.gutter ? r * 0.5 : 0); if (ball.z > 20.4) return; ell(d, x, y + r * 0.8, r, r * 0.3, "rgba(23,33,31,.35)"); d.circle(x, y, r, "#1d5f8c"); d.circle(x - r * 0.3, y - r * 0.35, r * 0.34, "#4b93c4"); const a = ball.z * 5; for (const k of [-0.25, 0.1, 0.32]) if (Math.cos(a) > -0.2) d.circle(x + k * r, y + Math.sin(a) * r * 0.5 + (k === 0.1 ? r * 0.2 : 0), r * 0.1, P.ink); };
      let drawn = false;
      for (const p of [...pins].sort((a, b) => b.z - a.z)) { if (!drawn && ball.z > p.z) { drawBall(); drawn = true; } if (p.z < 20.6) pin(p.x, p.z, p.down, p.vx); }
      if (!drawn) drawBall();
      d.rect(W / 2 - 128, 74, 256, 40, "#c8452b", 8); d.text("D LUCKY X LANES", W / 2, 95, 17, "#fffaf0");
      // pin map
      for (const q of range(4)) for (const k of range(q + 1)) { const id = (q * (q + 1)) / 2 + k, up = pins.some((p) => p.id === id && !p.down); d.circle(W - 48 + (k - q / 2) * 17, 196 - q * 15, 5.5, up ? "#fffaf0" : "#1c2f29"); }
      // score card
      const cw = (W - 16) / frames, tot = bowlScore(rolls, frames); let ri = 0;
      for (const f of range(frames)) {
        const x = 8 + f * cw, last = f === frames - 1, m: string[] = [];
        for (let left = 10, k = 0; k < (last ? 3 : 2) && ri < rolls.length; k++) { const r = rolls[ri++]; m.push(r === 10 && left === 10 ? "X" : r === left ? "/" : r ? String(r) : "-"); left -= r; if (!left) { if (!last) break; left = 10; } if (last && k === 1 && rolls[ri - 2] + r < 10) break; }
        d.rect(x + 1, 8, cw - 2, 50, f === frame ? P.gold : "#fffaf0", 5); d.text(m.join(" "), x + cw / 2, 23, last && frames === 10 ? 12 : 14, P.ink); d.text(tot[f] ?? "", x + cw / 2, 44, 16, "#1f5f4a");
      }
      bits.draw(d, dt); if (flashT > 0) { d.rect(W / 2 - 110, 300, 220, 54, P.ink, 10); d.text(flash, W / 2, 328, 27, P.gold); }
    });
    say();
  },
};

// Shared by darts and archery: hold to steady the sight, let go to release.
const steady = (g: G, d: Draw, aim: Pt, ready: () => boolean, fire: () => void, speed: number) => {
  const s = { hold: 0, on: false }, touch = coarse();
  let from: Pt | null = null, base = { ...aim }, spare = false;
  const start = () => { if (ready()) { s.on = true; s.hold = 0; } }, end = () => { if (s.on) { s.on = false; if (s.hold > 0.12 && ready()) fire(); } };
  pointer(g, d, {
    down: (p) => { spare = !ready(); from = p; base = { ...aim }; if (!touch) { aim.x = p.x; aim.y = p.y; } start(); },
    // A finger would hide the target, so on touch screens the sight moves with the drag instead of sitting under it.
    move: (p, on) => { if (!touch) { aim.x = p.x; aim.y = p.y; } else if (on && from) { aim.x = clamp(base.x + (p.x - from.x) * 1.1, 0, d.W); aim.y = clamp(base.y + (p.y - from.y) * 1.1, 0, d.H); } },
    up: () => { from = null; if (!spare) end(); },
  });
  g.onKey((k, e) => { if (k === "space" && !e?.repeat) start(); }); g.onKeyUp((k) => { if (k === "space") end(); });
  return { s, step(dt: number) {
    const h = (...k: string[]) => +k.some((q) => g.held.has(q));
    aim.x = clamp(aim.x + (h("right", "d") - h("left", "a")) * speed * dt, 0, d.W); aim.y = clamp(aim.y + (h("down", "s") - h("up", "w")) * speed * dt, 0, d.H);
    if (s.on) s.hold += dt;
  } };
};

// ---------- Darts ----------
const darts: GameDef = {
  modes: ["301 vs computer", "501 vs computer", "301 alone"], best: "low", unit: "darts",
  run(g) {
    const W = 480, H = 540, CX = W / 2, CY = 296, K = 1.17, d = canvas(g, W, H, "Dart board"), solo = g.mode.includes("alone"), goal = parseInt(g.mode, 10);
    const left = [goal, goal], aim = { x: CX, y: CY - 103 * K }, stuck: { x: number; y: number; who: number }[] = [];
    let who = 0, thrown = 0, opened = goal, t = 0, ph: "aim" | "fly" | "wait" = "aim", fly = { x: 0, y: 0, k: 0 }, wait = 0, note = "", used = 0, turn: string[] = [], think = 0;
    const face = document.createElement("canvas"); face.width = face.height = 960;
    { const c = face.getContext("2d")!, f = new Draw(c, 480, 480, face); c.scale(2, 2); f.circle(240, 240, 232, "#17211f");
      const seg = (r0: number, r1: number, i: number, col: string) => { const a = (i / 20) * Math.PI * 2 - Math.PI / 2 - Math.PI / 20; c.fillStyle = col; c.beginPath(); c.arc(240, 240, r1 * K, a, a + Math.PI / 10); c.arc(240, 240, r0 * K, a + Math.PI / 10, a, true); c.fill(); };
      for (const i of range(20)) { const a = i % 2 === 0, w = a ? "#22302c" : "#f0e2c0", r = a ? "#c8452b" : "#1f7a53"; seg(15.9, 99, i, w); seg(99, 107, i, r); seg(107, 162, i, w); seg(162, 170, i, r); const q = (i / 20) * Math.PI * 2; f.text(DART_ORDER[i], 240 + Math.sin(q) * 184 * K, 241 - Math.cos(q) * 184 * K, 21, "#fbf3e1"); }
      for (const i of range(20)) { const q = ((i + 0.5) / 20) * Math.PI * 2; f.line(240 + Math.sin(q) * 16 * K, 240 - Math.cos(q) * 16 * K, 240 + Math.sin(q) * 170 * K, 240 - Math.cos(q) * 170 * K, "#9aa7a1", 1); }
      for (const r of [99, 107, 162, 170]) f.ring(240, 240, r * K, "#9aa7a1", 1); f.circle(240, 240, 15.9 * K, "#1f7a53"); f.circle(240, 240, 6.35 * K, "#c8452b"); }
    const sway = () => { const h = ctl.s.on ? ctl.s.hold : 0, amp = ctl.s.on ? (h < 0.9 ? 24 - h * 21 : 5 + Math.max(0, h - 2) * 9) : 24; return { x: aim.x + Math.sin(t * 2.3) * amp + Math.sin(t * 5.1) * amp * 0.25, y: aim.y + Math.cos(t * 1.9) * amp + Math.sin(t * 4.3) * amp * 0.25 }; };
    const launch = (x: number, y: number) => { fly = { x, y, k: 0 }; ph = "fly"; g.sfx("move"); };
    const ctl = steady(g, d, aim, () => ph === "aim" && !who, () => { const p = sway(); launch(p.x, p.y); }, 130);
    const say = () => g.msg(who ? "The computer is throwing." : "Hold to steady your hand, let go to throw. Finish on exactly 0.");
    const land = () => {
      const r = dartAt((fly.x - CX) / K, (fly.y - CY) / K); stuck.push({ x: fly.x, y: fly.y, who }); thrown++; if (!who) g.score(++used);
      left[who] -= r.pts; turn.push(r.name); note = r.name; tone(r.pts ? 210 : 120, 0, 0.06, "square", 0.07); if (r.m > 1) g.sfx("good");
      if (left[who] === 0) return g.over({ won: !who, title: who ? "The computer checks out" : `Finished in ${used} darts`, detail: who ? `You had ${left[0]} left.` : solo ? `That is ${(goal / used).toFixed(1)} points a dart.` : `The computer still needed ${left[1]}.` });
      const bust = left[who] < 0;
      if (bust) { left[who] = opened; note = "Bust, too many points"; g.sfx("bad"); }
      if (bust || thrown === 3) { ph = "wait"; wait = 1.3; } else { ph = "aim"; think = 0.7; }
    };
    g.loop((dt) => {
      t += dt; ctl.step(dt);
      if (ph === "aim" && who && (think -= dt) < 0) { // aims at the triple 20, then at the number that finishes
        const need = left[1], n = need > 60 ? 20 : need <= 20 ? need : need % 3 === 0 && need / 3 <= 20 ? need / 3 : need === 25 || need === 50 ? 25 : need % 2 === 0 && need / 2 <= 20 ? need / 2 : Math.min(20, need - 1), R = n === 25 ? 0 : need <= 20 ? 134 : need % 3 === 0 && need / 3 === n ? 103 : need % 2 === 0 && need / 2 === n ? 166 : need > 60 ? 103 : 134, a = (DART_ORDER.indexOf(n) / 20) * Math.PI * 2, e = 21;
        launch(CX + (R ? Math.sin(a) * R * K : 0) + gauss() * e, CY - (R ? Math.cos(a) * R * K : 0) + gauss() * e);
      }
      if (ph === "fly" && (fly.k += dt * 3.4) >= 1) land();
      if (ph === "wait" && !g.ended && (wait -= dt) < 0) { if (!solo) who = 1 - who; thrown = 0; opened = left[who]; stuck.length = 0; turn = []; note = ""; ph = "aim"; think = 1; say(); }
      d.clear("#7a4a2c"); for (const i of range(8)) { d.rect(i * 60, 0, 58, H, i % 2 ? "#83512f" : "#7c4b2b"); }
      d.circle(CX + 5, CY + 8, 236, "rgba(23,33,31,.35)"); d.c.drawImage(face, CX - 240, CY - 240, 480, 480);
      const dart = (x: number, y: number, w: number, s = 1) => { d.line(x, y, x + 9 * s, y + 15 * s, "#cfd8d3", 2.5 * s); d.line(x + 9 * s, y + 15 * s, x + 17 * s, y + 29 * s, P.ink, 5 * s); d.poly([x + 15 * s, y + 25 * s, x + 32 * s, y + 34 * s, x + 25 * s, y + 46 * s, x + 17 * s, y + 31 * s], w ? P.sea : P.gold); };
      stuck.forEach((s) => dart(s.x, s.y, s.who)); if (ph === "fly") { const k = fly.k; dart(fly.x + (1 - k) * 60, fly.y + (1 - k) * 190 - Math.sin(k * 3) * 40, who, 2.4 - 1.4 * k); }
      if (ph === "aim" && !who) { const p = sway(); d.ring(p.x, p.y, 13, "#fffaf0", 5); d.ring(p.x, p.y, 13, P.tomato, 2.5); d.circle(p.x, p.y, 3, "#fffaf0"); d.circle(p.x, p.y, 2, P.tomato); if (ctl.s.on) d.ring(p.x, p.y, 20, P.gold, 4, -Math.PI / 2, -Math.PI / 2 + Math.min(1, ctl.s.hold / 0.9) * Math.PI * 2); }
      const card = (x: number, name: string, n: number, on: boolean) => { d.rect(x, 8, 128, 46, on ? P.gold : "#fffaf0", 8); d.text(name, x + 10, 31, 14, P.ink, "left"); d.text(n, x + 118, 32, 26, P.ink, "right"); };
      card(8, "You", left[0], !who); if (!solo) card(W - 136, "Comp.", left[1], !!who);
      d.text(turn.join(", "), CX, H - 12, 15, "#fffaf0"); if (ph === "wait" || g.ended) { d.rect(CX - 100, 10, 200, 42, P.ink, 8); d.text(note, CX, 32, 17, P.gold); }
    });
    say();
  },
};

// ---------- Archery ----------
const archery: GameDef = {
  modes: ["Standing target", "Moving target"], best: "high",
  run(g) {
    const W = 640, H = 440, d = canvas(g, W, H, "Archery range"), moving = g.mode === "Moving target", N = 10, bits = new Bits();
    const DIST = [18, 18, 30, 30, 50, 50, 50, 70, 70, 70], RINGS = ["#fffaf0", "#22302c", "#3b8fc0", "#d8492e", "#f0b433"];
    let n = 0, t = 0, wind = 0, ph: "aim" | "fly" | "show" = "aim", fly = { x: 0, y: 0, k: 0 }, wait = 0, got: number[] = [], hits: { dx: number; dy: number }[] = [], label = "";
    const aim = { x: 250, y: 250 }, dist = () => DIST[Math.min(n, N - 1)], R = () => ({ 18: 104, 30: 86, 50: 68, 70: 54 })[dist()]!, cy = 212;
    const cx = () => W / 2 + (moving ? Math.sin(t * (0.7 + n * 0.05)) * 170 : 0);
    const next = () => { wind = +(between(-1, 1) * (1 + n * 0.42)).toFixed(1); ph = "aim"; if (n && DIST[n] !== DIST[n - 1]) hits = []; g.msg(`Arrow ${n + 1} of ${N}. Hold to draw, let go to shoot. Aim into the wind.`); };
    const sway = () => { const h = ctl.s.on ? ctl.s.hold : 0, amp = ctl.s.on ? (h < 0.9 ? 20 - h * 18 : 3.8 + Math.max(0, h - 2.2) * 10) : 14; return { x: aim.x + Math.sin(t * 2.1) * amp + Math.sin(t * 4.7) * amp * 0.3, y: aim.y + Math.cos(t * 1.7) * amp }; };
    const ctl = steady(g, d, aim, () => ph === "aim", () => { const p = sway(), weak = Math.max(0, 0.8 - ctl.s.hold); fly = { x: p.x + wind * dist() * 0.16, y: p.y + weak * 130, k: 0 }; ph = "fly"; g.sfx("move"); }, 150);
    const land = () => {
      const dx = fly.x - cx(), dy = fly.y - cy, r = Math.hypot(dx, dy), pts = Math.max(0, 10 - Math.floor((r / R()) * 10));
      if (pts) { hits.push({ dx, dy }); bits.burst(fly.x, fly.y, pts > 8 ? P.gold : "#fffaf0", pts > 8 ? 22 : 8); tone(170, 0, 0.08, "square", 0.08); } if (pts > 8) g.sfx("good"); if (!pts) g.sfx("bad");
      got.push(pts); label = pts ? `${pts}` : "Miss"; g.add(pts); ph = "show"; wait = 1.2;
    };
    g.loop((dt) => {
      t += dt; ctl.step(dt);
      if (ph === "fly" && (fly.k += dt * (3.6 - dist() / 40)) >= 1) land();
      if (ph === "show" && (wait -= dt) < 0) { n++; if (n >= N) g.over({ won: g.points >= 60, title: `${g.points} of 100`, detail: g.points >= 90 ? "Olympic form." : g.points >= 60 ? "A steady round." : "Watch the flag and wait until the sight calms down." }); else next(); }
      d.clear("#a9d8e6"); d.circle(540, 70, 30, "#fbe58f"); for (const [x, s] of [[90, 1], [330, 0.7], [470, 1.1]]) { const X = ((x + t * wind * 5) % (W + 160) + W + 160) % (W + 160) - 80; ell(d, X, 62 * s, 44 * s, 14 * s, "#eaf5f6"); ell(d, X + 18 * s, 52 * s, 24 * s, 14 * s, "#eaf5f6"); }
      for (const i of range(14)) { d.poly([i * 50 - 20, 250, i * 50 + 12, 176 + ((i * 37) % 30), i * 50 + 44, 250], "#4d8f6c"); }
      d.rect(0, 246, W, H, "#8cc07a"); for (const i of range(5)) d.rect(0, 262 + i * i * 11, W, 6 + i * 5, "#7fb46d"); d.poly([W / 2 - 60, 246, W / 2 + 60, 246, W / 2 + 230, H, W / 2 - 230, H], "#a5cf90");
      const X = cx(), r = R(); d.line(X - r * 0.6, cy + r * 0.5, X - r * 0.8, cy + r + 46, "#7a4a2c", 7); d.line(X + r * 0.6, cy + r * 0.5, X + r * 0.8, cy + r + 46, "#7a4a2c", 7); ell(d, X, cy + r + 46, r, 8, "rgba(23,33,31,.2)");
      d.circle(X, cy, r + 5, "#c9a366"); for (const i of range(10)) { d.circle(X, cy, r * (1 - i / 10), RINGS[i >> 1]); if (i) d.ring(X, cy, r * (1 - i / 10), i === 3 || i === 2 ? "#8a948f" : "rgba(23,33,31,.35)", 1); }
      const shaft = (x: number, y: number, s: number) => { d.line(x, y, x + 5 * s, y + 26 * s, "#4b3423", 3 * s); d.poly([x + 4 * s, y + 18 * s, x + 11 * s, y + 24 * s, x + 11 * s, y + 34 * s, x + 5 * s, y + 28 * s], P.tomato); d.poly([x + 4 * s, y + 18 * s, x - 2 * s, y + 25 * s, x - 1 * s, y + 35 * s, x + 5 * s, y + 28 * s], "#fffaf0"); };
      hits.forEach((q) => shaft(X + q.dx, cy + q.dy, 0.8));
      if (ph === "fly") { const k = fly.k; shaft(W / 2 + (fly.x - W / 2) * k, H + (fly.y - H) * k - Math.sin(k * Math.PI) * 46, 3.2 - 2.4 * k); }
      // bow
      const pull = ph === "aim" && ctl.s.on ? Math.min(1, ctl.s.hold / 0.9) : 0, p = sway(), bx = W / 2 + (p.x - W / 2) * 0.55 + 70; d.c.strokeStyle = "#7a4a2c"; d.c.lineWidth = 11; d.c.lineCap = "round"; d.c.beginPath(); d.c.moveTo(bx - 26 - pull * 8, H - 190 + pull * 12); d.c.quadraticCurveTo(bx + 50, H - 90, bx - 6, H + 40); d.c.stroke(); d.line(bx - 26 - pull * 8, H - 190 + pull * 12, bx - 34 - pull * 46, H + 10, "#fffaf0", 2);
      if (ph === "aim") { d.ring(p.x, p.y, 16, "#fffaf0", 5); d.ring(p.x, p.y, 16, P.ink, 2); d.circle(p.x, p.y, 3.5, P.tomato); if (ctl.s.on) d.ring(p.x, p.y, 24, P.gold, 5, -Math.PI / 2, -Math.PI / 2 + pull * Math.PI * 2); }
      d.rect(10, 10, 158, 58, "#fffaf0", 8); d.text(`Wind ${Math.abs(wind)} m/s`, 22, 28, 15, P.ink, "left"); d.text(`Distance ${dist()} m`, 22, 50, 14, "#4b5a56", "left");
      const L = 20 + Math.abs(wind) * 14, s = Math.sign(wind) || 1; d.line(230, 18, 230, 74, "#4b3423", 4); d.poly([230, 20, 230 + s * L, 30 + Math.sin(t * 7) * 3, 230, 42], P.tomato);
      got.forEach((v, i) => { d.circle(W - 226 + i * 23, 28, 10.5, v > 8 ? P.gold : v ? "#fffaf0" : "#e6a797"); d.text(v, W - 226 + i * 23, 29, 13, P.ink); }); for (const i of range(N - got.length)) d.ring(W - 226 + (got.length + i) * 23, 28, 9, "#4b5a56", 2);
      bits.draw(d, dt); if (ph === "show") { d.rect(W / 2 - 46, 330, 92, 56, P.ink, 10); d.text(label, W / 2, 359, label === "Miss" ? 24 : 34, P.gold); }
    });
    next();
  },
};

// ---------- Air hockey ----------
const airHockey: GameDef = {
  modes: ["Easy", "Medium", "Hard", "2 players"], live: true,
  run(g) {
    const W = 380, H = 580, d = canvas(g, W, H, "Air hockey table"), M = 14, PR = 16, MR = 28, GW = 74, WIN = 7, bits = new Bits(), two = g.mode === "2 players", lvl = ["Easy", "Medium", "Hard"].indexOf(g.mode);
    const puck = { x: W / 2, y: H / 2 + 60, vx: 0, vy: 0 }, score = [0, 0], mal = [{ x: W / 2, y: H - 90, tx: W / 2, ty: H - 90, vx: 0, vy: 0 }, { x: W / 2, y: 90, tx: W / 2, ty: 90, vx: 0, vy: 0 }];
    let wait = 0, slow = 0, off = 0, flash = 0;
    const keep = (i: number) => { const m = mal[i]; m.tx = clamp(m.tx, M + MR, W - M - MR); m.ty = clamp(m.ty, i ? M + MR : H / 2 + MR, i ? H / 2 - MR : H - M - MR); };
    // Both halves react to their own finger, so two people can play on one screen.
    const owner = new Map<number, number>(), put = (e: PointerEvent) => { const p = d.pos(e); if (e.type === "pointerdown") owner.set(e.pointerId, two && p.y < H / 2 ? 1 : 0); const i = owner.get(e.pointerId) ?? (e.pointerType === "mouse" ? 0 : -1); if (i < 0 || g.ended) return; mal[i].tx = p.x; mal[i].ty = p.y - (e.pointerType === "touch" ? (i ? -34 : 34) : 0); keep(i); };
    d.el.style.touchAction = "none"; g.on(d.el, "pointerdown", put); g.on(d.el, "pointermove", put); for (const k of ["pointerup", "pointercancel"]) g.on(d.el, k, (e: PointerEvent) => owner.delete(e.pointerId));
    const serve = (to: number) => { puck.x = W / 2; puck.y = H / 2 + (to ? -60 : 60); puck.vx = puck.vy = 0; wait = 0.7; slow = 0; };
    g.loop((dt) => {
      const h = (...k: string[]) => +k.some((q) => g.held.has(q)), V = 460 * dt;
      const kx = two ? h("right") - h("left") : h("right", "d") - h("left", "a"), ky = two ? h("down") - h("up") : h("down", "s") - h("up", "w");
      if (kx || ky) { mal[0].tx = mal[0].x + kx * V; mal[0].ty = mal[0].y + ky * V; keep(0); }
      if (two) { const x = h("d") - h("a"), y = h("s") - h("w"); if (x || y) { mal[1].tx = mal[1].x + x * V; mal[1].ty = mal[1].y + y * V; keep(1); } }
      else {
        const m = mal[1], near = puck.y < H / 2 + 10, sp = [190, 290, 420][lvl]; off += (Math.random() - 0.5) * 60 * dt; off = clamp(off, -[34, 20, 9][lvl], [34, 20, 9][lvl]);
        let tx = W / 2 + (puck.x - W / 2) * 0.45, ty = 78;
        if (near && wait <= 0) { if (puck.y < m.y - 4) { tx = puck.x + (puck.x < W / 2 ? 46 : -46); ty = puck.y - 40; } else if (Math.abs(puck.vy) < 260 || puck.vy > 0) { tx = puck.x + off; ty = puck.y - 6; } else { tx = puck.x + puck.vx * 0.12 + off; ty = 96; } }
        const l = Math.hypot(tx - m.x, ty - m.y) || 1, k = Math.min(1, (sp * dt) / l); m.tx = m.x + (tx - m.x) * k; m.ty = m.y + (ty - m.y) * k; keep(1);
      }
      wait -= dt; flash -= dt;
      const n = 8, s = dt / n;
      const from = mal.map((m) => ({ x: m.x, y: m.y }));
      mal.forEach((m) => { const l = Math.hypot(m.tx - m.x, m.ty - m.y), k = Math.min(1, (1500 * dt) / (l || 1)); m.vx = dt ? ((m.tx - m.x) * k) / dt : 0; m.vy = dt ? ((m.ty - m.y) * k) / dt : 0; });
      for (let i = 0; i < n && !g.ended; i++) {
        mal.forEach((m, j) => { m.x = from[j].x + m.vx * s * (i + 1); m.y = from[j].y + m.vy * s * (i + 1); });
        if (wait > 0) continue;
        puck.x += puck.vx * s; puck.y += puck.vy * s;
        const inGoal = Math.abs(puck.x - W / 2) < GW - PR * 0.6;
        if (puck.x < M + PR || puck.x > W - M - PR) { puck.x = clamp(puck.x, M + PR, W - M - PR); puck.vx *= -0.92; tone(300, 0, 0.03, "square", 0.03); }
        if (!inGoal && (puck.y < M + PR || puck.y > H - M - PR)) { puck.y = clamp(puck.y, M + PR, H - M - PR); puck.vy *= -0.92; tone(300, 0, 0.03, "square", 0.03); }
        for (const m of mal) {
          const dx = puck.x - m.x, dy = puck.y - m.y, l = Math.hypot(dx, dy) || 1;
          if (l >= PR + MR) continue;
          const nx = dx / l, ny = dy / l, v = (puck.vx - m.vx) * nx + (puck.vy - m.vy) * ny;
          puck.x = m.x + nx * (PR + MR); puck.y = m.y + ny * (PR + MR);
          if (v < 0) { puck.vx -= 1.75 * v * nx; puck.vy -= 1.75 * v * ny; if (-v > 90) { g.sfx("hit"); bits.burst(puck.x - nx * PR, puck.y - ny * PR, P.gold, 5, 120); } }
          puck.x = clamp(puck.x, M + PR, W - M - PR); if (!inGoal) puck.y = clamp(puck.y, M + PR, H - M - PR);
        }
        const sp = Math.hypot(puck.vx, puck.vy); if (sp > 980) { puck.vx *= 980 / sp; puck.vy *= 980 / sp; }
        if (puck.y < -PR || puck.y > H + PR) {
          const w = puck.y < 0 ? 0 : 1; score[w]++; flash = 0.9; bits.burst(W / 2, w ? H - 20 : 20, w ? P.sea : P.tomato, 26, 260); g.sfx(w && !two ? "bad" : "good");
          if (score[w] >= WIN) g.over({ won: two || !w, title: two ? (w ? "Blue wins" : "Red wins") : w ? "The computer wins" : "You win", detail: `${score[0]} to ${score[1]}` }); else serve(1 - w);
          break;
        }
      }
      const f = Math.pow(0.86, dt); puck.vx *= f; puck.vy *= f;
      // A puck resting out of reach goes back to the middle.
      slow = wait <= 0 && Math.hypot(puck.vx, puck.vy) < 14 ? slow + dt : 0; if (slow > 5) serve(puck.y < H / 2 ? 1 : 0);
      d.clear("#7a4a2c"); d.rect(M - 4, M - 4, W - 2 * M + 8, H - 2 * M + 8, "#fffaf0", 20); d.rect(M, M, W - 2 * M, H - 2 * M, "#eaf3f0", 16);
      for (const y of range(15)) for (const x of range(9)) d.circle(M + 24 + x * 38, M + 24 + y * 36, 1.6, "#c3d2cc");
      d.line(M, H / 2, W - M, H / 2, P.tomato, 4); d.ring(W / 2, H / 2, 52, P.tomato, 4); d.ring(W / 2, M, GW, P.sea, 4, 0, Math.PI); d.ring(W / 2, H - M, GW, P.tomato, 4, Math.PI, 0);
      d.rect(W / 2 - GW, 0, GW * 2, M + 2, P.ink); d.rect(W / 2 - GW, H - M - 2, GW * 2, M + 2, P.ink);
      d.text(score[1], W - M - 26, H / 2 - 32, 38, P.sea); d.text(score[0], W - M - 26, H / 2 + 35, 38, "#c8452b");
      ell(d, puck.x + 2, puck.y + 5, PR, PR, "rgba(23,33,31,.22)"); d.circle(puck.x, puck.y, PR, P.ink); d.ring(puck.x, puck.y, PR - 5, P.gold, 2.5);
      mal.forEach((m, i) => { const c = i ? ["#2478ad", "#17567f"] : ["#e2553a", "#a8351c"]; ell(d, m.x + 3, m.y + 7, MR, MR, "rgba(23,33,31,.25)"); d.circle(m.x, m.y, MR, c[1]); d.circle(m.x, m.y - 2, MR - 3, c[0]); d.circle(m.x, m.y, 13, c[1]); d.circle(m.x, m.y - 4, 12, "#fffaf0"); });
      bits.draw(d, dt, 0); if (flash > 0) { d.rect(W / 2 - 64, H / 2 - 26, 128, 52, P.ink, 10); d.text("GOAL", W / 2, H / 2 + 1, 30, P.gold); }
    });
    g.msg(two ? "Red: arrows or drag below the line. Blue: WASD or drag above it. First to 7." : "Move your red mallet with the mouse, a finger or the arrows. First to 7 wins.");
  },
};

export const games: Record<string, GameDef> = { bowling, darts, archery, "air-hockey": airHockey };
