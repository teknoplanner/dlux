// Pure puzzle generators, validators and rules. No DOM: scripts/check-games.mjs tests this file in Node.
import { range, rnd, shuffle, pick } from "./util.ts";

// ---------- Sudoku ----------
const peers = range(81).map((i) => {
  const r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
  return range(81).filter((j) => j !== i && (((j / 9) | 0) === r || j % 9 === c || (((j / 27) | 0) * 3 + (((j % 9) / 3) | 0)) === b));
});
export const sudokuPeers = peers;
export function sudokuSolve(b: number[], limit = 2, mix = false): { n: number; sol: number[] | null } {
  const g = [...b];
  let n = 0, sol: number[] | null = null;
  const go = (): void => {
    let best = -1, opts: number[] = [];
    for (let i = 0; i < 81; i++) if (!g[i]) {
      const used = new Set(peers[i].map((p) => g[p]));
      const o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => !used.has(v));
      if (best < 0 || o.length < opts.length) { best = i; opts = o; if (o.length < 2) break; }
    }
    if (best < 0) { n++; sol ??= [...g]; return; }
    for (const v of mix ? shuffle(opts) : opts) { g[best] = v; go(); if (n >= limit) return; }
    g[best] = 0;
  };
  go();
  return { n, sol };
}
export function sudokuMake(givens: number) {
  const sol = sudokuSolve(Array(81).fill(0), 1, true).sol!;
  const p = [...sol];
  let left = 81;
  for (const i of shuffle(range(81))) {
    if (left <= givens) break;
    const v = p[i];
    p[i] = 0;
    if (sudokuSolve(p).n !== 1) p[i] = v; else left--;
  }
  return { puzzle: p, sol };
}

// ---------- Latin squares ----------
export function latin(n: number): number[] {
  const r = shuffle(range(n)), c = shuffle(range(n)), v = shuffle(range(n));
  return range(n * n).map((i) => v[(r[(i / n) | 0] + c[i % n]) % n] + 1);
}
export function latinOk(b: number[], n: number) {
  return range(n).every((r) => new Set(range(n).map((c) => b[r * n + c])).size === n && new Set(range(n).map((c) => b[c * n + r])).size === n) && b.every(Boolean);
}
export const visible = (line: number[]) => { let m = 0, n = 0; for (const v of line) if (v > m) { m = v; n++; } return n; };

export interface Cage { cells: number[]; op: string; target: number }
export function cagesMake(n: number): { sol: number[]; cages: Cage[] } {
  const sol = latin(n), owner = Array(n * n).fill(-1), cages: Cage[] = [];
  for (const s of shuffle(range(n * n))) {
    if (owner[s] >= 0) continue;
    const cells = [s];
    owner[s] = cages.length;
    const size = pick([2, 2, 3, 3, 4]);
    while (cells.length < size) {
      const nb = cells.flatMap((c) => near4(c, n, n)).filter((c) => owner[c] < 0);
      if (!nb.length) break;
      const c = pick(nb);
      owner[c] = cages.length;
      cells.push(c);
    }
    const v = cells.map((c) => sol[c]).sort((a, b) => b - a);
    const ops = v.length === 1 ? [""] : v.length === 2 ? (v[0] % v[1] === 0 ? ["÷", "÷", "−", "×"] : ["−", "−", "+", "×"]) : ["+", "+", "×"];
    const op = pick(ops);
    cages.push({ cells: cells.sort((a, b) => a - b), op, target: cageValue(v, op) });
  }
  return { sol, cages };
}
export function cageValue(vals: number[], op: string) {
  const v = [...vals].sort((a, b) => b - a);
  return op === "+" ? v.reduce((a, b) => a + b, 0) : op === "×" ? v.reduce((a, b) => a * b, 1) : op === "−" ? v[0] - v[1] : op === "÷" ? v[0] / v[1] : v[0];
}

// ---------- Grid helpers ----------
export function near4(i: number, w: number, hh: number) {
  const x = i % w, y = (i / w) | 0, o: number[] = [];
  if (y) o.push(i - w); if (x < w - 1) o.push(i + 1); if (y < hh - 1) o.push(i + w); if (x) o.push(i - 1);
  return o;
}
export function near8(i: number, w: number, hh: number) {
  const x = i % w, y = (i / w) | 0, o: number[] = [];
  for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && x + a >= 0 && x + a < w && y + b >= 0 && y + b < hh) o.push(i + b * w + a);
  return o;
}

export const runs = (line: number[]) => { const o: number[] = []; let n = 0; for (const v of [...line, 0]) { if (v === 1) n++; else if (n) { o.push(n); n = 0; } } return o.length ? o : [0]; };

// ---------- Binary puzzle ----------
function binaryLegal(b: number[], n: number, i: number) {
  const r = (i / n) | 0, c = i % n;
  // Allocation-free: the generator calls this millions of times.
  for (let d = 0; d < 2; d++) {
    const from = d ? c : r * n, step = d ? n : 1;
    let zeros = 0, ones = 0, same = 0, last = 0;
    for (let k = 0; k < n; k++) {
      const v = b[from + k * step];
      same = v === last ? same + 1 : 1; last = v;
      if (!v) continue;
      if (same > 2 || (v === 1 ? ++zeros : ++ones) > n / 2) return false;
    }
  }
  return true;
}
export function binaryCount(b: number[], n: number, limit = 2, mix = false): { n: number; sol: number[] | null } {
  const g = [...b];
  let k = 0, sol: number[] | null = null;
  // Fill the most forced square first, otherwise a 10×10 search takes seconds.
  const go = (): void => {
    let best = -1, opts: number[] = [];
    for (let i = 0; i < n * n && (best < 0 || opts.length > 1); i++) if (!g[i]) {
      const o = [1, 2].filter((v) => { g[i] = v; const ok = binaryLegal(g, n, i); g[i] = 0; return ok; });
      if (best < 0 || o.length < opts.length) { best = i; opts = o; }
    }
    if (best < 0) { k++; sol ??= [...g]; return; }
    for (const v of mix ? shuffle(opts) : opts) { g[best] = v; go(); if (k >= limit) return; }
    g[best] = 0;
  };
  go();
  return { n: k, sol };
}
export function binaryMake(n: number) {
  const sol = binaryCount(Array(n * n).fill(0), n, 1, true).sol!, p = [...sol];
  for (const i of shuffle(range(n * n))) { const v = p[i]; p[i] = 0; if (binaryCount(p, n).n !== 1) p[i] = v; }
  return { puzzle: p, sol };
}
export const binaryBad = (b: number[], n: number) => range(n * n).filter((i) => b[i] && !binaryLegal(b, n, i));

// ---------- Queens ----------
export function queensSolve(reg: number[], n: number, limit = 2): number[][] {
  const out: number[][] = [], cur: number[] = [], cols = new Set<number>(), used = new Set<number>();
  const go = (r: number, prev: number): void => {
    if (r === n) { out.push([...cur]); return; }
    for (let c = 0; c < n && out.length < limit; c++) {
      const g = reg[r * n + c];
      if (cols.has(c) || used.has(g) || Math.abs(c - prev) < 2) continue;
      cols.add(c); used.add(g); cur.push(r * n + c); go(r + 1, c); cur.pop(); cols.delete(c); used.delete(g);
    }
  };
  go(0, -9);
  return out;
}
export const queensCount = (reg: number[], n: number, limit = 2) => queensSolve(reg, n, limit).length;
export function queensMake(n: number): { reg: number[]; sol: number[] } {
  for (;;) {
    const p = shuffle(range(n));
    if (p.some((c, r) => r && Math.abs(c - p[r - 1]) < 2)) continue;
    const reg = Array(n * n).fill(-1), sol = p.map((c, r) => r * n + c);
    sol.forEach((c, r) => (reg[c] = r));
    const weight = range(n).map(() => Math.random() ** 2 + 0.05);
    let left = n * n - n;
    while (left) {
      const open = shuffle(range(n * n)).find((i) => reg[i] < 0 && near4(i, n, n).some((j) => reg[j] >= 0 && Math.random() < weight[reg[j]]));
      if (open === undefined) continue;
      reg[open] = reg[pick(near4(open, n, n).filter((j) => reg[j] >= 0))];
      left--;
    }
    // Still in one piece when cell i leaves its region?
    const whole = (i: number) => { const all = range(n * n).filter((j) => j !== i && reg[j] === reg[i]), seen = new Set([all[0]]), q = [all[0]]; while (q.length) for (const j of near4(q.pop()!, n, n)) if (j !== i && reg[j] === reg[i] && !seen.has(j)) { seen.add(j); q.push(j); } return seen.size === all.length; };
    // Hand one square of every rival solution to a neighbouring region until only ours is left.
    for (let t = 0; t < 200; t++) {
      const rival = queensSolve(reg, n).find((s) => s.some((c) => !sol.includes(c)));
      if (!rival) return { reg, sol };
      const c = shuffle(rival.filter((i) => !sol.includes(i))).find((i) => whole(i) && near4(i, n, n).some((j) => reg[j] !== reg[i]));
      if (c === undefined) break;
      reg[c] = reg[pick(near4(c, n, n).filter((j) => reg[j] !== reg[c]))];
    }
  }
}

// ---------- Tents ----------
export function tentsMake(n: number) {
  const tent = new Set<number>(), tree = new Set<number>();
  for (const i of shuffle(range(n * n))) {
    if (tent.size >= Math.round(n * n * 0.2)) break;
    if (tree.has(i) || near8(i, n, n).some((j) => tent.has(j))) continue;
    const spots = near4(i, n, n).filter((j) => !tent.has(j) && !tree.has(j));
    if (!spots.length) continue;
    tent.add(i);
    tree.add(pick(spots));
  }
  const rows = range(n).map((r) => [...tent].filter((i) => ((i / n) | 0) === r).length);
  const cols = range(n).map((c) => [...tent].filter((i) => i % n === c).length);
  return { trees: [...tree], tents: [...tent], rows, cols };
}
export function tentsOk(n: number, trees: number[], tents: number[], rows: number[], cols: number[]) {
  const T = new Set(tents);
  if (tents.length !== trees.length || tents.some((i) => near8(i, n, n).some((j) => T.has(j)))) return false;
  if (rows.some((v, r) => tents.filter((i) => ((i / n) | 0) === r).length !== v) || cols.some((v, c) => tents.filter((i) => i % n === c).length !== v)) return false;
  const match = new Map<number, number>();
  const aug = (t: number, seen: Set<number>): boolean => near4(t, n, n).some((j) => {
    if (!T.has(j) || seen.has(j)) return false;
    seen.add(j);
    if (!match.has(j) || aug(match.get(j)!, seen)) { match.set(j, t); return true; }
    return false;
  });
  return trees.every((t) => aug(t, new Set()));
}

// ---------- Loop (slitherlink). Edges: h[y][x] top edges as "h,x,y", vertical as "v,x,y" ----------
export function loopMake(n: number) {
  const inside = new Set<number>([rnd(n * n)]);
  const target = Math.round(n * n * 0.56);
  const ok = (i: number) => {
    // Keep the region simply connected: around the cell, the inside neighbours must form one run.
    const x = i % n, y = (i / n) | 0;
    const ring = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([a, b]) => x + a >= 0 && x + a < n && y + b >= 0 && y + b < n && inside.has((y + b) * n + x + a));
    let turns = 0;
    ring.forEach((v, k) => { if (v !== ring[(k + 1) % 8]) turns++; });
    return turns === 2 && [0, 2, 4, 6].some((k) => ring[k]);
  };
  for (let t = 0; t < 4000 && inside.size < target; t++) { const i = rnd(n * n); if (!inside.has(i) && ok(i)) inside.add(i); }
  const has = (x: number, y: number) => x >= 0 && y >= 0 && x < n && y < n && inside.has(y * n + x);
  const edges = new Set<string>();
  for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
    if (x < n && has(x, y) !== has(x, y - 1)) edges.add(`h,${x},${y}`);
    if (y < n && has(x, y) !== has(x - 1, y)) edges.add(`v,${x},${y}`);
  }
  const clue = range(n * n).map((i) => (Math.random() < 0.68 ? loopCount(edges, i % n, (i / n) | 0) : -1));
  return { clue, edges };
}
export const loopCount = (e: Set<string>, x: number, y: number) => +e.has(`h,${x},${y}`) + +e.has(`h,${x},${y + 1}`) + +e.has(`v,${x},${y}`) + +e.has(`v,${x + 1},${y}`);
export function loopOk(n: number, clue: number[], e: Set<string>) {
  if (!e.size || clue.some((c, i) => c >= 0 && loopCount(e, i % n, (i / n) | 0) !== c)) return false;
  const adj = new Map<string, string[]>();
  const add = (a: string, b: string) => adj.set(a, [...(adj.get(a) ?? []), b]);
  for (const s of e) { const [t, xs, ys] = s.split(","), x = +xs, y = +ys, a = `${x},${y}`, b = t === "h" ? `${x + 1},${y}` : `${x},${y + 1}`; add(a, b); add(b, a); }
  if ([...adj.values()].some((v) => v.length !== 2)) return false;
  const start = adj.keys().next().value as string;
  let prev = "", cur = start, len = 0;
  do { const nx: string = adj.get(cur)!.find((v) => v !== prev) ?? adj.get(cur)![0]; prev = cur; cur = nx; len++; } while (cur !== start && len <= e.size);
  return len === e.size;
}

// ---------- Bridges ----------
export interface Bridge { a: number; b: number; n: number }
export function bridgesMake(n: number, islands: number) {
  for (;;) {
    const isl = new Set<number>([rnd(n * n)]), line = new Set<number>(), br: Bridge[] = [];
    for (let t = 0; t < 600 && isl.size < islands; t++) {
      const from = pick([...isl]), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), len = 2 + rnd(3);
      let x = from % n, y = (from / n) | 0;
      const path: number[] = [];
      let good = true;
      for (let k = 1; k <= len; k++) {
        x += dx; y += dy;
        if (x < 0 || y < 0 || x >= n || y >= n) { good = false; break; }
        const c = y * n + x;
        if (isl.has(c) || line.has(c)) { good = false; break; }
        path.push(c);
      }
      if (!good) continue;
      const end = path.pop()!;
      if (near4(end, n, n).some((j) => isl.has(j))) continue;
      isl.add(end);
      path.forEach((c) => line.add(c));
      br.push({ a: Math.min(from, end), b: Math.max(from, end), n: 1 + rnd(2) });
    }
    if (isl.size < islands) continue;
    const need = new Map<number, number>([...isl].map((i) => [i, br.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.n, 0)]));
    return { need, sol: br };
  }
}
export function bridgePath(n: number, a: number, b: number) {
  const step = ((a / n) | 0) === ((b / n) | 0) ? 1 : n, o: number[] = [];
  for (let i = a + step; i < b; i += step) o.push(i);
  return o;
}
export function bridgesOk(need: Map<number, number>, br: Bridge[]) {
  for (const [i, v] of need) if (br.filter((b) => b.a === i || b.b === i).reduce((s, b) => s + b.n, 0) !== v) return false;
  const start = need.keys().next().value as number, seen = new Set([start]), q = [start];
  while (q.length) { const c = q.pop()!; for (const b of br) if (b.n && (b.a === c || b.b === c)) { const o = b.a === c ? b.b : b.a; if (!seen.has(o)) { seen.add(o); q.push(o); } } }
  return seen.size === need.size;
}

// ---------- Connect the dots: cut a random Hamiltonian path into coloured segments ----------
export function hamilton(n: number) {
  let p = range(n * n).map((i) => { const y = (i / n) | 0; return y * n + (y % 2 ? n - 1 - (i % n) : i % n); });
  for (let t = 0; t < n * n * 12; t++) {
    if (rnd(2)) p.reverse();
    const nb = near4(p[0], n, n).filter((c) => c !== p[1]);
    const k = p.indexOf(pick(nb));
    p = [...p.slice(0, k).reverse(), ...p.slice(k)];
  }
  return p;
}
export function flowMake(n: number, k: number): number[][] {
  for (;;) {
    const p = hamilton(n), cuts = shuffle(range(n * n - 1).map((i) => i + 1)).slice(0, k - 1).sort((a, b) => a - b);
    const segs = [0, ...cuts].map((s, i) => p.slice(s, cuts[i] ?? p.length));
    if (segs.every((s) => s.length > 3 && !near4(s[0], n, n).includes(s[s.length - 1]))) return segs;
  }
}

// ---------- Box pusher: built backwards by pulling boxes off their goals ----------
export interface Room { w: number; h: number; wall: boolean[]; goals: number[]; boxes: number[]; man: number }
export function boxesMake(w: number, hh: number, count: number): Room {
  let best: Room | null = null, bestScore = -1;
  for (let t = 0; t < 60 || !best; t++) {
    const wall = range(w * hh).map((i) => { const x = i % w, y = (i / w) | 0; return !x || !y || x === w - 1 || y === hh - 1 || Math.random() < 0.14; });
    const free = range(w * hh).filter((i) => !wall[i]);
    const seen = new Set([pick(free)]), q = [...seen];
    while (q.length) for (const j of near4(q.pop()!, w, hh)) if (!wall[j] && !seen.has(j)) { seen.add(j); q.push(j); }
    if (seen.size < free.length * 0.9) continue;
    for (const i of free) if (!seen.has(i)) wall[i] = true;
    const spots = shuffle([...seen]), goals = spots.slice(0, count), boxes = [...goals];
    let man = spots[count];
    const reach = () => { const s = new Set([man]), k = [man]; while (k.length) for (const j of near4(k.pop()!, w, hh)) if (!wall[j] && !boxes.includes(j) && !s.has(j)) { s.add(j); k.push(j); } return s; };
    let last = -1;
    for (let m = 0; m < 160; m++) {
      const r = reach(), moves: [number, number][] = [];
      boxes.forEach((b, bi) => { for (const d of [1, -1, w, -w]) if (r.has(b + d) && !wall[b + 2 * d] && !boxes.includes(b + 2 * d)) moves.push([bi, d]); });
      if (!moves.length) break;
      const same = moves.filter((v) => v[0] === last), [bi, d] = same.length && Math.random() < 0.6 ? pick(same) : pick(moves);
      last = bi;
      boxes[bi] += d;
      man = boxes[bi] + d;
    }
    const s = boxes.reduce((a, b) => a + (goals.includes(b) ? -6 : Math.min(...goals.map((x) => Math.abs((x % w) - (b % w)) + Math.abs(((x / w) | 0) - ((b / w) | 0))))), 0);
    if (s > bestScore) { bestScore = s; best = { w, h: hh, wall, goals, boxes, man }; }
  }
  return best!;
}

// ---------- Unblock ----------
export interface Block { x: number; y: number; len: number; v: boolean }
const fill = (bs: Block[]) => { const g = Array(36).fill(-1); bs.forEach((b, i) => { for (let k = 0; k < b.len; k++) g[(b.y + (b.v ? k : 0)) * 6 + b.x + (b.v ? 0 : k)] = i; }); return g; };
export function unblockSolve(start: Block[], cap = 6000): number {
  const key = (p: number[]) => p.join("");
  const pos0 = start.map((b) => (b.v ? b.y : b.x)), seen = new Set([key(pos0)]);
  let q = [pos0], depth = 0;
  while (q.length && seen.size < cap) {
    const next: number[][] = [];
    for (const p of q) {
      if (p[0] === 4) return depth;
      const g = fill(start.map((b, i) => (b.v ? { ...b, y: p[i] } : { ...b, x: p[i] })));
      start.forEach((b, i) => {
        const cell = (k: number) => (b.v ? k * 6 + b.x : b.y * 6 + k);
        for (const dir of [-1, 1]) for (let s = p[i] + dir; ; s += dir) {
          const lead = dir < 0 ? s : s + b.len - 1;
          if (lead < 0 || lead > 5 || g[cell(lead)] >= 0) break;
          const np = [...p]; np[i] = s;
          const kk = key(np);
          if (!seen.has(kk)) { seen.add(kk); next.push(np); }
        }
      });
    }
    q = next;
    depth++;
  }
  return -1;
}
export function unblockMake(min: number, count: number): { blocks: Block[]; moves: number } {
  let best: { blocks: Block[]; moves: number } | null = null;
  const end = Date.now() + 900;
  while (!best || (best.moves < min && Date.now() < end)) {
    const bs: Block[] = [{ x: rnd(2), y: 2, len: 2, v: false }];
    for (let t = 0; t < 80 && bs.length < count; t++) {
      const v = Math.random() < 0.58, len = Math.random() < 0.65 ? 2 : 3;
      const b = { v, len, x: rnd(v ? 6 : 7 - len), y: rnd(v ? 7 - len : 6) };
      if (!v && b.y === 2) continue;
      const g = fill(bs);
      if (range(len).every((k) => g[(b.y + (v ? k : 0)) * 6 + b.x + (v ? 0 : k)] < 0)) bs.push(b);
    }
    const moves = unblockSolve(bs);
    if (moves > (best?.moves ?? 2)) best = { blocks: bs, moves };
  }
  return best;
}

// ---------- Maze (depth-first). Bits: 1 up, 2 right, 4 down, 8 left are open ----------
export function mazeMake(w: number, hh: number) {
  const m = Array(w * hh).fill(0), seen = new Set([0]), st = [0];
  while (st.length) {
    const c = st[st.length - 1], nb = near4(c, w, hh).filter((j) => !seen.has(j));
    if (!nb.length) { st.pop(); continue; }
    const j = pick(nb), bit = j === c - w ? 1 : j === c + 1 ? 2 : j === c + w ? 4 : 8;
    m[c] |= bit;
    m[j] |= ({ 1: 4, 2: 8, 4: 1, 8: 2 } as Record<number, number>)[bit];
    seen.add(j);
    st.push(j);
  }
  return m as number[];
}

// ---------- Kakuro ----------
// Reveals squares until only one solution is left: each search returns a square where another answer differs.
export function kakuroGivens(open: number[], mine: Map<number, number[][]>, sol: number[]) {
  const given = new Set<number>(), sum = new Map([...mine.values()].flat().map((r) => [r, r.reduce((a, j) => a + sol[j], 0)]));
  for (;;) {
    const v = sol.map((x, i) => (given.has(i) ? x : 0));
    let steps = 0;
    const fits = (i: number, x: number) => mine.get(i)!.every((r) => {
      let s = x, e = 0;
      for (const j of r) if (j !== i) { if (v[j] === x) return false; if (v[j]) s += v[j]; else e++; }
      return s + (e * (e + 1)) / 2 <= sum.get(r)! && s + (e * (19 - e)) / 2 >= sum.get(r)!;
    });
    const go = (): number => {
      if (++steps > 3000) return -2;
      let best = -1, opts: number[] = [];
      for (const i of open) if (!v[i]) { const o = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => fits(i, x)); if (best < 0 || o.length < opts.length) { best = i; opts = o; } }
      if (best < 0) return open.find((i) => v[i] !== sol[i]) ?? -1;
      for (const x of shuffle(opts)) { v[best] = x; const r = go(); if (r !== -1) return r; }
      v[best] = 0;
      return -1;
    };
    const r = go();
    if (r === -1) return given;
    given.add(r >= 0 ? r : pick(open.filter((i) => !given.has(i))));
  }
}
export function kakuroMake(n: number) {
  for (;;) {
    const black = Array(n * n).fill(false);
    for (let i = 0; i < n * n; i++) { const x = i % n, y = (i / n) | 0; if (!x || !y) black[i] = true; }
    for (let t = 0; t < n; t++) { const x = 1 + rnd(n - 1), y = 1 + rnd(n - 1); black[y * n + x] = true; black[(n - y) * n + (n - x)] = true; }
    for (let again = true; again; ) {
      again = false;
      for (let i = 0; i < n * n; i++) if (!black[i]) {
        const L = !black[i - 1], R = i % n < n - 1 && !black[i + 1], U = !black[i - n], D = i + n < n * n && !black[i + n];
        if ((!L && !R) || (!U && !D)) { black[i] = true; again = true; }
      }
    }
    const open = range(n * n).filter((i) => !black[i]);
    if (open.length < (n - 1) * (n - 1) * 0.5) continue;
    const runsH: number[][] = [], runsV: number[][] = [];
    for (const i of range(n * n)) if (black[i]) {
      const a: number[] = [], b: number[] = [];
      for (let k = i + 1; k % n && !black[k]; k++) a.push(k);
      for (let k = i + n; k < n * n && !black[k]; k += n) b.push(k);
      if (a.length) runsH.push(a); if (b.length) runsV.push(b);
    }
    const mine = new Map<number, number[][]>(open.map((i) => [i, [...runsH, ...runsV].filter((r) => r.includes(i))]));
    const v = Array(n * n).fill(0);
    let steps = 0;
    const go = (k: number): boolean => {
      if (k === open.length) return true;
      if (++steps > 4000) return false;
      const used = new Set(mine.get(open[k])!.flat().map((j) => v[j]));
      for (const x of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (!used.has(x)) { v[open[k]] = x; if (go(k + 1)) return true; }
      v[open[k]] = 0;
      return false;
    };
    if (!go(0)) continue;
    const given = kakuroGivens(open, mine, v);
    if (given.size <= open.length * 0.4) return { black, sol: v as number[], given, runs: [...runsH.map((c) => ({ c, dir: "h" as const })), ...runsV.map((c) => ({ c, dir: "v" as const }))] };
  }
}

// ---------- 24 ----------
export function make24(nums: number[]): string | null {
  const go = (a: { v: number; s: string }[]): string | null => {
    if (a.length === 1) return Math.abs(a[0].v - 24) < 1e-6 ? a[0].s : null;
    for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length; j++) if (i !== j) {
      const rest = a.filter((_, k) => k !== i && k !== j), x = a[i], y = a[j];
      const c = [{ v: x.v + y.v, s: `(${x.s}+${y.s})` }, { v: x.v - y.v, s: `(${x.s}−${y.s})` }, { v: x.v * y.v, s: `(${x.s}×${y.s})` }];
      if (Math.abs(y.v) > 1e-9) c.push({ v: x.v / y.v, s: `(${x.s}÷${y.s})` });
      for (const k of c) { const r = go([...rest, k]); if (r) return r; }
    }
    return null;
  };
  return go(nums.map((v) => ({ v, s: String(v) })));
}

// ---------- Crossword layout ----------
export interface Placed { word: string; clue: string; x: number; y: number; down: boolean; num: number }
export function crosswordMake(list: [string, string][], size: number, want: number): Placed[] {
  let best: Placed[] = [];
  for (let t = 0; t < 40 && best.length < want; t++) {
    const g = new Map<number, string>(), out: Placed[] = [];
    const get = (x: number, y: number) => (x < 0 || y < 0 || x >= size || y >= size ? undefined : g.get(y * size + x));
    const fits = (w: string, x: number, y: number, down: boolean) => {
      const dx = down ? 0 : 1, dy = down ? 1 : 0;
      if (x < 0 || y < 0 || x + dx * (w.length - 1) >= size || y + dy * (w.length - 1) >= size) return false;
      if (get(x - dx, y - dy) || get(x + dx * w.length, y + dy * w.length)) return false;
      let cross = 0;
      for (let k = 0; k < w.length; k++) {
        const cx = x + dx * k, cy = y + dy * k, c = get(cx, cy);
        if (c) { if (c !== w[k]) return false; cross++; } else if (get(cx + dy, cy + dx) || get(cx - dy, cy - dx)) return false;
      }
      return !out.length || (cross > 0 && cross < w.length);
    };
    const put = (word: string, clue: string, x: number, y: number, down: boolean) => { out.push({ word, clue, x, y, down, num: 0 }); [...word].forEach((c, k) => g.set((y + (down ? k : 0)) * size + x + (down ? 0 : k), c)); };
    const pool = shuffle([...list]);
    const first = pool.findIndex((p) => p[0].length >= size - 3);
    const [f] = pool.splice(Math.max(0, first), 1);
    put(f[0], f[1], (size - f[0].length) >> 1, (size >> 1) - 1, false);
    for (const [w, c] of [...pool, ...pool]) {
      if (out.length >= want) break;
      if (out.some((o) => o.word === w)) continue;
      const spots: [number, number, boolean][] = [];
      for (const o of out) for (let i = 0; i < o.word.length; i++) for (let j = 0; j < w.length; j++) if (o.word[i] === w[j]) {
        const down = !o.down, x = o.down ? o.x - j : o.x + i, y = o.down ? o.y + i : o.y - j;
        if (fits(w, x, y, down)) spots.push([x, y, down]);
      }
      if (spots.length) put(w, c, ...pick(spots));
    }
    if (out.length > best.length) best = out;
  }
  const mx = Math.min(...best.map((o) => o.x)), my = Math.min(...best.map((o) => o.y));
  best.forEach((o) => { o.x -= mx; o.y -= my; });
  best.sort((a, b) => a.y - b.y || a.x - b.x);
  let n = 0;
  best.forEach((o, i) => { const same = best.slice(0, i).find((p) => p.x === o.x && p.y === o.y); o.num = same ? same.num : ++n; });
  return best;
}

// ---------- Poker-free dice scoring ----------
export const DICE_ROWS = ["Ones", "Twos", "Threes", "Fours", "Fives", "Sixes", "Three of a kind", "Four of a kind", "Full house", "Small straight", "Large straight", "Five of a kind", "Chance"];
export function diceScore(d: number[], r: number) {
  const n = range(7).map((v) => d.filter((x) => x === v).length), sum = d.reduce((a, b) => a + b, 0), max = Math.max(...n);
  const run = (len: number) => range(7 - len).some((s) => range(len).every((k) => n[s + 1 + k]));
  if (r < 6) return n[r + 1] * (r + 1);
  return [max >= 3 ? sum : 0, max >= 4 ? sum : 0, (n.includes(3) && n.includes(2)) || max === 5 ? 25 : 0, run(4) ? 30 : 0, run(5) ? 40 : 0, max === 5 ? 50 : 0, sum][r - 6];
}

// ---------- Generic alpha-beta ----------
export function search<S, M>(s: S, depth: number, a: number, b: number, o: { moves(s: S): M[]; play(s: S, m: M): S; score(s: S): number; done(s: S): boolean; same?(a: S, b: S): boolean }): number {
  if (!depth || o.done(s)) return o.score(s);
  const ms = o.moves(s);
  if (!ms.length) return o.score(s);
  for (const m of ms) {
    const n = o.play(s, m);
    const v = o.same?.(s, n) ? search(n, depth - 1, a, b, o) : -search(n, depth - 1, -b, -a, o);
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return a;
}

// ---------- Chess. Board: 64 chars, white upper case, a8 = 0 ----------
export interface Chess { b: string[]; w: boolean; castle: string; ep: number }
export interface Move { f: number; t: number; p?: string }
export const chessStart = (): Chess => ({ b: [..."rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR"], w: true, castle: "KQkq", ep: -1 });
const isW = (p: string) => p !== "." && p < "a";
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]], BISH = [[1, 1], [1, -1], [-1, 1], [-1, -1]], KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
export function attacked(b: string[], sq: number, byWhite: boolean) {
  const x = sq % 8, y = sq >> 3, P = (c: string) => (byWhite ? c : c.toLowerCase());
  const at = (a: number, c: number) => (a < 0 || c < 0 || a > 7 || c > 7 ? "" : b[c * 8 + a]);
  const dy = byWhite ? 1 : -1;
  if (at(x - 1, y + dy) === P("P") || at(x + 1, y + dy) === P("P")) return true;
  if (KNIGHT.some(([a, c]) => at(x + a, y + c) === P("N")) || [...ROOK, ...BISH].some(([a, c]) => at(x + a, y + c) === P("K"))) return true;
  for (const [dirs, t] of [[ROOK, "R"], [BISH, "B"]] as const) for (const [a, c] of dirs) for (let k = 1; k < 8; k++) {
    const p = at(x + a * k, y + c * k);
    if (p === "") break;
    if (p === ".") continue;
    if (p === P(t) || p === P("Q")) return true;
    break;
  }
  return false;
}
export const inCheck = (s: Chess, white = s.w) => attacked(s.b, s.b.indexOf(white ? "K" : "k"), !white);
export function chessPlay(s: Chess, m: Move): Chess {
  const b = [...s.b], p = b[m.f], w = isW(p);
  b[m.t] = m.p ? (w ? m.p : m.p.toLowerCase()) : p;
  b[m.f] = ".";
  if (p === "P" && m.t === s.ep) b[m.t + 8] = ".";
  if (p === "p" && m.t === s.ep) b[m.t - 8] = ".";
  if ((p === "K" || p === "k") && Math.abs(m.t - m.f) === 2) { const r = m.t > m.f ? m.f + 3 : m.f - 4; b[(m.f + m.t) / 2] = b[r]; b[r] = "."; }
  let c = s.castle;
  for (const [sq, k] of [[60, "KQ"], [4, "kq"], [63, "K"], [56, "Q"], [7, "k"], [0, "q"]] as const) if (m.f === sq || m.t === sq) c = [...c].filter((x) => !k.includes(x)).join("");
  return { b, w: !s.w, castle: c, ep: (p === "P" || p === "p") && Math.abs(m.t - m.f) === 16 ? (m.f + m.t) / 2 : -1 };
}
export function chessPseudo(s: Chess, only?: number): Move[] {
  const o: Move[] = [];
  for (let f = 0; f < 64; f++) {
    const p = s.b[f];
    if (p === "." || isW(p) !== s.w || (only !== undefined && f !== only)) continue;
    const x = f % 8, y = f >> 3, k = p.toUpperCase();
    if (k === "P") {
      const d = s.w ? -1 : 1, add = (t: number) => { if (t < 8 || t > 55) for (const q of ["Q", "N", "R", "B"]) o.push({ f, t, p: q }); else o.push({ f, t }); };
      if (s.b[f + d * 8] === ".") { add(f + d * 8); if (y === (s.w ? 6 : 1) && s.b[f + d * 16] === ".") o.push({ f, t: f + d * 16 }); }
      for (const a of [-1, 1]) if (x + a >= 0 && x + a < 8) { const t = f + d * 8 + a; if ((s.b[t] !== "." && isW(s.b[t]) !== s.w) || t === s.ep) add(t); }
      continue;
    }
    const dirs = k === "N" ? KNIGHT : k === "R" ? ROOK : k === "B" ? BISH : [...ROOK, ...BISH];
    for (const [a, c] of dirs) for (let n = 1; n < 8; n++) {
      const X = x + a * n, Y = y + c * n;
      if (X < 0 || Y < 0 || X > 7 || Y > 7) break;
      const q = s.b[Y * 8 + X];
      if (q === ".") o.push({ f, t: Y * 8 + X }); else { if (isW(q) !== s.w) o.push({ f, t: Y * 8 + X }); break; }
      if (k === "N" || k === "K") break;
    }
    if (k === "K" && f === (s.w ? 60 : 4) && !attacked(s.b, f, !s.w)) {
      if (s.castle.includes(s.w ? "K" : "k") && s.b[f + 1] === "." && s.b[f + 2] === "." && !attacked(s.b, f + 1, !s.w)) o.push({ f, t: f + 2 });
      if (s.castle.includes(s.w ? "Q" : "q") && s.b[f - 1] === "." && s.b[f - 2] === "." && s.b[f - 3] === "." && !attacked(s.b, f - 1, !s.w)) o.push({ f, t: f - 2 });
    }
  }
  return o;
}
export const chessMoves = (s: Chess, only?: number) => chessPseudo(s, only).filter((m) => !inCheck(chessPlay(s, m), s.w));
const VAL: Record<string, number> = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0 };
export function chessScore(s: Chess) {
  let v = 0, heavy = 0;
  for (const p of s.b) if ("QRqr".includes(p)) heavy++;
  s.b.forEach((p, i) => {
    if (p === ".") return;
    const w = isW(p), k = p.toUpperCase(), x = i % 8, y = w ? i >> 3 : 7 - (i >> 3), mid = 3.5 - Math.abs(x - 3.5) + (3.5 - Math.abs(y - 3.5));
    let n = VAL[k];
    if (k === "P") n += (6 - y) * 7 + (x > 1 && x < 6 ? (6 - y) * 4 : 0);
    else if (k === "N") n += mid * 9 - (y === 7 ? 12 : 0);
    else if (k === "B") n += mid * 5 - (y === 7 ? 10 : 0);
    else if (k === "R") n += y === 1 ? 20 : 0;
    else if (k === "Q") n += mid * 2;
    else n += heavy > 2 ? (y === 7 ? 20 : -20 * (7 - y)) + (x > 5 || x < 3 ? 15 : 0) : mid * 8;
    v += w === s.w ? n : -n;
  });
  return v;
}
export function chessBest(s: Chess, depth: number, slop: number, ms = 1000): Move | null {
  const end = Date.now() + ms;
  const order = (st: Chess, l: Move[]) => l.map((m) => ({ m, k: (st.b[m.t] !== "." ? VAL[st.b[m.t].toUpperCase()] * 10 - VAL[st.b[m.f].toUpperCase()] : 0) + (m.p === "Q" ? 5000 : 0) })).sort((a, b) => b.k - a.k).map((x) => x.m);
  const go = (st: Chess, d: number, a: number, b: number): number => {
    const quiet = d <= 0;
    if (quiet) { const e = chessScore(st); if (e >= b || d < -4) return e; a = Math.max(a, e); }
    const list = order(st, chessPseudo(st).filter((m) => !quiet || st.b[m.t] !== "."));
    let any = false;
    for (const m of list) {
      const n = chessPlay(st, m);
      if (inCheck(n, st.w)) continue;
      any = true;
      const v = -go(n, d - 1, -b, -a);
      if (v >= b) return v;
      if (v > a) a = v;
      if (Date.now() > end) break;
    }
    if (!any && !quiet) return inCheck(st) ? -90000 - d : 0;
    return a;
  };
  let best: Move | null = null, bv = -1e9;
  for (const m of order(s, shuffle(chessMoves(s)))) {
    const v = -go(chessPlay(s, m), depth - 1, -1e6, slop ? 1e6 : -bv) + Math.random() * slop;
    if (best && Date.now() > end) break; // out of time: this value is unfinished
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

// ---------- Bowling ----------
// Points per finished frame, running total. The last frame may hold three balls.
export function bowlScore(rolls: number[], frames = 10): number[] {
  const out: number[] = [];
  let i = 0, sum = 0;
  for (let f = 0; f < frames; f++) {
    const [a, b, c] = [rolls[i], rolls[i + 1], rolls[i + 2]], strike = a === 10, bonus = strike || a + b === 10;
    if (a === undefined || b === undefined || (bonus && c === undefined)) break;
    sum += a + b + (bonus ? c : 0); out.push(sum); i += strike ? 1 : 2;
  }
  return out;
}
export interface Pin { x: number; z: number; vx: number; vz: number; down: boolean; id: number }
const REACH = 0.15, SLOW = 0.4;
export const PIN_Z = 18.3;
export const pinRack = (): Pin[] => [0, 1, 2, 3].flatMap((r) => Array.from({ length: r + 1 }, (_, k) => ({ x: (k - r / 2) * 0.305 + (Math.random() - 0.5) * 0.012, z: PIN_Z + r * 0.264 + (Math.random() - 0.5) * 0.012, vx: 0, vz: 0, down: false, id: (r * (r + 1)) / 2 + k })));
// One physics step in meters. Ball 6.5 kg, pins 1.55 kg. A falling pin reaches further than a standing one. Returns the hits.
export function bowlStep(b: { x: number; z: number; vx: number; vz: number; gutter: boolean }, pins: Pin[], dt: number) {
  let hits = 0;
  b.x += b.vx * dt; b.z += b.vz * dt;
  if (!b.gutter) for (const p of pins) {
    const dx = p.x - b.x, dz = p.z - b.z, l = Math.hypot(dx, dz);
    if (l > 0.168 || !l) continue;
    const nx = dx / l, nz = dz / l, v = (b.vx - p.vx) * nx + (b.vz - p.vz) * nz;
    p.x = b.x + nx * 0.168; p.z = b.z + nz * 0.168;
    if (v <= 0) continue;
    const j = (1.6 * v) / (1 / 6.5 + 1 / 1.55);
    b.vx -= (j / 6.5) * nx; b.vz -= (j / 6.5) * nz; p.vx += (j / 1.55) * nx; p.vz += (j / 1.55) * nz;
    if (!p.down) { p.down = true; hits++; }
  }
  for (const p of pins) {
    const s = Math.hypot(p.vx, p.vz);
    if (!s) continue;
    const k = Math.max(0, s - 4 * dt) / s;
    p.vx *= k; p.vz *= k; p.x += p.vx * dt; p.z += p.vz * dt;
    if (Math.abs(p.x) > 0.72) { p.x = Math.sign(p.x) * 0.72; p.vx *= -0.5; } // side boards throw pins back
    for (const q of pins) {
      if (q === p || (q.down && p.id > q.id)) continue;
      const dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz), reach = q.down ? 0.12 : REACH;
      if (l > reach || !l) continue;
      const nx = dx / l, nz = dz / l, v = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz;
      if (v <= SLOW) continue; // a slow touch leaves the pin standing
      const j = 0.8 * v;
      p.vx -= j * nx; p.vz -= j * nz; q.vx += j * nx; q.vz += j * nz;
      if (!q.down) { q.down = true; hits++; }
    }
  }
  return hits;
}

// ---------- Darts ----------
export const DART_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
// Position in millimeters from the bull, y pointing down.
export function dartAt(x: number, y: number): { n: number; m: number; pts: number; name: string } {
  const r = Math.hypot(x, y);
  if (r <= 6.35) return { n: 25, m: 2, pts: 50, name: "Bullseye" };
  if (r <= 15.9) return { n: 25, m: 1, pts: 25, name: "25" };
  if (r > 170) return { n: 0, m: 0, pts: 0, name: "Miss" };
  const n = DART_ORDER[Math.floor(((Math.atan2(x, -y) / (Math.PI * 2) + 1 + 1 / 40) % 1) * 20)];
  const m = r >= 99 && r <= 107 ? 3 : r >= 162 ? 2 : 1;
  return { n, m, pts: n * m, name: `${["", "", "Double ", "Triple "][m]}${n}` };
}

// ---------- One line drawing ----------
// A random walk that never repeats a line, so the figure can always be drawn in one go.
export function oneLineMake(n: number, lines: number): { edges: [number, number][]; start: number } {
  for (;;) {
    const edges: [number, number][] = [], used = new Set<string>(), start = Math.floor(Math.random() * n * n);
    let at = start;
    while (edges.length < lines) {
      const x = at % n, y = (at / n) | 0, free: number[] = [];
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const X = x + dx, Y = y + dy, j = Y * n + X;
        if ((dx || dy) && X >= 0 && Y >= 0 && X < n && Y < n && !used.has(`${Math.min(at, j)}-${Math.max(at, j)}`)) free.push(j);
      }
      if (!free.length) break;
      const j = free[Math.floor(Math.random() * free.length)];
      used.add(`${Math.min(at, j)}-${Math.max(at, j)}`); edges.push([at, j]); at = j;
    }
    if (edges.length === lines && new Set(edges.flat()).size >= Math.min(n * n - 1, lines * 0.6)) return { edges, start };
  }
}
export const oddDots = (edges: [number, number][]) => { const c = new Map<number, number>(); edges.flat().forEach((v) => c.set(v, (c.get(v) ?? 0) + 1)); return [...c].filter(([, k]) => k % 2).map(([v]) => v); };
