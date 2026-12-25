import { G, GameDef, btn, grid, h, near, pick, range, rnd, row, shuffle, swipe, dirOf, Dir } from "./shared.ts";
import { binaryBad, binaryMake, cagesMake, cageValue, kakuroMake, latin, latinOk, near8, runs, sudokuMake, sudokuPeers, visible } from "../logic.ts";

// Shared number-entry board: selection, keypad, pencil notes, undo and hints.
interface Entry {
  cols: number; rows: number; max: number; sol: number[]; cls?: string; size?: number;
  open: (i: number) => boolean; given: (i: number) => boolean;
  clash: (v: number[], i: number) => boolean; done: (v: number[]) => boolean;
  peers?: (i: number) => number[]; label?: string;
}
function entry(g: G, o: Entry) {
  const N = o.cols * o.rows;
  const v = range(N).map((i) => (o.open(i) && o.given(i) ? o.sol[i] : 0)), notes = range(N).map(() => new Set<number>());
  const past: [number, number, number[]][] = [];
  let sel = -1, pencil = false, hints = 0;
  const b = grid(g, o.cols, o.rows, { cls: `gx-num ${o.cls ?? ""}`, max: o.size ?? 500, gap: 1, label: o.label, click: (i) => { if (o.open(i)) { sel = i; draw(); } } });
  const val = b.cells.map((c) => c.appendChild(h("span.v")));
  b.cells.forEach((c, i) => { if (!o.open(i)) { c.classList.add("block"); c.tabIndex = -1; c.setAttribute("disabled", ""); } });
  b.cells[range(N).find(o.open)!].tabIndex = 0;
  const keys = range(o.max).map((k) => h("button.gx-key", { onclick: () => put(k + 1), "aria-label": `Enter ${k + 1}` }, k + 1));
  function draw() {
    const peers = sel >= 0 ? new Set(o.peers?.(sel)) : new Set<number>();
    b.cells.forEach((c, i) => {
      if (!o.open(i)) return;
      const given = o.given(i);
      val[i].className = v[i] ? "v" : "v n";
      val[i].textContent = v[i] ? String(v[i]) : [...notes[i]].sort().join(" ");
      c.classList.toggle("fixed", given);
      c.classList.toggle("sel", i === sel);
      c.classList.toggle("peer", peers.has(i));
      c.classList.toggle("same", !!v[i] && sel >= 0 && v[i] === v[sel] && i !== sel);
      c.classList.toggle("bad", !!v[i] && o.clash(v, i));
      c.setAttribute("aria-label", `Row ${((i / o.cols) | 0) + 1}, column ${(i % o.cols) + 1}, ${v[i] || "empty"}${given ? ", given" : ""}`);
    });
    if (o.cols === 9 && o.max === 9) keys.forEach((k, n) => k.classList.toggle("spent", v.filter((x) => x === n + 1).length === 9));
  }
  function put(n: number) {
    if (sel < 0 || o.given(sel) || g.ended) return g.msg("Pick an empty square first.");
    past.push([sel, v[sel], [...notes[sel]]]);
    if (pencil && n) { v[sel] = 0; notes[sel].has(n) ? notes[sel].delete(n) : notes[sel].add(n); }
    else { v[sel] = v[sel] === n ? 0 : n; notes[sel].clear(); }
    g.sfx(v[sel] && o.clash(v, sel) ? "bad" : "tap");
    draw();
    if (range(N).every((i) => !o.open(i) || v[i]) && o.done(v)) { sel = -1; draw(); g.over({ won: true, title: "Solved", detail: hints ? `With ${hints} hint${hints > 1 ? "s" : ""}.` : "No hints used." }); }
  }
  const pen = btn("Notes off", () => { pencil = !pencil; pen.textContent = pencil ? "Notes on" : "Notes off"; pen.classList.toggle("on", pencil); });
  g.on(b.el, "focusin", (e: FocusEvent) => { const i = b.cells.indexOf(e.target as HTMLElement); if (i >= 0 && o.open(i) && i !== sel) { sel = i; draw(); } });
  g.onKey((k) => { if (+k >= 1 && +k <= o.max) put(+k); else if (["backspace", "delete", "0"].includes(k)) put(0); else if (k === "n") pen.click(); });
  g.el.append(b.el, h("div.gx-keys", {}, ...keys), row(pen, btn("Erase", () => put(0)), btn("Undo", () => { const p = past.pop(); if (p) { v[p[0]] = p[1]; notes[p[0]] = new Set(p[2]); sel = p[0]; draw(); } }), btn("Hint", () => { const i = sel >= 0 && v[sel] !== o.sol[sel] ? sel : shuffle(range(N)).sort((a, c) => +!v[a] - +!v[c]).find((j) => o.open(j) && v[j] !== o.sol[j]); if (i === undefined) return; sel = i; hints++; { const was = pencil; pencil = false; put(o.sol[i]); pencil = was; } })));
  draw();
  return { ...b, v, draw };
}
const line = (i: number, n: number) => range(n * n).filter((j) => j !== i && (j % n === i % n || ((j / n) | 0) === ((i / n) | 0)));

const sudoku: GameDef = {
  modes: ["Easy", "Medium", "Hard"], timed: true,
  run(g) {
    const { puzzle, sol } = sudokuMake({ Easy: 44, Medium: 35, Hard: 28 }[g.mode]!);
    entry(g, { cols: 9, rows: 9, max: 9, sol, cls: "gx-sudoku", open: () => true, given: (i) => !!puzzle[i], clash: (v, i) => sudokuPeers[i].some((p) => v[p] === v[i]), done: (v) => v.every((x, i) => x === sol[i]), peers: (i) => sudokuPeers[i], label: "Sudoku grid" });
    g.msg("Pick a square, then a number.");
  },
};

const kakuro: GameDef = {
  modes: ["Small", "Large"], timed: true,
  run(g) {
    const n = g.mode === "Small" ? 6 : 8, k = kakuroMake(n);
    const of = (i: number) => k.runs.filter((r) => r.c.includes(i));
    const bad = (v: number[], i: number) => of(i).some((r) => r.c.some((j) => j !== i && v[j] === v[i]) || (r.c.every((j) => v[j]) && r.c.reduce((a, j) => a + v[j], 0) !== r.c.reduce((a, j) => a + k.sol[j], 0)));
    const b = entry(g, { cols: n, rows: n, max: 9, sol: k.sol, cls: "gx-kakuro", open: (i) => !k.black[i], given: (i) => k.given.has(i), clash: bad, done: (v) => range(n * n).every((i) => k.black[i] || !bad(v, i)), peers: (i) => of(i).flatMap((r) => r.c), label: "Kakuro grid" });
    for (const r of k.runs) {
      const c = b.cells[r.dir === "h" ? r.c[0] - 1 : r.c[0] - n];
      c.classList.add("clue");
      c.append(h(`span.${r.dir === "h" ? "ch" : "cv"}`, {}, r.c.reduce((a, j) => a + k.sol[j], 0)));
    }
    g.msg("Each run must add up to its clue, with no repeated digit.");
  },
};

const mathCages: GameDef = {
  modes: ["4×4", "5×5", "6×6"], timed: true,
  run(g) {
    const n = +g.mode[0], { sol, cages } = cagesMake(n), own = range(n * n).map((i) => cages.findIndex((c) => c.cells.includes(i)));
    const bad = (v: number[], i: number) => { const c = cages[own[i]]; return line(i, n).some((j) => v[j] === v[i]) || (c.cells.every((j) => v[j]) && cageValue(c.cells.map((j) => v[j]), c.op) !== c.target); };
    const b = entry(g, { cols: n, rows: n, max: n, sol, cls: "gx-cages", size: 420, open: () => true, given: (i) => cages[own[i]].cells.length === 1, clash: bad, done: (v) => latinOk(v, n) && v.every((_, i) => !bad(v, i)), peers: (i) => cages[own[i]].cells, label: "Cage grid" });
    cages.forEach((c) => b.cells[c.cells[0]].append(h("span.tag", {}, `${c.target}${c.op}`)));
    b.cells.forEach((c, i) => { const s = (j: number, ok: boolean) => (ok && own[j] === own[i] ? "0" : "3px"); c.style.borderWidth = `${s(i - n, i >= n)} ${s(i + 1, i % n < n - 1)} ${s(i + n, i < n * n - n)} ${s(i - 1, i % n > 0)}`; });
    g.msg(`Use 1 to ${n} once per row and column. Each cage must hit its target.`);
  },
};

const skyscrapers: GameDef = {
  modes: ["4×4", "5×5"], timed: true,
  run(g) {
    const n = +g.mode[0], s = latin(n), W = n + 2, I = (r: number, c: number) => (r + 1) * W + c + 1;
    const sol = Array(W * W).fill(0);
    s.forEach((x, i) => (sol[I((i / n) | 0, i % n)] = x));
    const inner = (i: number) => { const r = (i / W) | 0, c = i % W; return r > 0 && c > 0 && r <= n && c <= n; };
    const lines: [number, number[]][] = [];
    for (const k of range(n)) { const r = range(n).map((c) => I(k, c)), c = range(n).map((q) => I(q, k)); lines.push([I(k, -1), r], [I(k, n), [...r].reverse()], [I(-1, k), c], [I(n, k), [...c].reverse()]); }
    const clue = new Map(lines.map(([i, l]) => [i, visible(l.map((j) => sol[j]))]));
    const given = new Set(shuffle(range(W * W).filter(inner)).slice(0, n - 3));
    const same = (i: number) => range(W * W).filter((j) => j !== i && inner(j) && (j % W === i % W || ((j / W) | 0) === ((i / W) | 0)));
    const b = entry(g, { cols: W, rows: W, max: n, sol, cls: "gx-sky", size: 420, open: inner, given: (i) => given.has(i), clash: (v, i) => same(i).some((j) => v[j] === v[i]) || lines.some(([c, l]) => l.includes(i) && l.every((j) => v[j]) && visible(l.map((j) => v[j])) !== clue.get(c)), done: (v) => lines.every(([c, l]) => new Set(l.map((j) => v[j])).size === n && visible(l.map((j) => v[j])) === clue.get(c)), peers: same, label: "Skyscraper grid" });
    clue.forEach((v, i) => (b.cells[i].textContent = String(v)));
    g.msg("Edge numbers say how many towers you can see from there.");
  },
};

const binary: GameDef = {
  modes: ["6×6", "8×8", "10×10"], timed: true,
  run(g) {
    const n = parseInt(g.mode), { puzzle } = binaryMake(n), v = [...puzzle];
    const b = grid(g, n, n, { cls: "gx-num gx-binary", max: 460, gap: 2, label: "Binary grid", click: (i) => { if (puzzle[i]) return; v[i] = (v[i] + 1) % 3; g.sfx("tap"); draw(); } });
    function draw() {
      const bad = new Set(binaryBad(v, n));
      b.cells.forEach((c, i) => { c.textContent = ["", "0", "1"][v[i]]; c.classList.toggle("fixed", !!puzzle[i]); c.classList.toggle("one", v[i] === 2); c.classList.toggle("bad", bad.has(i)); });
      if (v.every(Boolean) && !bad.size) g.over({ won: true, title: "Balanced" });
    }
    g.el.append(b.el, row(btn("Clear my entries", () => { puzzle.forEach((p, i) => (v[i] = p)); draw(); })));
    g.msg("Tap to switch between empty, 0 and 1. Never three alike in a row.");
    draw();
  },
};

// Sliding tile layer used by 2048 and the 15 puzzle.
function tiles(g: G, n: number, cls: string, label: string) {
  const el = h("div.gx-tiles", { class: cls, tabindex: 0, role: "application", "aria-label": label, style: { "--n": n } }, ...range(n * n).map(() => h("i")));
  g.el.append(el);
  const place = (t: HTMLElement, i: number) => { t.style.transform = `translate(${(i % n) * 100}%, ${((i / n) | 0) * 100}%)`; };
  return { el, place, make(i: number, text: string | number, c = "") { const t = h("div.t", { class: c }, h("b", {}, text)); place(t, i); el.append(t); return t; } };
}

const g2048: GameDef = {
  modes: ["4×4", "5×5"], best: "high",
  run(g) {
    const n = +g.mode[0], T = tiles(g, n, "gx-2048", "2048 board. Use arrow keys.");
    let b: ({ v: number; el: HTMLElement } | null)[] = Array(n * n).fill(null), won = false, busy = false, queued: Dir | null = null;
    const paint = (t: { v: number; el: HTMLElement }) => { t.el.dataset.v = String(Math.min(t.v, 4096)); t.el.firstChild!.textContent = String(t.v); t.el.classList.toggle("long", t.v > 999); };
    const spawn = () => { const free = range(n * n).filter((i) => !b[i]); if (!free.length) return; const i = pick(free), t = { v: Math.random() < 0.9 ? 2 : 4, el: T.make(i, "") }; paint(t); t.el.classList.add("new"); b[i] = t; };
    const stuck = () => b.every(Boolean) && !range(n * n).some((i) => near(i, n).some((j) => b[j]!.v === b[i]!.v));
    function move(d: Dir) {
      if (busy) { queued = d; return; }
      if (g.ended) return;
      const lines = range(n).map((k) => range(n).map((m) => (d === "left" ? k * n + m : d === "right" ? k * n + n - 1 - m : d === "up" ? m * n + k : (n - 1 - m) * n + k)));
      const next: typeof b = Array(n * n).fill(null);
      let moved = false, gain = 0;
      for (const l of lines) {
        let w = 0, last: { v: number; el: HTMLElement } | null = null;
        for (const i of l) {
          const t = b[i];
          if (!t) continue;
          if (last && last.v === t.v) {
            const into = last, gone = t;
            T.place(gone.el, l[w - 1]);
            into.v *= 2; gain += into.v; last = null; moved = true;
            g.after(110, () => { gone.el.remove(); paint(into); into.el.classList.remove("new", "bump"); void into.el.offsetWidth; into.el.classList.add("bump"); });
          } else { next[l[w]] = t; T.place(t.el, l[w]); if (l[w] !== i) moved = true; last = t; w++; }
        }
      }
      if (!moved) return;
      b = next; busy = true;
      g.sfx(gain ? "pop" : "move");
      if (gain) g.add(gain);
      g.after(120, () => {
        busy = false; spawn();
        const top = Math.max(...b.map((t) => t?.v ?? 0));
        if (top >= 2048 && !won) { won = true; g.sfx("win"); g.msg("You made 2048. Keep going for a bigger tile."); }
        if (stuck()) g.over({ won, title: won ? `You reached ${top}` : "No moves left", detail: `Biggest tile: ${top}` });
        if (queued) { const q = queued; queued = null; move(q); }
      });
    }
    spawn(); spawn();
    g.onKey((k) => { const d = dirOf(k); if (d) move(d); });
    swipe(g, T.el, move);
    g.score(0);
    g.msg("Swipe or use the arrow keys. Equal tiles merge.");
  },
};

const sliding: GameDef = {
  modes: ["3×3", "4×4", "5×5"], best: "low", unit: "moves",
  run(g) {
    const n = +g.mode[0], T = tiles(g, n, "gx-slide", "Sliding puzzle. Use arrow keys or tap a tile.");
    let b = range(n * n).map((i) => (i + 1) % (n * n)), gap = n * n - 1, prev = -1;
    for (let k = 0; k < n * n * 40; k++) { const m = pick(near(gap, n).filter((j) => j !== prev)); b[gap] = b[m]; b[m] = 0; prev = gap; gap = m; }
    const el = new Map<number, HTMLElement>();
    b.forEach((v, i) => { if (v) el.set(v, T.make(i, v, (((v - 1) / n) | 0) % 2 === (v - 1) % n % 2 ? "a" : "b")); });
    const ok = () => el.forEach((t, v) => t.classList.toggle("home", b[v - 1] === v));
    function slide(i: number) {
      const same = ((i / n) | 0) === ((gap / n) | 0) ? 1 : i % n === gap % n ? n : 0;
      if (!same || i === gap || g.ended) return;
      const s = i < gap ? -same : same;
      while (gap !== i) { b[gap] = b[gap + s]; T.place(el.get(b[gap])!, gap); gap += s; }
      b[gap] = 0;
      g.add(1); g.sfx("move"); ok();
      if (b.every((v, j) => v === (j + 1) % (n * n))) g.over({ won: true, title: "In order", detail: `${g.points} moves` });
    }
    // By position, not by tile: a tile still gliding under the finger must not swallow the tap.
    g.on(T.el, "pointerdown", (e: PointerEvent) => { const r = T.el.getBoundingClientRect(), at = (v: number, o: number) => Math.min(n - 1, Math.max(0, Math.floor(((v - o - 5) / (r.width - 10)) * n))); slide(at(e.clientY, r.top) * n + at(e.clientX, r.left)); });
    g.onKey((k) => { const d = dirOf(k); if (!d) return; const x = gap % n, y = (gap / n) | 0; if (d === "left" && x < n - 1) slide(gap + 1); if (d === "right" && x) slide(gap - 1); if (d === "up" && y < n - 1) slide(gap + n); if (d === "down" && y) slide(gap - n); });
    g.score(0); ok();
    g.msg("Tap a tile in line with the gap to slide it.");
  },
};

const minesweeper: GameDef = {
  modes: ["Easy", "Medium", "Hard"], timed: true,
  run(g) {
    const small = g.el.clientWidth < 560;
    const [w, hh, m] = g.mode === "Easy" ? [9, 9, 10] : g.mode === "Medium" ? (small ? [10, 13, 20] : [16, 12, 30]) : small ? [10, 15, 30] : [24, 14, 64];
    const N = w * hh, open = Array(N).fill(false), flag = Array(N).fill(false);
    let mines: Set<number> | null = null, flagging = false;
    const nb = (i: number) => near8(i, w, hh), num = (i: number) => nb(i).filter((j) => mines!.has(j)).length;
    const b = grid(g, w, hh, { cls: "gx-mines", max: w > 12 ? 760 : 440, gap: 1, label: "Minefield", click: (i) => (flagging ? mark(i) : dig(i)), alt: mark });
    const left = () => g.msg(`${m - flag.filter(Boolean).length} mines left to flag`);
    function mark(i: number) { if (open[i]) return; flag[i] = !flag[i]; b.cells[i].classList.toggle("flag", flag[i]); b.cells[i].setAttribute("aria-label", flag[i] ? "Flagged" : "Hidden"); g.sfx("tap"); left(); }
    function dig(i: number) {
      if (flag[i]) return;
      if (!mines) mines = new Set(shuffle(range(N).filter((j) => j !== i && !nb(i).includes(j))).slice(0, m));
      let todo = [i];
      if (open[i]) { if (nb(i).filter((j) => flag[j]).length !== num(i)) return; todo = nb(i).filter((j) => !flag[j] && !open[j]); if (!todo.length) return; }
      const boom = todo.find((j) => mines!.has(j));
      if (boom !== undefined) { mines.forEach((j) => b.cells[j].classList.add("mine")); b.cells[boom].classList.add("boom"); return g.over({ won: false, title: "Mine hit", detail: `${open.filter(Boolean).length} of ${N - m} safe squares opened` }); }
      while (todo.length) {
        const j = todo.pop()!;
        if (open[j] || flag[j]) continue;
        open[j] = true;
        const n = num(j), c = b.cells[j];
        c.classList.add("open"); c.dataset.n = String(n); c.textContent = n ? String(n) : ""; c.setAttribute("aria-label", n ? `${n} mines nearby` : "Clear");
        if (!n) todo.push(...nb(j));
      }
      g.sfx("tap");
      if (open.filter(Boolean).length === N - m) { mines.forEach((j) => b.cells[j].classList.add("flag")); g.over({ won: true, title: "Field cleared" }); }
    }
    const f = btn("Flag mode off", () => { flagging = !flagging; f.textContent = flagging ? "Flag mode on" : "Flag mode off"; f.classList.toggle("on", flagging); });
    g.el.append(b.el, row(f));
    g.msg("Right click, long press or F places a flag.");
  },
};

const nonogram: GameDef = {
  modes: ["5×5", "10×10", "12×12"], timed: true,
  run(g) {
    const n = parseInt(g.mode);
    let pic: number[];
    // Mirrored, smoothed noise gives shapes that read as creatures and masks instead of static.
    do {
      const half = Math.ceil(n / 2), a = range(n * half).map(() => +(Math.random() < 0.56));
      const at = (x: number, y: number) => (x < 0 || y < 0 || y >= n ? 0 : a[y * half + Math.min(x, half - 1)]);
      const s = n > 5 ? a.map((_, i) => { const x = i % half, y = (i / half) | 0; let t = 0; for (const p of [-1, 0, 1]) for (const q of [-1, 0, 1]) t += at(x + p, y + q); return t > 4 ? 1 : t < 4 ? 0 : a[i]; }) : a;
      pic = range(n * n).map((i) => { const x = i % n; return s[((i / n) | 0) * half + Math.min(x, n - 1 - x)]; });
    } while (range(n).some((k) => !pic.slice(k * n, k * n + n).some(Boolean) || !range(n).some((y) => pic[y * n + k])));
    const v = Array(n * n).fill(0), R = (k: number, a: number[]) => a.slice(k * n, k * n + n), C = (k: number, a: number[]) => range(n).map((y) => a[y * n + k]);
    const rc = range(n).map((k) => runs(R(k, pic))), cc = range(n).map((k) => runs(C(k, pic)));
    let cross = false, paint = -1;
    const b = grid(g, n, n, { cls: "gx-nono", max: 420, gap: 1, label: "Picture grid", alt: (i) => { paint = -1; v[i] = v[i] === 2 ? 0 : 2; draw(); } });
    const ce = cc.map((c) => h("span", {}, ...c.map((x) => h("b", {}, x)))), re = rc.map((c) => h("span", {}, ...c.map((x) => h("b", {}, x))));
    const eq = (a: number[], q: number[]) => a.join() === q.join();
    function draw() {
      b.cells.forEach((c, i) => { c.classList.toggle("on", v[i] === 1); c.classList.toggle("x", v[i] === 2); c.setAttribute("aria-label", `Row ${((i / n) | 0) + 1}, column ${(i % n) + 1}, ${["empty", "filled", "marked blank"][v[i]]}`); });
      const a = range(n).map((k) => eq(runs(R(k, v)), rc[k])), d = range(n).map((k) => eq(runs(C(k, v)), cc[k]));
      a.forEach((x, k) => re[k].classList.toggle("done", x)); d.forEach((x, k) => ce[k].classList.toggle("done", x));
      if (a.every(Boolean) && d.every(Boolean)) { b.el.classList.add("won"); g.over({ won: true, title: "Picture complete" }); }
    }
    b.el.style.touchAction = "none";
    const hit = (e: PointerEvent) => b.cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-i]") as HTMLElement);
    g.on(b.el, "pointerdown", (e: PointerEvent) => { if (e.button || g.ended) return; const i = hit(e); if (i < 0) return; (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); const want = cross ? 2 : 1; paint = v[i] === want ? 0 : want; v[i] = paint; g.sfx("tap"); draw(); });
    g.on(window, "pointermove", (e: PointerEvent) => { if (paint < 0 || g.ended) return; const i = hit(e); if (i >= 0 && v[i] !== paint && (paint === 0 || v[i] === 0)) { v[i] = paint; draw(); } });
    for (const t of ["pointerup", "pointercancel"]) g.on(window, t, () => (paint = -1));
    g.on(b.el, "keydown", (e: KeyboardEvent) => { const i = b.cells.indexOf(e.target as HTMLElement); if (i >= 0 && (e.key === " " || e.key === "Enter")) { e.preventDefault(); g.start(); v[i] = v[i] === 1 ? 0 : 1; draw(); } });
    const x = btn("Fill", () => { cross = !cross; x.textContent = cross ? "Mark blank" : "Fill"; x.classList.toggle("on", cross); });
    g.el.append(h("div.gx-nonowrap", { style: { "--n": n } }, h("i"), h("div.cc", {}, ...ce), h("div.rc", {}, ...re), b.el), row(h("span.gx-lbl", {}, "Tool:"), x));
    g.msg("Numbers give the filled runs in each line. Drag to paint.");
    draw();
  },
};

const lights: GameDef = {
  modes: ["4×4", "5×5", "6×6"], best: "low", unit: "moves",
  run(g) {
    const n = +g.mode[0], on = Array(n * n).fill(false), flip = (i: number) => [i, ...near(i, n)].forEach((j) => (on[j] = !on[j]));
    do shuffle(range(n * n)).slice(0, n + rnd(4)).forEach(flip); while (!on.some(Boolean));
    const b = grid(g, n, n, { cls: "gx-lights", max: 400, gap: 8, label: "Lights", click: (i) => { flip(i); g.add(1); g.sfx("tap"); draw(); if (!on.some(Boolean)) g.over({ won: true, title: "All dark", detail: `${g.points} moves` }); } });
    const draw = () => b.cells.forEach((c, i) => { c.classList.toggle("on", on[i]); c.setAttribute("aria-pressed", String(on[i])); });
    g.el.append(b.el); g.score(0); draw();
    g.msg("Each tap flips a light and its neighbours. Turn them all off.");
  },
};

export const games: Record<string, GameDef> = { sudoku, kakuro, "math-cages": mathCages, skyscrapers, "binary-puzzle": binary, "2048": g2048, "sliding-puzzle": sliding, minesweeper, nonogram, "lights-out": lights };
