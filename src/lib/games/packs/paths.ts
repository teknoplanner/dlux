import { G, GameDef, HUES, P, btn, canvas, clamp, dirOf, Dir, grid, h, near, pad, pick, pointer, range, rnd, row, shuffle, swipe, tone, Draw } from "./shared.ts";
import { boxesMake, Bridge, bridgePath, bridgesMake, bridgesOk, flowMake, loopMake, loopCount, loopOk, mazeMake, near4, near8, queensMake, Room, tentsMake, tentsOk, unblockMake } from "../logic.ts";

const queens: GameDef = {
  modes: ["6×6", "7×7", "8×8", "9×9"], timed: true,
  run(g) {
    const n = +g.mode[0], { reg, sol } = queensMake(n), v = Array(n * n).fill(0);
    const tint = ["#f3b8a8", "#f8dc92", "#a9dfbf", "#a9cfe6", "#d8b4cf", "#dfe5e1", "#f6c6cf", "#cdb08f", "#d3df8f"];
    const b = grid(g, n, n, { cls: "gx-queens", max: 460, gap: 0, label: "Queens board", click: (i) => { v[i] = (v[i] + 1) % 3; g.sfx("tap"); draw(); }, alt: (i) => { v[i] = v[i] === 2 ? 0 : 2; draw(); } });
    b.cells.forEach((c, i) => { c.style.background = tint[reg[i]]; const e = (j: number, ok: boolean) => (ok && reg[j] === reg[i] ? "1px" : "2.5px"); c.style.borderWidth = `${e(i - n, i >= n)} ${e(i + 1, i % n < n - 1)} ${e(i + n, i < n * n - n)} ${e(i - 1, i % n > 0)}`; });
    function draw() {
      const q = range(n * n).filter((i) => v[i] === 2);
      const bad = new Set(q.filter((i) => q.some((j) => j !== i && (i % n === j % n || ((i / n) | 0) === ((j / n) | 0) || reg[i] === reg[j] || near8(i, n, n).includes(j)))));
      b.cells.forEach((c, i) => { c.textContent = ["", "×", "♛\uFE0E"][v[i]]; c.classList.toggle("q", v[i] === 2); c.classList.toggle("bad", bad.has(i)); c.setAttribute("aria-label", `Row ${((i / n) | 0) + 1}, column ${(i % n) + 1}, region ${reg[i] + 1}, ${["empty", "marked", "queen"][v[i]]}`); });
      if (q.length === n && !bad.size) g.over({ won: true, title: "Every queen is safe" });
    }
    g.el.append(b.el, row(btn("Hint", () => { const s = sol.filter((i) => v[i] !== 2); if (!s.length) return; const i = pick(s); range(n * n).forEach((j) => { if (v[j] === 2 && !sol.includes(j)) v[j] = 0; }); v[i] = 2; draw(); }), btn("Clear", () => { v.fill(0); draw(); })));
    g.msg("Tap once for a mark, twice for a queen. One per row, column and colour, never touching.");
    draw();
  },
};

const tents: GameDef = {
  modes: ["6×6", "8×8", "10×10"], timed: true,
  run(g) {
    const n = parseInt(g.mode), t = tentsMake(n), T = new Set(t.trees), v = Array(n * n).fill(0), W = n + 1;
    const cell = (k: number) => { const x = k % W, y = (k / W) | 0; return x < n && y < n ? y * n + x : -1; };
    const b = grid(g, W, W, { cls: "gx-tents", max: 480, gap: 2, label: "Camp site", click: (k) => { const i = cell(k); if (i < 0 || T.has(i)) return; v[i] = (v[i] + 1) % 3; g.sfx("tap"); draw(); } });
    function draw() {
      const tents = range(n * n).filter((i) => v[i] === 2);
      b.cells.forEach((c, k) => {
        const i = cell(k), x = k % W, y = (k / W) | 0;
        if (i < 0) {
          if (x === n && y === n) { c.className = "gx-cell blank"; c.setAttribute("disabled", ""); return; }
          const want = x === n ? t.rows[y] : t.cols[x], have = tents.filter((j) => (x === n ? ((j / n) | 0) === y : j % n === x)).length;
          c.className = `gx-cell count${have === want ? " done" : have > want ? " bad" : ""}`; c.textContent = String(want); c.tabIndex = -1;
          return;
        }
        c.className = `gx-cell ${T.has(i) ? "tree" : ["", "grass", "tent"][v[i]]}${v[i] === 2 && near8(i, n, n).some((j) => v[j] === 2) ? " bad" : ""}`;
        c.setAttribute("aria-label", T.has(i) ? "Tree" : ["Empty", "Grass", "Tent"][v[i]]);
      });
      if (tentsOk(n, t.trees, tents, t.rows, t.cols)) g.over({ won: true, title: "Camp is ready" });
    }
    g.el.append(b.el, row(btn("Clear", () => { v.fill(0); draw(); })));
    g.msg("Tap once for grass, twice for a tent. Every tree gets one tent beside it.");
    draw();
  },
};

const loop: GameDef = {
  modes: ["5×5", "7×7", "9×9"], timed: true,
  run(g) {
    const n = +g.mode[0], { clue } = loopMake(n), on = new Set<string>(), no = new Set<string>(), S = 460, m = 26, u = (S - m * 2) / n;
    const d = canvas(g, S, S, "Loop puzzle: join dots into one closed loop");
    let hov = "";
    const near = (x: number, y: number) => {
      let best = "", bd = u * 0.45;
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
        if (i < n) { const q = Math.hypot(x - (m + (i + 0.5) * u), y - (m + j * u)); if (q < bd) { bd = q; best = `h,${i},${j}`; } }
        if (j < n) { const q = Math.hypot(x - (m + i * u), y - (m + (j + 0.5) * u)); if (q < bd) { bd = q; best = `v,${i},${j}`; } }
      }
      return best;
    };
    const seg = (e: string, c: string, w: number) => { const [t, x, y] = e.split(","), X = m + +x * u, Y = m + +y * u; d.line(X, Y, t === "h" ? X + u : X, t === "v" ? Y + u : Y, c, w); };
    function draw(key = false) {
      d.clear(P.paper);
      if (key && hov) seg(hov, P.gold, 14);
      clue.forEach((c, i) => { if (c < 0) return; const have = loopCount(on, i % n, (i / n) | 0); d.text(c, m + ((i % n) + 0.5) * u, m + (((i / n) | 0) + 0.5) * u, u * 0.42, have > c ? P.tomato : have === c ? "#7b8a83" : P.ink); });
      if (hov && !key && !on.has(hov)) seg(hov, "#d6e8dd", 6);
      no.forEach((e) => { const [t, x, y] = e.split(","); d.text("×", m + (+x + (t === "h" ? 0.5 : 0)) * u, m + (+y + (t === "v" ? 0.5 : 0)) * u, 15, "#8a7a5a"); });
      on.forEach((e) => seg(e, P.leaf, 6));
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) d.circle(m + i * u, m + j * u, 4, P.ink);
    }
    const act = (e: string, mark: boolean) => { if (!e) return; if (mark || on.has(e)) { on.delete(e) || mark ? (no.has(e) ? no.delete(e) : no.add(e)) : 0; } else if (no.has(e)) no.delete(e); else on.add(e); g.sfx("tap"); draw(); if (loopOk(n, clue, on)) g.over({ won: true, title: "Loop closed" }); };
    pointer(g, d, { down: (p) => act(near(p.x, p.y), false), move: (p) => { const e = near(p.x, p.y); if (e !== hov) { hov = e; draw(); } } });
    // Keyboard: arrows hop to the nearest edge on that side (cx, cy on a doubled grid), space toggles.
    let cx = 1, cy = 0;
    d.el.tabIndex = 0;
    g.onKey((k) => { const q = dirOf(k); if (q) { const s = q === "right" || q === "down" ? 1 : -1, side = (v: number) => (v % 2 || v === 2 * n ? v - 1 : v + 1); if (hov) { if (q === "left" || q === "right") { if (cx + s >= 0 && cx + s <= 2 * n) { cx += s; cy = side(cy); } } else if (cy + s >= 0 && cy + s <= 2 * n) { cy += s; cx = side(cx); } } hov = cx % 2 ? `h,${(cx - 1) / 2},${cy / 2}` : `v,${cx / 2},${(cy - 1) / 2}`; draw(true); } if (k === "space") { act(hov, false); if (!g.ended) draw(true); } });
    g.el.append(row(btn("Clear", () => { on.clear(); no.clear(); draw(); })));
    g.msg("Tap between dots to draw a line. Numbers count the lines around them.");
    draw();
  },
};

const bridges: GameDef = {
  modes: ["Easy", "Medium", "Hard"], timed: true,
  run(g) {
    const [n, k] = { Easy: [7, 8], Medium: [9, 14], Hard: [11, 20] }[g.mode]!, { need } = bridgesMake(n, k), S = 480, u = S / n, br: Bridge[] = [];
    const d = canvas(g, S, S, "Islands to connect with bridges"), X = (i: number) => ((i % n) + 0.5) * u, Y = (i: number) => (((i / n) | 0) + 0.5) * u;
    let sel = -1, kc = -1;
    const isl = [...need.keys()], sum = (i: number) => br.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.n, 0);
    const mates = (i: number) => isl.filter((j) => j !== i && (i % n === j % n || ((i / n) | 0) === ((j / n) | 0)) && !bridgePath(n, Math.min(i, j), Math.max(i, j)).some((c) => need.has(c)));
    function draw() {
      d.clear("#cfe6ee");
      for (const b of br) for (const o of b.n === 2 ? [-5, 5] : b.n ? [0] : []) { const v = b.a % n === b.b % n; d.line(X(b.a) + (v ? o : 0), Y(b.a) + (v ? 0 : o), X(b.b) + (v ? o : 0), Y(b.b) + (v ? 0 : o), "#8b5e34", 5); }
      const m = sel >= 0 ? mates(sel) : [];
      for (const i of isl) { const s = sum(i), w = need.get(i)!; d.circle(X(i), Y(i) + 2, u * 0.38, "#8fb7c4"); d.circle(X(i), Y(i), u * 0.38, i === sel ? P.gold : s === w ? P.mint : P.paper); d.ring(X(i), Y(i), u * 0.38, s > w ? P.tomato : m.includes(i) ? P.leaf : P.ink, m.includes(i) ? 4 : 2); d.text(w, X(i), Y(i) + 1, u * 0.36, s > w ? "#b3371f" : P.ink); }
      if (kc >= 0) d.box(X(kc) - u * 0.46, Y(kc) - u * 0.46, u * 0.92, u * 0.92, P.ink, 2, 6);
    }
    function join(i: number, j: number) {
      const a = Math.min(i, j), b = Math.max(i, j), path = bridgePath(n, a, b), old = br.find((q) => q.a === a && q.b === b);
      if (old) { old.n = (old.n + 1) % 3; if (!old.n) br.splice(br.indexOf(old), 1); }
      else { if (br.some((q) => bridgePath(n, q.a, q.b).some((c) => path.includes(c)))) { g.sfx("bad"); return g.msg("Bridges cannot cross."); } br.push({ a, b, n: 1 }); }
      g.sfx("move");
      if (bridgesOk(need, br)) { sel = -1; draw(); g.over({ won: true, title: "All islands connected" }); }
    }
    const tap = (i: number) => { if (i < 0) sel = -1; else if (sel >= 0 && mates(sel).includes(i)) { join(sel, i); sel = -1; } else sel = sel === i ? -1 : i; draw(); };
    pointer(g, d, { down: (p) => { kc = -1; tap(isl.find((i) => Math.hypot(X(i) - p.x, Y(i) - p.y) < u * 0.5) ?? -1); } });
    // Keyboard: arrows move the frame between islands, space selects one, arrows then build and keep it selected.
    g.onKey((k) => {
      const q = dirOf(k);
      if (kc < 0) { if (q || k === "space") { kc = isl[0]; draw(); } return; }
      if (k === "space") { sel = sel < 0 ? kc : -1; return draw(); }
      if (!q) return;
      const s = q === "right" || q === "down" ? 1 : -1, across = q === "left" || q === "right";
      const ahead = (j: number) => s * (across ? (j % n) - (kc % n) : ((j / n) | 0) - ((kc / n) | 0)), off = (j: number) => Math.abs(across ? ((j / n) | 0) - ((kc / n) | 0) : (j % n) - (kc % n));
      const t = (sel >= 0 ? mates(kc).filter((j) => !off(j)) : isl).filter((j) => ahead(j) > 0).sort((a, b) => ahead(a) + off(a) * 2 - ahead(b) - off(b) * 2)[0];
      if (t === undefined) return;
      if (sel >= 0) { join(sel, t); if (g.ended) return; } else kc = t;
      draw();
    });
    g.el.append(row(btn("Clear", () => { br.length = 0; sel = -1; draw(); })));
    g.msg("Tap an island, then a neighbour. Again for a double bridge, a third time removes it.");
    draw();
  },
};

const flow: GameDef = {
  modes: ["5×5", "6×6", "7×7", "8×8"], timed: true,
  run(g) {
    const n = +g.mode[0], segs = flowMake(n, n - 1 + (n > 6 ? 1 : 0)), dot = new Map<number, number>(), S = 440, u = S / n;
    segs.forEach((s, k) => { dot.set(s[0], k); dot.set(s[s.length - 1], k); });
    const path: number[][] = segs.map(() => []), done = (k: number) => path[k].length > 1 && dot.get(path[k][0]) === k && dot.get(path[k][path[k].length - 1]) === k;
    const d = canvas(g, S, S, "Dots to connect in pairs"), X = (i: number) => ((i % n) + 0.5) * u, Y = (i: number) => (((i / n) | 0) + 0.5) * u;
    let cur = -1, kc = 0;
    function draw(showKey = false) {
      d.clear("#1c2b27");
      for (const i of range(n * n)) { const k = path.findIndex((p) => p.includes(i)); d.rect((i % n) * u + 2, ((i / n) | 0) * u + 2, u - 4, u - 4, "#263934", 5); if (k >= 0) { d.c.globalAlpha = 0.22; d.rect((i % n) * u + 2, ((i / n) | 0) * u + 2, u - 4, u - 4, HUES[k], 5); d.c.globalAlpha = 1; } }
      path.forEach((p, k) => p.slice(1).forEach((c, j) => d.line(X(p[j]), Y(p[j]), X(c), Y(c), HUES[k], u * 0.3)));
      dot.forEach((k, i) => { d.circle(X(i), Y(i), u * 0.32, HUES[k]); d.text(k + 1, X(i), Y(i) + 1, u * 0.28, "#15201d"); });
      if (showKey) d.box((kc % n) * u + 3, ((kc / n) | 0) * u + 3, u - 6, u - 6, P.white, 3, 5);
    }
    const start = (i: number) => { const k = dot.get(i) ?? path.findIndex((p) => p.includes(i)); if (k < 0) return; cur = k; if (dot.has(i)) path[k] = [i]; else path[k] = path[k].slice(0, path[k].indexOf(i) + 1); draw(); };
    function step(i: number) {
      if (cur < 0) return;
      const p = path[cur], last = p[p.length - 1], at = p.indexOf(i);
      if (i === last) return;
      if (at >= 0) { path[cur] = p.slice(0, at + 1); return draw(); }
      if (done(cur) || !near(last, n).includes(i) || (dot.has(i) && dot.get(i) !== cur)) return;
      path.forEach((q, k) => { if (k !== cur && q.includes(i)) path[k] = q.slice(0, q.indexOf(i)); });
      p.push(i);
      if (done(cur)) { g.sfx("good"); cur = -1; const full = path.reduce((a, q) => a + q.length, 0) === n * n; if (segs.every((_, k) => done(k))) { if (full) g.over({ won: true, title: "All connected" }); else g.msg("Every pair is joined. Now fill the empty squares too."); } }
      draw();
    }
    const cell = (p: { x: number; y: number }) => clamp((p.y / u) | 0, 0, n - 1) * n + clamp((p.x / u) | 0, 0, n - 1);
    pointer(g, d, { down: (p) => start(cell(p)), move: (p, on) => { if (on && cur >= 0) { const t = cell(p); for (let q = 0; q < n && cur >= 0; q++) { const l = path[cur][path[cur].length - 1]; if (l === t) break; const dx = (t % n) - (l % n), dy = ((t / n) | 0) - ((l / n) | 0); step(Math.abs(dx) > Math.abs(dy) ? l + Math.sign(dx) : l + Math.sign(dy) * n); } } }, up: () => (cur = -1) });
    g.onKey((k) => { const q = dirOf(k); if (k === "space") { if (cur >= 0) cur = -1; else start(kc); } if (q) { const t = kc + (q === "left" ? -1 : q === "right" ? 1 : q === "up" ? -n : n); if (near(kc, n).includes(t)) { kc = t; step(t); if (cur >= 0) kc = path[cur][path[cur].length - 1]; } } draw(true); });
    g.el.append(row(btn("Clear", () => { path.forEach((_, k) => (path[k] = [])); draw(); })));
    g.msg("Drag between matching dots. Fill every square, no crossing.");
    draw();
  },
};

const pipes: GameDef = {
  modes: ["5×5", "7×7", "9×9"], best: "low", unit: "turns",
  run(g) {
    const n = +g.mode[0], sol = mazeMake(n, n), turn = (m: number) => ((m << 1) & 15) | (m >> 3), src = ((n / 2) | 0) * n + ((n / 2) | 0);
    const m = sol.map((v) => { for (let k = rnd(4); k--; ) v = turn(v); return v; }), rot = Array(n * n).fill(0);
    const svg = (v: number) => { const L = [[1, 50, 0], [2, 100, 50], [4, 50, 100], [8, 0, 50]].filter(([b]) => v & b); const one = L.length === 1; return `<svg viewBox="0 0 100 100" aria-hidden="true">${L.map(([, x, y]) => `<path d="M50 50L${x} ${y}"/>`).join("")}<circle cx="50" cy="50" r="${one ? 24 : 12}"/></svg>`; };
    const b = grid(g, n, n, { cls: "gx-pipes", max: 460, gap: 1, label: "Pipes", click: (i, c) => { m[i] = turn(m[i]); rot[i] += 90; (c.firstChild as HTMLElement).style.transform = `rotate(${rot[i]}deg)`; g.add(1); g.sfx("move"); flowOn(); } });
    b.cells.forEach((c, i) => (c.innerHTML = svg(m[i])));
    b.cells[src].classList.add("src");
    function flowOn() {
      const wet = new Set([src]), q = [src];
      while (q.length) { const c = q.pop()!; for (const [bit, dv, back] of [[1, -n, 4], [2, 1, 8], [4, n, 1], [8, -1, 2]]) { const j = c + dv; if (m[c] & bit && near4(c, n, n).includes(j) && m[j] & back && !wet.has(j)) { wet.add(j); q.push(j); } } }
      b.cells.forEach((c, i) => { c.classList.toggle("wet", wet.has(i)); c.setAttribute("aria-label", `Pipe, ${wet.has(i) ? "has water" : "dry"}`); });
      if (wet.size === n * n) g.over({ won: true, title: "Water everywhere it should be", detail: `${g.points} turns` });
    }
    g.el.append(b.el); g.score(0); flowOn();
    g.msg("Tap a pipe to turn it. Every pipe must carry water from the centre.");
  },
};

const boxes: GameDef = {
  modes: ["2 boxes", "3 boxes", "4 boxes"], best: "low", unit: "moves",
  run(g) {
    const k = +g.mode[0], R: Room = boxesMake(k + 5, k + 4, k), { w, h: H } = R, u = 480 / w;
    let man = R.man, bx = [...R.boxes], face = 1, past: [number, number[]][] = [];
    const d = canvas(g, 480, u * H, "Warehouse. Use arrow keys to push boxes.");
    function draw() {
      d.clear("#d9c9a3");
      for (const i of range(w * H)) { const x = (i % w) * u, y = ((i / w) | 0) * u; if (R.wall[i]) { d.rect(x, y, u, u, "#3b4b46"); d.rect(x + 3, y + 3, u - 6, u - 12, "#52655f", 4); } else if (R.goals.includes(i)) { d.ring(x + u / 2, y + u / 2, u * 0.24, P.tomato, 4); d.circle(x + u / 2, y + u / 2, u * 0.08, P.tomato); } }
      for (const i of bx) { const x = (i % w) * u, y = ((i / w) | 0) * u, on = R.goals.includes(i); d.rect(x + 5, y + 5, u - 10, u - 10, on ? "#1f7a53" : "#8b5e34", 5); d.rect(x + 9, y + 9, u - 18, u - 18, on ? P.leaf : "#b98550", 3); d.line(x + 14, y + 14, x + u - 14, y + u - 14, on ? "#1f7a53" : "#8b5e34", 4); d.line(x + u - 14, y + 14, x + 14, y + u - 14, on ? "#1f7a53" : "#8b5e34", 4); }
      const x = ((man % w) + 0.5) * u, y = (((man / w) | 0) + 0.5) * u;
      d.circle(x, y + 2, u * 0.34, P.sea); d.circle(x, y - 4, u * 0.24, "#f3c9a0"); d.rect(x - u * 0.26, y - u * 0.34, u * 0.52, u * 0.16, P.gold, 5); d.circle(x + face * 5 - 4, y - 3, 2.5, P.ink); d.circle(x + face * 5 + 5, y - 3, 2.5, P.ink);
    }
    function move(q: Dir) {
      if (g.ended) return;
      const s = q === "left" ? -1 : q === "right" ? 1 : q === "up" ? -w : w, t = man + s, b = bx.indexOf(t);
      if (q === "left") face = -1; if (q === "right") face = 1;
      if (R.wall[t] || (b >= 0 && (R.wall[t + s] || bx.includes(t + s)))) return draw();
      past.push([man, [...bx]]);
      if (b >= 0) bx[b] = t + s;
      man = t; g.add(1); g.sfx(b >= 0 && R.goals.includes(bx[b]) ? "good" : "move"); draw();
      if (bx.every((i) => R.goals.includes(i))) g.over({ won: true, title: "Everything in place", detail: `${g.points} moves` });
    }
    g.onKey((q) => { const r = dirOf(q); if (r) move(r); if (q === "u" || q === "z") undo(); });
    const undo = () => { const p = past.pop(); if (p) { [man, bx] = p; g.add(-1); draw(); } };
    swipe(g, d.el, move); pad(g, "up", "left", "down", "right");
    g.el.append(row(btn("Undo", undo), btn("Reset room", () => { man = R.man; bx = [...R.boxes]; past = []; g.score(0); draw(); })));
    g.score(0); draw(); g.msg("Push every box onto a red target. You cannot pull.");
  },
};

const unblock: GameDef = {
  modes: ["Easy", "Medium", "Hard"], best: "low", unit: "moves",
  run(g) {
    const { blocks, moves } = unblockMake(...({ Easy: [6, 8], Medium: [10, 11], Hard: [15, 12] } as Record<string, [number, number]>)[g.mode]), s0 = blocks.map((b) => ({ ...b }));
    const el = h("div.gx-park", {}, h("div.exit", { "aria-hidden": "true" }, "EXIT")), cs = blocks.map((b, i) => h("button.car", { class: `${b.v ? "v" : "h"}${i ? ` c${i % 5}` : " me"}`, "aria-label": i ? `${b.v ? "Vertical" : "Horizontal"} vehicle` : "Your red car", style: { width: `${(b.v ? 1 : b.len) * 16.666}%`, height: `${(b.v ? b.len : 1) * 16.666}%` } }, h("i")));
    el.append(...cs); g.el.append(el);
    const put = () => blocks.forEach((b, i) => { cs[i].style.left = `${b.x * 16.666}%`; cs[i].style.top = `${b.y * 16.666}%`; });
    const free = (i: number) => { const occ = new Set(blocks.flatMap((b, j) => (j === i ? [] : range(b.len).map((k) => (b.y + (b.v ? k : 0)) * 6 + b.x + (b.v ? 0 : k))))), b = blocks[i], p = b.v ? b.y : b.x, at = (k: number) => (b.v ? k * 6 + b.x : b.y * 6 + k); let lo = p, hi = p; while (lo > 0 && !occ.has(at(lo - 1))) lo--; while (hi + b.len < 6 && !occ.has(at(hi + b.len))) hi++; return [lo, hi]; };
    const set = (i: number, to: number) => { const b = blocks[i], p = b.v ? b.y : b.x; if (to !== p) { b.v ? (b.y = to) : (b.x = to); g.add(1); g.sfx("move"); } put(); if (!i && b.x === 4) { cs[0].style.left = "110%"; g.over({ won: true, title: "Out of the car park", detail: `${g.points} moves. The shortest route takes ${moves}.` }); } };
    cs.forEach((c, i) => {
      let s = 0, on = false, px = 0;
      c.style.touchAction = "none";
      g.on(c, "pointerdown", (e: PointerEvent) => { if (g.ended) return; on = true; s = blocks[i].v ? e.clientY : e.clientX; px = blocks[i].v ? blocks[i].y : blocks[i].x; try { c.setPointerCapture(e.pointerId); } catch { /* synthetic */ } c.classList.add("drag"); });
      g.on(c, "pointermove", (e: PointerEvent) => { if (!on) return; const [lo, hi] = free(i), b = blocks[i], u = el.clientWidth / 6, p = b.v ? b.y : b.x; px = clamp(p + ((b.v ? e.clientY : e.clientX) - s) / u, lo, hi); c.style[b.v ? "top" : "left"] = `${px * 16.666}%`; });
      for (const t of ["pointerup", "pointercancel"]) g.on(c, t, (e: PointerEvent) => { if (!on) return; on = false; c.classList.remove("drag"); const b = blocks[i]; if (Math.abs((b.v ? e.clientY : e.clientX) - s) > 6) set(i, Math.round(px)); else put(); });
      g.on(c, "keydown", (e: KeyboardEvent) => { const q = dirOf(e.key.replace("Arrow", "").toLowerCase()); if (!q || g.ended) return; e.preventDefault(); e.stopPropagation(); const b = blocks[i], [lo, hi] = free(i), p = b.v ? b.y : b.x, w = (b.v ? q === "up" : q === "left") ? -1 : (b.v ? q === "down" : q === "right") ? 1 : 0; if (w && p + w >= lo && p + w <= hi) set(i, p + w); });
    });
    g.el.append(row(btn("Reset", () => { blocks.forEach((b, i) => Object.assign(b, s0[i])); g.score(0); put(); })));
    g.score(0); put(); g.msg(`Drag vehicles to clear the way for the red car. Best possible: ${moves} moves.`);
  },
};

const maze: GameDef = {
  modes: ["Small", "Medium", "Large"], timed: true,
  run(g) {
    const n = { Small: 11, Medium: 17, Large: 25 }[g.mode]!, m = mazeMake(n, n), S = 500, u = (S - 8) / n, d = canvas(g, S, S, "Maze. Use arrow keys to reach the flag.");
    let at = 0, trail = [0];
    const X = (i: number) => 4 + ((i % n) + 0.5) * u, Y = (i: number) => 4 + (((i / n) | 0) + 0.5) * u;
    function draw() {
      d.clear(P.paper);
      trail.slice(1).forEach((c, k) => d.line(X(trail[k]), Y(trail[k]), X(c), Y(c), "#f3c7a6", u * 0.4));
      const e = n * n - 1; d.rect(X(e) - u * 0.4, Y(e) - u * 0.4, u * 0.8, u * 0.8, P.mint, 3); d.line(X(e) - u * 0.12, Y(e) - u * 0.28, X(e) - u * 0.12, Y(e) + u * 0.28, P.ink, 2); d.poly([X(e) - u * 0.1, Y(e) - u * 0.28, X(e) + u * 0.28, Y(e) - u * 0.12, X(e) - u * 0.1, Y(e) + 0.04 * u], P.leaf);
      d.c.lineCap = "round";
      m.forEach((v, i) => { const x = 4 + (i % n) * u, y = 4 + ((i / n) | 0) * u; if (!(v & 2)) d.line(x + u, y, x + u, y + u, P.ink, 2.5); if (!(v & 4)) d.line(x, y + u, x + u, y + u, P.ink, 2.5); });
      d.box(4, 4, S - 8, S - 8, P.ink, 3);
      d.circle(X(at), Y(at), u * 0.32, P.tomato);
    }
    function go(q: Dir) { const bit = { up: 1, right: 2, down: 4, left: 8 }[q]; if (!(m[at] & bit) || g.ended) return false; at += { up: -n, right: 1, down: n, left: -1 }[q]; if (trail[trail.length - 2] === at) trail.pop(); else trail.push(at); draw(); if (at === n * n - 1) g.over({ won: true, title: "You found the way out" }); return true; }
    // A swipe or drag keeps walking until the corridor branches.
    const run = (q: Dir) => { if (!go(q)) return; let c = q; for (let k = 0; k < n * n && !g.ended; k++) { const ex = (["up", "right", "down", "left"] as Dir[]).filter((x) => m[at] & { up: 1, right: 2, down: 4, left: 8 }[x] && x !== ({ up: "down", down: "up", left: "right", right: "left" } as Record<Dir, Dir>)[c]); if (ex.length !== 1) break; c = ex[0]; go(c); } };
    g.onKey((k) => { const q = dirOf(k); if (q) go(q); });
    swipe(g, d.el, run); pad(g, "up", "left", "down", "right"); draw();
    g.msg("Arrow keys step. A swipe runs to the next junction.");
  },
};

const water: GameDef = {
  modes: ["5 colours", "7 colours", "9 colours"], best: "low", unit: "pours",
  run(g) {
    const n = +g.mode[0], cap = 4, start = shuffle(range(n * cap).map((i) => i % n)), t: number[][] = [...range(n).map((k) => start.slice(k * cap, k * cap + cap)), [], []], first = t.map((x) => [...x]);
    let sel = -1, past: number[][][] = [];
    const el = h("div.gx-tubes", { style: { "--per": Math.ceil((n + 2) / 2) } }), tb = t.map((_, i) => h("button.tube", { onclick: () => tap(i) }));
    el.append(...tb);
    const top = (x: number[]) => { let k = 0; while (k < x.length && x[x.length - 1 - k] === x[x.length - 1]) k++; return k; };
    const names = ["red", "yellow", "green", "blue", "purple", "light blue", "pink", "brown", "lime"];
    const draw = () => t.forEach((x, i) => { tb[i].replaceChildren(...x.map((c) => h("i", { style: { background: HUES[c] } }))); tb[i].classList.toggle("sel", i === sel); tb[i].classList.toggle("done", x.length === cap && top(x) === cap); tb[i].setAttribute("aria-label", `Tube ${i + 1}: ${x.length ? [...x].reverse().map((c) => names[c]).join(", ") : "empty"}`); });
    function tap(i: number) {
      if (g.ended) return;
      if (sel < 0) { if (t[i].length) { sel = i; g.sfx("tap"); } }
      else if (sel === i) sel = -1;
      else {
        const a = t[sel], b = t[i];
        if (a.length && b.length < cap && (!b.length || b[b.length - 1] === a[a.length - 1])) { past.push(t.map((x) => [...x])); for (let k = Math.min(top(a), cap - b.length); k--; ) b.push(a.pop()!); g.add(1); tone(380 + b.length * 70, 0, 0.12, "sine"); sel = -1; }
        else sel = b.length ? i : -1;
      }
      draw();
      if (t.every((x) => !x.length || (x.length === cap && top(x) === cap))) g.over({ won: true, title: "Sorted", detail: `${g.points} pours` });
      else if (!t.some((a, x) => a.length && t.some((b, y) => x !== y && b.length < cap && (!b.length || b[b.length - 1] === a[a.length - 1])))) g.msg("No pour is possible. Undo or reset.");
    }
    g.el.append(el, row(btn("Undo", () => { const p = past.pop(); if (p) { p.forEach((x, i) => (t[i] = x)); g.add(-1); sel = -1; draw(); } }), btn("Reset", () => { first.forEach((x, i) => (t[i] = [...x])); past = []; g.score(0); sel = -1; draw(); })));
    g.score(0); draw(); g.msg("Tap a tube, then where to pour it. Colours only go on the same colour.");
  },
};

const hanoi: GameDef = {
  modes: ["3 discs", "4 discs", "5 discs", "6 discs"], best: "low", unit: "moves",
  run(g) {
    const n = +g.mode[0], peg: number[][] = [range(n).map((i) => n - i), [], []], d = canvas(g, 600, 300, "Three pegs with discs");
    let sel = -1;
    function draw() {
      d.clear("#efe0bd"); d.rect(20, 262, 560, 16, "#8b5e34", 6);
      peg.forEach((p, k) => { const x = 110 + k * 190; d.rect(x - 6, 70, 12, 194, "#a9774a", 6); d.text(k + 1, x, 290, 14, P.ink); p.forEach((s, j) => { const w = 46 + s * 21, up = k === sel && j === p.length - 1; d.rect(x - w / 2, up ? 24 : 236 - j * 28, w, 25, HUES[s - 1], 8); d.text(s, x, (up ? 24 : 236 - j * 28) + 13, 14, P.ink); }); });
    }
    function tap(k: number) {
      if (g.ended) return;
      if (sel < 0) { if (peg[k].length) sel = k; } else if (sel === k) sel = -1;
      else { const a = peg[sel], b = peg[k]; if (!b.length || b[b.length - 1] > a[a.length - 1]) { b.push(a.pop()!); g.add(1); g.sfx("move"); } else { g.sfx("bad"); g.msg("A bigger disc cannot sit on a smaller one."); } sel = -1; }
      draw();
      if (peg[2].length === n) g.over({ won: true, title: "Tower moved", detail: `${g.points} moves. The minimum is ${2 ** n - 1}.` });
    }
    pointer(g, d, { down: (p) => tap(clamp((p.x / 200) | 0, 0, 2)) });
    g.onKey((k) => { if ("123".includes(k)) tap(+k - 1); });
    g.score(0); draw(); g.msg(`Move the tower to peg 3. Minimum: ${2 ** n - 1} moves. Keys 1, 2, 3 work too.`);
  },
};

const peg: GameDef = {
  modes: ["English", "Diamond", "Plus"], best: "low", unit: "pegs left",
  run(g) {
    const n = 7, shape = (i: number) => { const x = i % n, y = (i / n) | 0; return (x > 1 && x < 5) || (y > 1 && y < 5); };
    const start = (i: number) => { const dx = Math.abs((i % n) - 3), dy = Math.abs(((i / n) | 0) - 3); return g.mode === "English" ? i !== 24 : g.mode === "Plus" ? (!dx && dy < 3) || (!dy && dx < 3) : dx + dy < 4 && i !== 24; };
    const on = range(49).map((i) => shape(i) && start(i));
    let sel = -1; const past: boolean[][] = [];
    const jumps = (i: number) => (on[i] ? [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => { const x = (i % n) + 2 * a, y = ((i / n) | 0) + 2 * b, t = y * n + x; return x >= 0 && y >= 0 && x < n && y < n && shape(t) && !on[t] && on[i + a + b * n] ? [t] : []; }) : []);
    const b = grid(g, n, n, { cls: "gx-peg", max: 400, gap: 4, label: "Peg board", click: (i) => {
      if (sel >= 0 && jumps(sel).includes(i)) { past.push([...on]); on[(sel + i) / 2] = false; on[sel] = false; on[i] = true; sel = -1; g.sfx("pop"); } else sel = on[i] ? i : -1;
      draw();
      const left = on.filter(Boolean).length;
      if (left === 1) g.over({ won: true, title: "One peg left", detail: on[24] ? "And it is in the centre." : "Next goal: finish in the centre." });
      else if (!range(49).some((k) => jumps(k).length)) g.over({ won: left < 5, title: `${left} pegs left`, detail: "No jumps remain." });
    } });
    b.cells.forEach((c, i) => { if (!shape(i)) { c.classList.add("blank"); c.setAttribute("disabled", ""); } });
    const draw = () => { const j = sel >= 0 ? jumps(sel) : []; b.cells.forEach((c, i) => { if (!shape(i)) return; c.classList.toggle("on", on[i]); c.classList.toggle("sel", i === sel); c.classList.toggle("can", j.includes(i)); c.setAttribute("aria-label", on[i] ? "Peg" : "Hole"); }); g.score(on.filter(Boolean).length); };
    b.cells[0].tabIndex = -1; b.cells[24].tabIndex = 0;
    g.el.append(b.el, row(btn("Undo", () => { const p = past.pop(); if (p) { p.forEach((x, i) => (on[i] = x)); sel = -1; draw(); } })));
    draw(); g.msg("Jump one peg over another into a hole. Finish with one.");
  },
};

const jigsaw: GameDef = {
  modes: ["12 pieces", "24 pieces", "48 pieces"], timed: true,
  run(g) {
    const [cols, rows] = { "12 pieces": [4, 3], "24 pieces": [6, 4], "48 pieces": [8, 6] }[g.mode]!, W = 700, H = 700, bw = 480, bh = 340, ox = 110, oy = 20, pw = bw / cols, ph = bh / rows;
    const art = document.createElement("canvas"); art.width = bw * 2; art.height = bh * 2;
    const ac = art.getContext("2d")!; ac.scale(2, 2); scene(new Draw(ac, bw, bh, art));
    const d = canvas(g, W, H, "Jigsaw puzzle. Drag pieces into the frame.");
    const tabH = range(cols * rows).map(() => pick([1, -1])), tabV = range(cols * rows).map(() => pick([1, -1]));
    const edge = (p: Path2D, x1: number, y1: number, x2: number, y2: number, t: number) => { if (!t) return p.lineTo(x2, y2); const dx = x2 - x1, dy = y2 - y1, nx = dy * t, ny = -dx * t, q = (a: number, b: number): [number, number] => [x1 + dx * a + nx * b, y1 + dy * a + ny * b], s = 0.2; p.lineTo(...q(0.38, 0)); p.bezierCurveTo(...q(0.42, s * 0.3), ...q(0.28, s), ...q(0.5, s * 1.1)); p.bezierCurveTo(...q(0.72, s), ...q(0.58, s * 0.3), ...q(0.62, 0)); p.lineTo(x2, y2); };
    const ps = range(cols * rows).map((i) => {
      const c = i % cols, r = (i / cols) | 0, p = new Path2D(); p.moveTo(0, 0);
      edge(p, 0, 0, pw, 0, r ? -tabV[i - cols] : 0); edge(p, pw, 0, pw, ph, c < cols - 1 ? tabH[i] : 0); edge(p, pw, ph, 0, ph, r < rows - 1 ? tabV[i] : 0); edge(p, 0, ph, 0, 0, c ? -tabH[i - 1] : 0); p.closePath();
      return { i, c, r, p, x: 0, y: 0, set: false };
    });
    shuffle([...ps]).forEach((p, k) => { const per = Math.ceil(ps.length / (rows > 4 ? 4 : 3)), row = (k / per) | 0; p.x = 20 + (k % per) * ((W - 40 - pw) / Math.max(1, per - 1)); p.y = oy + bh + 30 + row * ((H - oy - bh - 50 - ph) / Math.max(1, Math.ceil(ps.length / per) - 1)); });
    let order = [...ps], held: (typeof ps)[0] | null = null, dx = 0, dy = 0;
    function draw() {
      d.clear("#e6d6b0"); d.rect(ox - 8, oy - 8, bw + 16, bh + 16, "#8b5e34", 6); d.rect(ox, oy, bw, bh, "#f7ecd2");
      d.c.globalAlpha = 0.12; d.c.drawImage(art, ox, oy, bw, bh); d.c.globalAlpha = 1;
      for (const p of [...order].sort((a, b) => +b.set - +a.set)) { const c = d.c; c.save(); c.translate(p.x, p.y); if (p === held) { c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = "#fff"; c.fill(p.p); c.shadowColor = "transparent"; } c.save(); c.clip(p.p); c.drawImage(art, -p.c * pw, -p.r * ph, bw, bh); c.restore(); c.strokeStyle = p.set ? "rgba(23,33,31,.25)" : "rgba(23,33,31,.7)"; c.lineWidth = p.set ? 0.7 : 1.3; c.stroke(p.p); c.restore(); }
    }
    pointer(g, d, {
      down: (q) => { for (const p of [...order].reverse()) if (!p.set && q.x > p.x && q.x < p.x + pw && q.y > p.y && q.y < p.y + ph) { held = p; dx = q.x - p.x; dy = q.y - p.y; order = [...order.filter((o) => o !== p), p]; g.sfx("tap"); return draw(); } },
      move: (q) => { if (!held) return; held.x = clamp(q.x - dx, -10, W - pw + 10); held.y = clamp(q.y - dy, -10, H - ph + 10); draw(); },
      up: () => drop(),
    });
    function drop() {
      if (!held) return;
      const p = held, tx = ox + p.c * pw, ty = oy + p.r * ph; held = null; if (Math.hypot(p.x - tx, p.y - ty) < Math.min(pw, ph) * 0.35) { p.x = tx; p.y = ty; p.set = true; g.sfx("good"); } draw(); const left = ps.filter((o) => !o.set).length; g.msg(left ? `${left} pieces left` : "Done"); if (!left) g.over({ won: true, title: "Picture complete" });
    }
    // Keyboard: N picks the next loose piece, arrows move it, space drops it.
    g.onKey((k) => { const loose = ps.filter((p) => !p.set); if (k === "n" && loose.length) { held = loose[(loose.indexOf(held as any) + 1) % loose.length]; order = [...order.filter((o) => o !== held), held]; draw(); } const q = dirOf(k); if (held && q) { held.x = clamp(held.x + (q === "left" ? -15 : q === "right" ? 15 : 0), -10, W - pw + 10); held.y = clamp(held.y + (q === "up" ? -15 : q === "down" ? 15 : 0), -10, H - ph + 10); draw(); } if (k === "space") drop(); });
    draw(); g.msg("Drag each piece into the frame. It snaps when it is right.");
  },
};
// Generated landscape so every jigsaw is a new picture.
function scene(d: Draw) {
  const [sky, sun, a, b, c, w] = pick([["#f6b98a", "#fbe8b0", "#b7655a", "#80406f", "#3d2f4f", "#e98d6d"], ["#a9d8e6", "#fff3c4", "#7fb59a", "#2f9e6e", "#1f5f4a", "#6fb5cf"], ["#f3d38b", "#e2553a", "#d58a4a", "#a65a32", "#5b3a29", "#e8b25c"], ["#23415c", "#fbf3e1", "#3b6580", "#1d3a4f", "#12242f", "#355f7d"]]);
  const { W, H } = d;
  d.clear(sky); d.circle(W * (0.2 + Math.random() * 0.6), H * 0.26, 38, sun);
  for (let k = 0; k < 4; k++) { const x = rnd(W), y = 20 + rnd(90); for (const o of [-22, 0, 20]) d.circle(x + o, y + Math.abs(o) / 4, 13 + rnd(8), "rgba(255,255,255,.6)"); }
  [[a, 0.5, 60], [b, 0.62, 42]].forEach(([col, base, amp]) => { const f = 1.5 + Math.random() * 2, s = Math.random() * 6, pts = [0, H]; for (let x = 0; x <= W; x += 8) pts.push(x, H * +base - Math.abs(Math.sin((x / W) * f * 3 + s)) * +amp - Math.sin(x / 17 + s) * 5); d.poly([...pts, W, H], String(col)); });
  d.rect(0, H * 0.72, W, H * 0.28, w); for (let k = 0; k < 22; k++) { const x = rnd(W), y = H * 0.74 + rnd(H * 0.24); d.line(x, y, x + 14 + rnd(34), y, "rgba(255,255,255,.45)", 2); }
  const bx = W * 0.3 + rnd(W * 0.4), by = H * 0.83; d.poly([bx - 46, by, bx + 46, by, bx + 30, by + 20, bx - 30, by + 20], c); d.line(bx, by, bx, by - 66, c, 4); d.poly([bx + 4, by - 64, bx + 40, by - 8, bx + 4, by - 8], "#fffaf0"); d.poly([bx - 5, by - 54, bx - 30, by - 8, bx - 5, by - 8], P.tomato);
  for (const x of [18 + rnd(40), W - 60 + rnd(30), W - 110 + rnd(20)]) { const y = H * 0.97, s = 0.8 + Math.random() * 0.7; d.rect(x - 4, y - 24 * s, 8, 34, "#5b3a29"); for (const k of [0, 1, 2]) d.poly([x - (32 - k * 7) * s, y - (18 + k * 24) * s, x + (32 - k * 7) * s, y - (18 + k * 24) * s, x, y - (62 + k * 24) * s], c); }
}

export const games: Record<string, GameDef> = { queens, "tents-and-trees": tents, "loop-puzzle": loop, bridges, "connect-the-dots": flow, pipes, "box-pusher": boxes, "unblock-car": unblock, maze, "water-sort": water, "tower-of-hanoi": hanoi, "peg-solitaire": peg, jigsaw };
