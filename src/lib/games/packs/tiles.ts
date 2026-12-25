import { G, GameDef, HUES, P, btn, canvas, clamp, dirOf, grid, h, near, pad, pick, pointer, range, rnd, row, shuffle, tone } from "./shared.ts";

const codeBreaker: GameDef = {
  modes: ["4 pegs", "5 pegs"], best: "low", unit: "guesses",
  run(g) {
    const n = +g.mode[0], C = 6 + (n - 4) * 2, code = range(n).map(() => rnd(C)), rows = 10, names = ["red", "yellow", "green", "blue", "purple", "light blue", "pink", "brown"];
    let cur: number[] = [], turn = 0;
    const lines = range(rows).map(() => ({ pegs: range(n).map((k) => h("i", { "data-k": k })), marks: range(n).map(() => h("i")) }));
    const el = h("div.gx-code", { role: "log", "aria-label": "Your guesses" }, ...lines.map((l, r) => h("div.ln", {}, h("span.no", {}, r + 1), h("div.pg", {}, ...l.pegs), h("div.mk", {}, ...l.marks))));
    const dot = (e: HTMLElement, c?: number) => { e.style.background = c === undefined ? "" : HUES[c]; e.textContent = c === undefined ? "" : String(c + 1); };
    const draw = () => { lines.forEach((l, r) => l.pegs[0].closest(".ln")!.classList.toggle("now", r === turn && !g.ended)); if (turn < rows) lines[turn].pegs.forEach((p, k) => dot(p, cur[k])); };
    const add = (c: number) => { if (cur.length < n && !g.ended) { cur.push(c); g.sfx("tap"); draw(); } };
    function go() {
      if (cur.length < n || g.ended) return g.msg(`Pick ${n} colours first.`);
      const exact = cur.filter((c, k) => c === code[k]).length, all = range(C).reduce((s, c) => s + Math.min(cur.filter((x) => x === c).length, code.filter((x) => x === c).length), 0);
      lines[turn].marks.forEach((m, k) => m.classList.add(k < exact ? "hit" : k < all ? "near" : "no"));
      draw(); turn++; g.score(turn);
      g.msg(`Guess ${turn}: ${exact} in the right place, ${all - exact} right colour in the wrong place.`);
      const guess = cur; cur = [];
      if (exact === n) return g.over({ won: true, title: "Code cracked", detail: `In ${turn} guesses` });
      if (turn === rows) return g.over({ won: false, title: "Out of guesses", detail: `The code was ${code.map((c) => names[c]).join(", ")}.` });
      void guess; g.sfx("move"); draw();
    }
    g.el.append(el, h("div.gx-dots", {}, ...range(C).map((c) => h("button", { style: { background: HUES[c] }, "aria-label": names[c], onclick: () => add(c) }, c + 1))), row(btn("Take back", () => { cur.pop(); draw(); }), btn("Check guess", go, "main")));
    g.onKey((k) => { if (+k >= 1 && +k <= C) add(+k - 1); if (k === "backspace") { cur.pop(); draw(); } if (k === "enter") go(); });
    g.score(0); draw(); g.msg("Black mark: right colour and place. White mark: right colour, wrong place.");
  },
};

const SHAPES = ["1", "11", "1/1", "111", "1/1/1", "11/11", "11/10", "11/01", "10/11", "01/11", "1111", "1/1/1/1", "111/010", "010/111", "111/100", "111/001", "100/111", "001/111", "110/011", "011/110", "111/111", "11/11/11", "111/111/111", "11111", "1/1/1/1/1", "10/10/11", "01/01/11", "100/100/111", "111/001/001"].map((s) => s.split("/").map((r) => [...r].map(Number)));
const blockPuzzle: GameDef = {
  best: "high",
  run(g) {
    const n = 8, W = 420, u = 46, ox = (W - u * n) / 2, oy = 14, H = oy + u * n + 150, d = canvas(g, W, H, "Block puzzle board and three pieces");
    const b: number[] = Array(64).fill(-1);
    type Pc = { s: number[][]; c: number; x: number; y: number; used: boolean };
    let tray: Pc[] = [], held: Pc | null = null, combo = 0, flash: number[] = [], kx = 3, ky = 3, key = false;
    const deal = () => { tray = range(3).map((k) => ({ s: pick(SHAPES), c: rnd(6), x: 20 + k * 130 + 60, y: oy + u * n + 78, used: false })); };
    const fits = (s: number[][], x: number, y: number) => s.every((r, j) => r.every((v, i) => !v || (x + i >= 0 && x + i < n && y + j >= 0 && y + j < n && b[(y + j) * n + x + i] < 0)));
    const any = (p: Pc) => range(64).some((i) => fits(p.s, i % n, (i / n) | 0));
    const tile = (x: number, y: number, s: number, c: string) => { d.rect(x + 1, y + 1, s - 2, s - 2, c, s * 0.14); d.rect(x + s * 0.18, y + s * 0.14, s * 0.64, s * 0.12, "rgba(255,255,255,.35)", 3); };
    const spot = (): [number, number] => (key ? [kx, ky] : [Math.round((held!.x - (held!.s[0].length * u) / 2 - ox) / u), Math.round((held!.y - (held!.s.length * u) / 2 - oy) / u)]);
    function draw() {
      d.clear("#efe2c2"); d.rect(ox - 7, oy - 7, u * n + 14, u * n + 14, "#8b5e34", 10);
      for (const i of range(64)) { const x = ox + (i % n) * u, y = oy + ((i / n) | 0) * u; d.rect(x + 1, y + 1, u - 2, u - 2, (((i % n) >> 2) + (i >> 5)) % 2 ? "#d9bd8a" : "#e2c999", 5); if (b[i] >= 0) tile(x, y, u, HUES[b[i]]); if (flash.includes(i)) d.rect(x, y, u, u, "rgba(255,255,255,.85)", 5); }
      if (held) { const [x, y] = spot(), ok = fits(held.s, x, y); if (ok || key) held.s.forEach((r, j) => r.forEach((v, i) => { if (v) { d.c.globalAlpha = 0.55; tile(ox + (x + i) * u, oy + (y + j) * u, u, ok ? HUES[held!.c] : "#8a8a80"); d.c.globalAlpha = 1; } })); }
      for (const p of tray) { if (p.used) continue; const s = p === held && !key ? u : 23, w = p.s[0].length * s, hh = p.s.length * s; d.c.globalAlpha = any(p) ? 1 : 0.35; p.s.forEach((r, j) => r.forEach((v, i) => v && tile(p.x - w / 2 + i * s, p.y - hh / 2 + j * s, s, HUES[p.c]))); d.c.globalAlpha = 1; if (p === held && key) d.box(p.x - 58, p.y - 60, 116, 120, P.ink, 2, 8); }
    }
    const home = (p: Pc) => { p.x = 20 + tray.indexOf(p) * 130 + 60; p.y = oy + u * n + 78; };
    function drop() {
      const p = held!, [x, y] = spot();
      if (!fits(p.s, x, y)) { if (!key) { held = null; home(p); } g.sfx("bad"); return draw(); }
      held = null;
      let cells = 0;
      p.s.forEach((r, j) => r.forEach((v, i) => { if (v) { b[(y + j) * n + x + i] = p.c; cells++; } }));
      p.used = true;
      const lines = range(n).flatMap((k) => [range(n).map((i) => k * n + i), range(n).map((i) => i * n + k)]).filter((l) => l.every((i) => b[i] >= 0));
      combo = lines.length ? combo + 1 : 0;
      g.add(cells + lines.length * lines.length * 10 * Math.max(1, combo));
      if (lines.length) { flash = lines.flat(); flash.forEach((i) => (b[i] = -1)); g.sfx("good"); if (combo > 1) g.msg(`Combo ×${combo}`); g.after(140, () => { flash = []; draw(); }); } else g.sfx("tap");
      if (tray.every((q) => q.used)) deal();
      draw();
      if (!tray.some((q) => !q.used && any(q))) g.over({ won: false, title: "No room left", detail: "None of the pieces fit." });
    }
    pointer(g, d, { down: (q) => { key = false; held = tray.find((p) => !p.used && Math.abs(q.x - p.x) < 64 && Math.abs(q.y - p.y) < 68) ?? null; if (held) { held.x = q.x; held.y = q.y - 60; draw(); } }, move: (q) => { if (held && !key) { held.x = q.x; held.y = q.y - 60; draw(); } }, up: () => { if (held && !key) drop(); } });
    g.onKey((k) => { if ("123".includes(k) && tray[+k - 1] && !tray[+k - 1].used) { held = tray[+k - 1]; key = true; kx = clamp(kx, 0, n - held.s[0].length); ky = clamp(ky, 0, n - held.s.length); } const q = dirOf(k); if (q && held) { kx = clamp(kx + (q === "left" ? -1 : q === "right" ? 1 : 0), 0, n - held.s[0].length); ky = clamp(ky + (q === "up" ? -1 : q === "down" ? 1 : 0), 0, n - held.s.length); } if (k === "space" && held && key) return drop(); draw(); });
    deal(); g.score(0); draw(); g.msg("Drag pieces onto the board. Full rows and columns clear.");
  },
};

const GEM = ["circle", "square", "tri", "diamond", "hex", "drop"];
const match3: GameDef = {
  modes: ["30 moves", "60 seconds"], best: "high",
  run(g) {
    const n = 8, W = 440, u = W / n, d = canvas(g, W, W, "Match three board");
    type T = { k: number; y: number; x: number; pop: number };
    let b: (T | null)[] = [], sel = -1, busy = false, left = g.mode === "30 moves" ? 30 : 60, cur = 0, chain = 0, keys = false;
    const sat = (i: number, k: number) => { const x = i % n, y = (i / n) | 0; return (x > 1 && b[i - 1]?.k === k && b[i - 2]?.k === k) || (y > 1 && b[i - n]?.k === k && b[i - 2 * n]?.k === k); };
    const fill = () => { do { b = []; for (const i of range(64)) { let k; do k = rnd(6); while (sat(i, k)); b.push({ k, x: i % n, y: (i / n) | 0, pop: 0 }); } } while (!anyMove()); };
    const found = () => { const s = new Set<number>(); for (const i of range(64)) { const k = b[i]?.k, x = i % n, y = (i / n) | 0; if (k === undefined) continue; if (x < n - 2 && b[i + 1]?.k === k && b[i + 2]?.k === k) [i, i + 1, i + 2].forEach((j) => s.add(j)); if (y < n - 2 && b[i + n]?.k === k && b[i + 2 * n]?.k === k) [i, i + n, i + 2 * n].forEach((j) => s.add(j)); } return s; };
    const sw = (i: number, j: number) => { [b[i], b[j]] = [b[j], b[i]]; };
    const anyMove = () => range(64).some((i) => [i + 1, i + n].some((j) => { if (j > 63 || (j === i + 1 && j % n === 0)) return false; sw(i, j); const r = found().size > 0; sw(i, j); return r; }));
    const gem = (t: T) => { const x = (t.x + 0.5) * u, y = (t.y + 0.5) * u, r = u * 0.36 * (1 - t.pop), c = HUES[t.k], dk = "rgba(23,33,31,.22)"; if (r <= 0) return; const s = GEM[t.k]; const shape = (rr: number, col: string) => { if (s === "circle") d.circle(x, y, rr, col); else if (s === "square") d.rect(x - rr * 0.9, y - rr * 0.9, rr * 1.8, rr * 1.8, col, rr * 0.3); else if (s === "tri") d.poly([x, y - rr, x + rr, y + rr * 0.8, x - rr, y + rr * 0.8], col); else if (s === "diamond") d.poly([x, y - rr * 1.12, x + rr * 0.95, y, x, y + rr * 1.12, x - rr * 0.95, y], col); else if (s === "hex") d.poly(range(6).flatMap((a) => [x + Math.cos((a * Math.PI) / 3) * rr, y + Math.sin((a * Math.PI) / 3) * rr]), col); else d.poly(range(10).flatMap((a) => { const q = a % 2 ? rr * 0.52 : rr * 1.1; return [x + Math.sin((a * Math.PI) / 5) * q, y - Math.cos((a * Math.PI) / 5) * q]; }), col); }; shape(r, c); shape(r * 0.55, dk); };
    let t = 0;
    g.loop((dt) => {
      if (g.mode !== "30 moves" && g.running && !g.ended) { t += dt; if (t >= 1) { t -= 1; left--; tell(); if (left <= 0) return end(); } }
      for (const q of b) if (q) { const i = b.indexOf(q), x = i % n, y = (i / n) | 0, s = dt * 13; q.x += clamp(x - q.x, -s, s); q.y += clamp(y - q.y, -s, s); if (q.pop) q.pop = Math.min(1, q.pop + dt * 6); }
      d.clear("#2b3d38"); for (const i of range(64)) d.rect((i % n) * u + 1.5, ((i / n) | 0) * u + 1.5, u - 3, u - 3, ((i % n) + ((i / n) | 0)) % 2 ? "#34493f" : "#3a5147", 6);
      if (sel >= 0) d.box((sel % n) * u + 3, ((sel / n) | 0) * u + 3, u - 6, u - 6, P.cream, 3, 6);
      b.forEach((q) => q && gem(q));
      if (keys) d.box((cur % n) * u + 2, ((cur / n) | 0) * u + 2, u - 4, u - 4, P.gold, 2, 6);
    });
    const tell = () => g.msg(g.mode === "30 moves" ? `${left} moves left` : `${left} seconds left`);
    const end = () => g.over({ won: true, title: "Time to count up", detail: `${g.points} points` });
    async function settle() {
      for (chain = 1; ; chain++) {
        const f = found(); if (!f.size) break;
        f.forEach((i) => (b[i]!.pop = 0.01)); g.add(f.size * 10 * chain); tone(440 + chain * 110, 0, 0.12);
        await g.wait(190); if (g.ended) return;
        f.forEach((i) => (b[i] = null));
        for (const x of range(n)) { let w = n - 1; for (let y = n - 1; y >= 0; y--) { const q = b[y * n + x]; if (q) { b[y * n + x] = null; b[w-- * n + x] = q; } } for (let k = 0; w >= 0; w--, k++) b[w * n + x] = { k: rnd(6), x, y: -1 - k, pop: 0 }; }
        await g.wait(300); if (g.ended) return;
      }
      if (!anyMove()) { fill(); g.msg("No matches left, new board."); }
      busy = false;
      if (left <= 0) end();
    }
    async function trySwap(i: number, j: number) {
      busy = true; sel = -1; sw(i, j); g.sfx("move"); await g.wait(110);
      if (!found().size) { sw(i, j); g.sfx("bad"); busy = false; return; }
      if (g.mode === "30 moves") { left--; tell(); }
      await settle();
    }
    let from = -1;
    const at = (p: { x: number; y: number }) => clamp((p.y / u) | 0, 0, 7) * n + clamp((p.x / u) | 0, 0, 7);
    const choose = (i: number) => { if (busy) return; if (sel >= 0 && near(sel, n).includes(i)) void trySwap(sel, i); else sel = sel === i ? -1 : i; };
    pointer(g, d, { down: (p) => { keys = false; from = at(p); choose(from); }, move: (p, on) => { if (!on || busy || from < 0 || sel < 0) return; const j = at(p); if (j !== from && near(from, n).includes(j)) { void trySwap(from, j); from = -1; } } });
    d.el.tabIndex = 0;
    g.onKey((k) => { keys = true; const q = dirOf(k); if (q) { const j = cur + { left: -1, right: 1, up: -n, down: n }[q]; if (near(cur, n).includes(j)) cur = j; } if (k === "space" || k === "enter") choose(cur); });
    fill(); g.score(0); tell();
  },
};

const flood: GameDef = {
  modes: ["10×10", "14×14"], best: "low", unit: "moves",
  run(g) {
    const n = parseInt(g.mode), C = 6, max = n === 10 ? 20 : 27, d = canvas(g, 440, 440, "Colour field"), u = 440 / n, b = range(n * n).map(() => rnd(C)), names = ["Red", "Yellow", "Green", "Blue", "Purple", "Light blue"];
    const area = () => { const s = new Set([0]), q = [0]; while (q.length) for (const j of near(q.pop()!, n)) if (!s.has(j) && b[j] === b[0]) { s.add(j); q.push(j); } return s; };
    const draw = () => b.forEach((c, i) => d.rect((i % n) * u, ((i / n) | 0) * u, u + 0.5, u + 0.5, HUES[c]));
    function go(c: number) { if (c === b[0] || g.ended) return; area().forEach((i) => (b[i] = c)); g.add(1); g.sfx("pop"); draw(); g.msg(`${max - g.points} moves left`); if (area().size === n * n) g.over({ won: true, title: "One colour", detail: `${g.points} of ${max} moves` }); else if (g.points >= max) g.over({ won: false, title: "Out of moves", detail: `${area().size} of ${n * n} squares taken` }); }
    pointer(g, d, { down: (p) => go(b[clamp((p.y / u) | 0, 0, n - 1) * n + clamp((p.x / u) | 0, 0, n - 1)]) });
    g.onKey((k) => { if (+k >= 1 && +k <= C) go(+k - 1); });
    g.el.append(h("div.gx-dots", {}, ...range(C).map((c) => h("button", { style: { background: HUES[c] }, "aria-label": names[c], onclick: () => go(c) }, c + 1))));
    g.score(0); draw(); g.msg(`Spread from the top left corner. ${max} moves.`);
  },
};

const PIECES: [string, string][] = [["....1111........", "#8fd0e3"], ["11.11....", "x"], [".1.111...", "#b06a9c"], [".1111....", "#47b885"], ["11..11...", "#e2553a"], ["1..111...", "#4a96c9"], ["..1111...", "#f07f2e"]];
const blockDrop: GameDef = {
  best: "high", live: true,
  run(g) {
    const W = 10, H = 20, u = 24, d = canvas(g, W * u + 110, H * u, "Falling blocks");
    const b: (string | 0)[][] = range(H).map(() => Array(W).fill(0));
    type S = { m: number[][]; c: string; x: number; y: number };
    const make = (k: number): S => { if (k === 1) return { m: [[1, 1], [1, 1]], c: P.gold, x: 4, y: 0 }; const [s, c] = PIECES[k], n = Math.sqrt(s.length); return { m: range(n).map((r) => range(n).map((q) => +(s[r * n + q] === "1"))), c, x: (W - n) >> 1, y: k ? 0 : -1 }; };
    let bag: number[] = [], t = 0, lines = 0, hold: number | null = null, swapped = false, kind = 0, lock = 0, rep = 0, repK = "", wipe: number[] = [], wt = 0, seen = 0;
    const next = () => { while (bag.length < 5) bag.push(...shuffle(range(7))); return bag.shift()!; };
    kind = next(); let p = make(kind);
    const hit = (m: number[][], x: number, y: number) => m.some((r, j) => r.some((v, i) => v && (x + i < 0 || x + i >= W || y + j >= H || (y + j >= 0 && b[y + j][x + i]))));
    const level = () => 1 + ((lines / 10) | 0);
    const move = (dx: number) => { if (!wipe.length && !hit(p.m, p.x + dx, p.y)) { p.x += dx; lock = 0; tone(260, 0, 0.03); } };
    const turn = () => { if (wipe.length) return; const n = p.m.length, m = range(n).map((r) => range(n).map((c) => p.m[n - 1 - c][r])); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, -1], [2, 0], [-2, 0], [1, -1], [-1, -1]]) if (!hit(m, p.x + dx, p.y + dy)) { p.m = m; p.x += dx; p.y += dy; lock = 0; g.sfx("move"); return; } };
    const spawn = (k: number) => { kind = k; p = make(k); lock = 0; if (hit(p.m, p.x, p.y)) g.over({ won: false, title: "Stacked out", detail: `${lines} lines, level ${level()}` }); };
    function land() { p.m.forEach((r, j) => r.forEach((v, i) => { if (v && p.y + j >= 0) b[p.y + j][p.x + i] = p.c; })); g.sfx("hit"); swapped = false; wipe = range(H).filter((r) => b[r].every(Boolean)); if (wipe.length) { wt = 0.22; g.sfx(wipe.length > 3 ? "win" : "good"); } else spawn(next()); }
    const drop = () => { if (wipe.length) return; let k = 0; while (!hit(p.m, p.x, p.y + 1)) { p.y++; k++; } g.add(k * 2); land(); };
    const swap = () => { if (swapped || wipe.length) return; const k = hold; hold = kind; spawn(k ?? next()); swapped = true; };
    const cell = (x: number, y: number, c: string, s = u) => { d.rect(x + 0.5, y + 0.5, s - 1, s - 1, c, 3); d.rect(x + 3, y + 3, s - 6, 3, "rgba(255,255,255,.35)", 1); };
    g.loop((dt) => {
      const soft = g.held.has("down") || g.held.has("s"); // read live, so a pause or a lost key-up cannot leave it stuck
      if (repK && !g.held.has(repK) && !g.held.has(repK === "left" ? "a" : "d")) repK = "";
      if (dt) seen = performance.now();
      if (g.running) {
        if (wipe.length) { wt -= dt; if (wt <= 0) { for (const r of wipe) { b.splice(r, 1); b.unshift(Array(W).fill(0)); } g.add([0, 100, 300, 500, 800][wipe.length] * level()); lines += wipe.length; g.msg(`Level ${level()}, ${lines} lines`); wipe = []; spawn(next()); } }
        else {
          if (repK && (rep -= dt) <= 0) { rep = 0.045; move(repK === "left" ? -1 : 1); }
          t += dt; const sp = soft ? 0.04 : Math.max(0.07, 0.8 * 0.85 ** (level() - 1));
          if (hit(p.m, p.x, p.y + 1)) { lock += dt; if (lock > 0.45) { land(); t = 0; } } else if (t >= sp) { t = 0; p.y++; if (soft) g.add(1); }
        }
      }
      d.clear(P.night); d.rect(0, 0, W * u, H * u, "#1c2d28"); for (let i = 1; i < W; i++) d.line(i * u, 0, i * u, H * u, "#233731", 1);
      b.forEach((r, y) => r.forEach((c, x) => c && cell(x * u, y * u, wipe.includes(y) ? "#fff" : c)));
      if (!wipe.length) { let gy = p.y; while (!hit(p.m, p.x, gy + 1)) gy++; p.m.forEach((r, j) => r.forEach((v, i) => { if (v) { d.box((p.x + i) * u + 2, (gy + j) * u + 2, u - 4, u - 4, p.c, 1.5, 3); cell((p.x + i) * u, (p.y + j) * u, p.c); } })); }
      const side = (label: string, k: number | null, y: number) => { d.text(label, W * u + 55, y, 13, "#a8b9b1"); if (k !== null) { const q = make(k), s = 17, w = q.m[0].length * s; q.m.forEach((r, j) => r.forEach((v, i) => v && cell(W * u + 55 - w / 2 + i * s, y + 14 + j * s, q.c, s))); } };
      while (bag.length < 3) bag.push(...shuffle(range(7)));
      side("Next", bag[0], 24); side("", bag[1], 86); side("", bag[2], 148); side("Hold", hold, 250);
    });
    g.onKey((k, e) => { if (e?.repeat) return; if (k === "left" || k === "a") { move(-1); repK = "left"; rep = 0.17; } else if (k === "right" || k === "d") { move(1); repK = "right"; rep = 0.17; } else if (k === "up" || k === "w") turn(); else if (k === "space" && performance.now() - seen < 200) drop(); // the press that starts or resumes must not drop
      else if (k === "c") swap(); });
    let sx = 0, sy = 0, mv = false;
    pointer(g, d, { down: (q) => { sx = q.x; sy = q.y; mv = false; }, move: (q, on) => { if (!on) return; if (Math.abs(q.x - sx) > u) { move(Math.sign(q.x - sx)); sx = q.x; mv = true; } if (q.y - sy > 90) { drop(); sy = 1e9; mv = true; } }, up: () => { if (!mv) turn(); } });
    pad(g, "left", "up:Turn", "down", "right", "space:Drop", "c:Hold");
    g.score(0); g.msg("Arrows move and turn, space drops, C holds.");
  },
};

const bubble: GameDef = {
  modes: ["Easy", "Hard"], best: "high",
  run(g) {
    const C = g.mode === "Easy" ? 4 : 6, W = 420, H = 560, r = 17.5, cols = 12, dy = r * 1.74, d = canvas(g, W, H, "Bubble shooter");
    let rows: (number | -1)[][] = range(7).map(() => range(cols).map(() => rnd(C))), off = 0, aim = -Math.PI / 2, cur = rnd(C), nxt = rnd(C), shots = 0;
    let fly: { x: number; y: number; vx: number; vy: number } | null = null;
    const fall: { x: number; y: number; vy: number; c: number; t: number }[] = [], X = (j: number, i: number) => r + i * 2 * r * 0.98 + ((j + off) % 2 ? r : 0), Y = (j: number) => r + j * dy, ok = (j: number, i: number) => j >= 0 && i >= 0 && i < cols - ((j + off) % 2 ? 1 : 0);
    rows.forEach((q, j) => q.forEach((_, i) => { if (!ok(j, i)) q[i] = -1; }));
    const nb = (j: number, i: number) => { const s = (j + off) % 2 ? 1 : 0; return [[j, i - 1], [j, i + 1], [j - 1, i - 1 + s], [j - 1, i + s], [j + 1, i - 1 + s], [j + 1, i + s]].filter(([a, b]) => ok(a, b) && rows[a]?.[b] >= 0); };
    const ball = (x: number, y: number, c: number, a = 1) => { d.c.globalAlpha = a; d.circle(x, y, r - 1, HUES[c]); d.circle(x - 5, y - 6, 4, "rgba(255,255,255,.5)"); d.c.globalAlpha = 1; };
    const live = () => { const s = [...new Set(rows.flat().filter((c) => c >= 0))]; return s.length ? pick(s) : rnd(C); };
    const flood = (j: number, i: number, same: boolean) => { const k = (a: number, b: number) => a * 99 + b, s = new Set([k(j, i)]), q = [[j, i]]; while (q.length) { const [a, b] = q.pop()!; for (const [e, f] of nb(a, b)) if (!s.has(k(e, f)) && (!same || rows[e][f] === rows[j][i])) { s.add(k(e, f)); q.push([e, f]); } } return s; };
    function stick() {
      let bj = 0, bi = 0, bd = 1e9;
      for (let j = 0; j <= rows.length; j++) for (let i = 0; i < cols; i++) if (ok(j, i) && !(rows[j]?.[i] >= 0)) { const q = Math.hypot(X(j, i) - fly!.x, Y(j) - fly!.y); if (q < bd) { bd = q; bj = j; bi = i; } }
      while (rows.length <= bj) rows.push(Array(cols).fill(-1));
      rows[bj][bi] = cur; fly = null; shots++;
      const grp = flood(bj, bi, true), drop = (k: number) => { const j = (k / 99) | 0, i = k % 99; fall.push({ x: X(j, i), y: Y(j), vy: -60 - rnd(80), c: rows[j][i], t: 1 }); rows[j][i] = -1; };
      if (grp.size > 2) {
        grp.forEach(drop);
        const safe = new Set<number>(); rows[0].forEach((c, i) => { if (c >= 0) flood(0, i, false).forEach((k) => safe.add(k)); });
        let loose = 0; rows.forEach((q, j) => q.forEach((c, i) => { if (c >= 0 && !safe.has(j * 99 + i)) { drop(j * 99 + i); loose++; } }));
        g.add(grp.size * 10 + loose * 25); g.sfx("good");
      } else g.sfx("tap");
      while (rows.length && rows[rows.length - 1].every((c) => c < 0)) rows.pop();
      if (!rows.length) return g.over({ won: true, title: "Board cleared", detail: `${shots} shots` });
      if (shots % 7 === 0) { off = 1 - off; rows.unshift(range(cols).map((i) => (ok(0, i) ? live() : -1))); rows[0] = rows[0].map((c, i) => (ok(0, i) ? c : -1)); }
      cur = rows.flat().includes(nxt) ? nxt : live(); nxt = live();
      if (Y(rows.length - 1) > H - 90) g.over({ won: false, title: "The bubbles reached the line", detail: `${shots} shots` });
    }
    const shoot = () => { if (!fly && !g.ended) { fly = { x: W / 2, y: H - 34, vx: Math.cos(aim) * 760, vy: Math.sin(aim) * 760 }; g.sfx("pop"); } };
    g.loop((dt) => {
      const turn = +g.held.has("right") - +g.held.has("left"); aim = clamp(aim + turn * dt * 1.6, -Math.PI + 0.15, -0.15);
      for (let k = 0; k < 4 && fly; k++) { fly.x += (fly.vx * dt) / 4; fly.y += (fly.vy * dt) / 4; if (fly.x < r) { fly.x = r; fly.vx *= -1; } if (fly.x > W - r) { fly.x = W - r; fly.vx *= -1; } if (fly.y < r || rows.some((q, j) => q.some((c, i) => c >= 0 && Math.hypot(X(j, i) - fly!.x, Y(j) - fly!.y) < r * 1.75))) stick(); }
      d.clear("#eaf3ee"); d.rect(0, H - 72, W, 72, "#cfe3d8"); d.line(0, H - 72, W, H - 72, "#8fb7a3", 2);
      let x = W / 2, y = H - 34, vx = Math.cos(aim), vy = Math.sin(aim); for (let k = 0; k < 24 && !fly; k++) { x += vx * 18; y += vy * 18; if (x < r || x > W - r) { vx *= -1; x += vx * 18; } if (y < r || rows.some((q, j) => q.some((c, i) => c >= 0 && Math.hypot(X(j, i) - x, Y(j) - y) < r * 1.6))) break; if (k) d.circle(x, y, 2.6, "#7c9a8c"); }
      rows.forEach((q, j) => q.forEach((c, i) => c >= 0 && ball(X(j, i), Y(j), c)));
      for (const f of fall) { f.vy += 900 * dt; f.y += f.vy * dt; f.t -= dt * 1.4; ball(f.x, f.y, f.c, Math.max(0, f.t)); } while (fall.length && fall[0].t <= 0) fall.shift();
      if (fly) ball(fly.x, fly.y, cur); else ball(W / 2, H - 34, cur); d.text("Next", 40, H - 56, 12, "#3e5a4d"); ball(40, H - 32, nxt);
    });
    const to = (p: { x: number; y: number }) => (aim = clamp(Math.atan2(Math.min(p.y - (H - 34), -8), p.x - W / 2), -Math.PI + 0.15, -0.15));
    pointer(g, d, { down: to, move: to, up: (p) => { to(p); shoot(); } });
    g.onKey((k) => { if (k === "space") shoot(); });
    g.score(0); g.msg("Aim and release. Three or more of a colour pop. A new row drops every 7 shots.");
  },
};

const merge: GameDef = {
  best: "high",
  run(g) {
    const W = 380, H = 520, R = [13, 18, 25, 32, 40, 49, 58, 69, 81, 95, 110], d = canvas(g, W, H, "Fruit box"), top = 92;
    const F: [string, string][] = [["#c8374a", "Cherry"], ["#e8586b", "Strawberry"], ["#7a4c9a", "Grape"], ["#f2a33a", "Kumquat"], ["#f07f2e", "Orange"], ["#d9372c", "Apple"], ["#d9cf6a", "Pear"], ["#f5a9a0", "Peach"], ["#f3cf45", "Pineapple"], ["#a9cf6b", "Melon"], ["#3f8f4e", "Watermelon"]];
    type B = { x: number; y: number; px: number; py: number; k: number; age: number; a: number };
    let bs: B[] = [], x = W / 2, cur = rnd(4), nxt = rnd(4), cool = 0, over = 0;
    const fruit = (X: number, Y: number, k: number, a = 0) => { const r = R[k], [c] = F[k]; d.at(X, Y, a, () => { d.circle(0, 0, r, c); d.c.save(); d.c.beginPath(); d.c.arc(0, 0, r, 0, 7); d.c.clip(); if (k === 10 || k === 9) for (const q of [-0.62, -0.2, 0.22, 0.64]) { d.c.strokeStyle = k === 10 ? "#2a6b38" : "#d5e8a8"; d.c.lineWidth = r * 0.1; d.c.beginPath(); d.c.ellipse(0, 0, Math.abs(q) * r + 1, r, 0, q < 0 ? 1.57 : -1.57, q < 0 ? 4.71 : 1.57); d.c.stroke(); } if (k === 8) for (let q = -3; q < 4; q++) { d.line(q * r * 0.4 - r, -r, q * r * 0.4 + r, r, "#d9a92f", 2); d.line(q * r * 0.4 + r, -r, q * r * 0.4 - r, r, "#d9a92f", 2); } if (k === 1) for (const [p, q] of [[-0.4, 0.1], [0.3, -0.1], [0, 0.5], [0.5, 0.4], [-0.1, -0.3]]) d.circle(p * r, q * r, 1.4, "#fde7b0"); d.circle(-r * 0.38, -r * 0.42, r * 0.2, "rgba(255,255,255,.4)"); d.c.restore(); if (k !== 8) { d.line(0, -r + 1, r * 0.1, -r - r * 0.16, "#5b3a29", Math.max(2, r * 0.07)); d.c.fillStyle = "#4c9a57"; d.c.beginPath(); d.c.ellipse(r * 0.26, -r - r * 0.08, r * 0.2, r * 0.09, -0.4, 0, 7); d.c.fill(); } else for (const q of [-0.5, 0, 0.5]) d.poly([q * r * 0.4 - 7, -r + 4, q * r * 1.1, -r - r * 0.34, q * r * 0.4 + 7, -r + 4], "#4c9a57"); const e = Math.max(1.6, r * 0.07); d.circle(-r * 0.24, r * 0.08, e, P.ink); d.circle(r * 0.24, r * 0.08, e, P.ink); d.ring(0, r * 0.14, r * 0.14, P.ink, Math.max(1.2, r * 0.045), 0.2, 2.94); }); };
    const drop = () => { if (cool > 0 || g.ended) return; bs.push({ x, y: 48, px: x, py: 46, k: cur, age: 0, a: 0 }); cur = nxt; nxt = rnd(4); cool = 0.55; g.sfx("tap"); };
    const lim = () => (x = clamp(x, R[cur] + 8, W - R[cur] - 8));
    function step(dt: number) {
      // Capped: pushing overlapping fruit apart must not fire one out of the box.
      for (const b of bs) { const vx = clamp((b.x - b.px) * 0.992, -300 * dt, 300 * dt), vy = clamp((b.y - b.py) * 0.996, -150 * dt, 1200 * dt); b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 1500 * dt * dt; b.age += dt; }
      for (let it = 0; it < 6; it++) {
        for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
          const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, m = R[a.k] + R[b.k], q = Math.hypot(dx, dy) || 0.01;
          if (q >= m) continue;
          if (a.k === b.k && a.k < 10) { const n: B = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, px: 0, py: 0, k: a.k + 1, age: 1, a: a.a }; n.px = n.x; n.py = n.y; bs = bs.filter((c) => c !== a && c !== b); bs.push(n); g.add(((n.k * (n.k + 1)) / 2) * 2); tone(300 + n.k * 60, 0, 0.14, "sine"); if (n.k === 10) { g.sfx("win"); g.msg("You grew a watermelon."); } return; }
          const s = (m - q) / q / 2, wa = R[b.k] ** 2 / (R[a.k] ** 2 + R[b.k] ** 2); a.x -= dx * s * 2 * wa; a.y -= dy * s * 2 * wa; b.x += dx * s * 2 * (1 - wa); b.y += dy * s * 2 * (1 - wa);
        }
        for (const b of bs) { const r = R[b.k]; if (b.x < r + 8) b.x = r + 8; if (b.x > W - r - 8) b.x = W - r - 8; if (b.y > H - r - 8) { b.y = H - r - 8; b.px += (b.x - b.px) * 0.12; } }
      }
      for (const b of bs) b.a += (b.x - b.px) / R[b.k];
    }
    g.loop((dt) => {
      const k = +g.held.has("right") - +g.held.has("left"); x += k * 260 * dt; lim(); cool -= dt;
      if (dt) for (let q = 0; q < 3; q++) step(dt / 3);
      const high = bs.some((b) => b.age > 1.6 && b.y - R[b.k] < top); over = high ? over + dt : 0;
      d.clear("#fbf0d6"); d.rect(0, 0, W, H, "#fbf0d6"); d.rect(0, top - 8, 8, H, "#b98550"); d.rect(W - 8, top - 8, 8, H, "#b98550"); d.rect(0, H - 8, W, 8, "#b98550"); d.c.setLineDash([8, 7]); d.line(8, top, W - 8, top, high ? P.tomato : "#d9b98a", 2); d.c.setLineDash([]);
      if (cool < 0.3) { d.line(x, 48 + R[cur], x, H - 10, "rgba(139,94,52,.18)", 2); fruit(x, 48, cur); }
      bs.forEach((b) => fruit(b.x, b.y, b.k, b.a)); d.text("Next", W - 36, 16, 12, "#7a5a36"); d.c.save(); d.c.translate(W - 36, 46); d.c.scale(0.6, 0.6); fruit(0, 0, nxt); d.c.restore();
      if (over > 1.4) g.over({ won: false, title: "The box is full", detail: `Biggest fruit: ${F[Math.max(...bs.map((b) => b.k))][1]}` });
    });
    pointer(g, d, { down: (p) => { x = p.x; lim(); }, move: (p) => { x = p.x; lim(); }, up: drop });
    g.onKey((k) => { if (k === "space" || k === "down") drop(); });
    g.score(0); g.msg("Release to drop. Two of the same fruit become the next size up.");
  },
};

export const games: Record<string, GameDef> = { "code-breaker": codeBreaker, "block-puzzle": blockPuzzle, "match-3": match3, "color-flood": flood, "block-drop": blockDrop, "bubble-shooter": bubble, "fruit-merge": merge };
