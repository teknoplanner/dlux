import { G, GameDef, HUES, P, btn, canvas, clamp, dirOf, grid, h, near, pick, pointer, range, refill, rnd, row, shuffle } from "./shared.ts";
import { chessBest, chessMoves, chessPlay, chessStart, DICE_ROWS, diceScore, inCheck, Move, near8, search } from "../logic.ts";

const LV = ["Easy", "Medium", "Hard", "2 players"];
const T = "\uFE0E";
const GLYPH: Record<string, string> = { K: "♚", Q: "♛", R: "♜", B: "♝", N: "♞", P: "♟" }, PN: Record<string, string> = { K: "king", Q: "queen", R: "rook", B: "bishop", N: "knight", P: "pawn" };

const chess: GameDef = {
  modes: LV,
  run(g) {
    let s = chessStart(), sel = -1, last: Move | null = null, busy = false, moves = chessMoves(s), promo: Move[] = [];
    const hist: { s: typeof s; quiet: number }[] = [], two = g.mode === "2 players", ask = h("div.gx-row"), taken = h("p.gx-lbl.taken");
    let quiet = 0; const key = (q: typeof s) => q.b.join("") + q.w + q.castle + q.ep;
    const b = grid(g, 8, 8, { cls: "gx-chess", max: 520, gap: 0, label: "Chess board", click });
    b.cells.forEach((c, i) => c.classList.add(((i >> 3) + i) % 2 ? "dk" : "lt"));
    function draw() {
      const chk = inCheck(s) ? s.b.indexOf(s.w ? "K" : "k") : -1, to = moves.filter((m) => m.f === sel).map((m) => m.t);
      b.cells.forEach((c, i) => { const p = s.b[i], w = p < "a"; c.textContent = p === "." ? "" : GLYPH[p.toUpperCase()] + T; c.classList.toggle("wh", p !== "." && w); c.classList.toggle("bl", p !== "." && !w); c.classList.toggle("sel", i === sel); c.classList.toggle("last", last?.f === i || last?.t === i); c.classList.toggle("chk", i === chk); c.classList.toggle("can", to.includes(i)); c.classList.toggle("cap", to.includes(i) && p !== "."); c.setAttribute("aria-label", `${"abcdefgh"[i % 8]}${8 - (i >> 3)}${p === "." ? "" : `, ${w ? "white" : "black"} ${PN[p.toUpperCase()]}`}${to.includes(i) ? ", legal move" : ""}`); });
      const gone = (st: string) => [...st].flatMap((p) => { const n = s.b.filter((x) => x === p).length, full = p.toUpperCase() === "P" ? 8 : p.toUpperCase() === "Q" ? 1 : 2; return Array(Math.max(0, full - n)).fill(GLYPH[p.toUpperCase()] + T); }).join("");
      taken.textContent = `Taken by white: ${gone("qrbnp") || "none"}   Taken by black: ${gone("QRBNP") || "none"}`;
      ask.replaceChildren(...promo.map((m) => btn(PN[m.p!], () => { promo = []; go(m); })));
    }
    function click(i: number) {
      if (busy || promo.length) return;
      const m = moves.filter((x) => x.f === sel && x.t === i);
      if (m.length > 1) { promo = m; g.msg("Promote your pawn to:"); return draw(); }
      if (m.length) return go(m[0]);
      sel = s.b[i] !== "." && s.b[i] < "a" === s.w && i !== sel ? i : -1; draw();
    }
    function go(m: Move) {
      hist.push({ s, quiet }); const cap = s.b[m.t] !== "." || (s.b[m.f].toUpperCase() === "P" && m.t === s.ep), pawn = s.b[m.f].toUpperCase() === "P";
      s = chessPlay(s, m); last = m; sel = -1; moves = chessMoves(s); quiet = cap || pawn ? 0 : quiet + 1; g.sfx(cap ? "hit" : "move"); draw();
      const n = 1 + hist.filter((q) => key(q.s) === key(s)).length, rest = s.b.filter((p) => !".Kk".includes(p)).join("");
      if (!moves.length) { const c = inCheck(s); return g.over({ won: c ? !s.w || two : undefined, title: c ? `Checkmate, ${s.w ? "black" : "white"} wins` : "Stalemate, a draw", detail: `${Math.ceil(hist.length / 2)} moves` }); }
      if (n > 2 || quiet >= 100 || /^[bn]?$/i.test(rest)) return g.over({ title: "A draw", detail: n > 2 ? "The same position came up three times." : quiet >= 100 ? "Fifty moves without a capture or pawn move." : "Neither side has enough left to checkmate." });
      g.msg(inCheck(s) ? "Check." : two ? `${s.w ? "White" : "Black"} to move` : s.w ? "Your move" : "Thinking");
      if (!two && !s.w) { busy = true; g.after(320, () => { const r = chessBest(s, { Easy: 1, Medium: 2, Hard: 3 }[g.mode]!, { Easy: 90, Medium: 12, Hard: 0 }[g.mode]!); busy = false; if (r && !g.ended) go(r); }); }
    }
    g.el.append(b.el, ask, taken, row(btn("Take back", () => { if (busy || g.ended || !hist.length) return; do ({ s, quiet } = hist.pop()!); while (!two && !s.w && hist.length); last = null; sel = -1; promo = []; moves = chessMoves(s); draw(); g.msg(`${s.w ? "White" : "Black"} to move`); }), btn("Hint", () => { if (busy || g.ended) return; const m = chessBest(s, 2, 0); if (m) { sel = m.f; draw(); b.cells[m.t].classList.add("hint"); } })));
    draw(); g.msg(two ? "White to move" : "You play white. Tap a piece to see its moves.");
  },
};

// Checkers: 1/2 is the lower side's man/king, -1/-2 the upper side's.
interface Ck { b: number[]; t: number }
type CkM = { path: number[]; cap: number[] };
function ckMoves({ b, t }: Ck): CkM[] {
  const jumps: CkM[] = [], steps: CkM[] = [];
  const dirs = (p: number) => (Math.abs(p) === 2 ? [-9, -7, 7, 9] : t > 0 ? [-9, -7] : [7, 9]);
  const ok = (a: number, c: number, r: number) => c >= 0 && c < 64 && Math.abs((c % 8) - (a % 8)) === r;
  const jump = (at: number, p: number, path: number[], cap: number[]) => { let more = false; for (const d of dirs(p)) { const m = at + d, e = at + 2 * d; if (!ok(at, e, 2) || cap.includes(m) || b[m] * t >= 0 || (b[e] && e !== path[0])) continue; more = true; jump(e, p, [...path, e], [...cap, m]); } if (!more && cap.length) jumps.push({ path, cap }); };
  b.forEach((p, i) => { if (p * t <= 0) return; jump(i, p, [i], []); for (const d of dirs(p)) if (ok(i, i + d, 1) && !b[i + d]) steps.push({ path: [i, i + d], cap: [] }); });
  return jumps.length ? jumps : steps;
}
const ckPlay = (s: Ck, m: CkM): Ck => { const b = [...s.b], e = m.path[m.path.length - 1]; let p = b[m.path[0]]; b[m.path[0]] = 0; m.cap.forEach((c) => (b[c] = 0)); if ((p === 1 && e < 8) || (p === -1 && e > 55)) p *= 2; b[e] = p; return { b, t: -s.t }; };
const checkers: GameDef = {
  modes: LV,
  run(g) {
    let s: Ck = { b: range(64).map((i) => (((i >> 3) + i) % 2 ? (i < 24 ? -1 : i > 39 ? 1 : 0) : 0)), t: 1 }, sel: number[] = [], busy = false, quiet = 0, was: number[] = []; const two = g.mode === "2 players";
    const b = grid(g, 8, 8, { cls: "gx-ck", max: 500, gap: 0, label: "Checkers board", click });
    b.cells.forEach((c, i) => c.classList.add(((i >> 3) + i) % 2 ? "dk" : "lt"));
    const live = () => ckMoves(s).filter((m) => sel.every((x, k) => m.path[k] === x));
    function draw() { const ms = live(), movable = new Set(ckMoves(s).map((m) => m.path[0])), to = sel.length ? ms.map((m) => m.path[sel.length]) : []; b.cells.forEach((c, i) => { const p = s.b[i]; c.replaceChildren(...(p ? [h(`i.${p > 0 ? "red" : "blk"}`, {}, Math.abs(p) === 2 ? "♛" + T : "")] : [])); c.classList.toggle("sel", sel.includes(i)); c.classList.toggle("last", was.includes(i)); c.classList.toggle("can", to.includes(i)); c.classList.toggle("mv", !sel.length && !busy && movable.has(i)); c.setAttribute("aria-label", `${"abcdefgh"[i % 8]}${8 - (i >> 3)}${p ? `, ${p > 0 ? "red" : "black"} ${Math.abs(p) === 2 ? "king" : "piece"}` : ""}`); }); }
    function click(i: number) { if (busy) return; if (sel.length) { const ms = live().filter((m) => m.path[sel.length] === i); if (ms.length) { sel.push(i); const done = ms.length === 1 ? ms[0] : ms.find((m) => m.path.length === sel.length); if (done) return go(done); g.msg("Two ways to go on. Pick the next jump."); return draw(); } } sel = ckMoves(s).some((m) => m.path[0] === i) ? [i] : []; if (!sel.length && s.b[i] * s.t > 0) g.msg(ckMoves(s)[0]?.cap.length ? "A capture is available and must be taken." : "That piece cannot move."); draw(); }
    function go(m: CkM) {
      quiet = m.cap.length || Math.abs(s.b[m.path[0]]) === 1 ? 0 : quiet + 1; was = m.path; s = ckPlay(s, m); sel = []; g.sfx(m.cap.length ? "hit" : "move"); const ms = ckMoves(s);
      if (!ms.length) { draw(); return g.over({ won: two || s.t < 0, title: s.t < 0 ? "Red wins" : "Black wins" }); }
      if (quiet >= 80) { draw(); return g.over({ title: "A draw", detail: "Forty moves each with kings only and no capture." }); }
      busy = !two && s.t < 0; draw(); g.msg(ms[0].cap.length ? `${s.t > 0 ? "Red" : "Black"} must capture` : `${s.t > 0 ? "Red" : "Black"} to move`);
      if (busy) g.after(450, () => { const D = { Easy: 1, Medium: 4, Hard: 6 }[g.mode]!, sc = (q: Ck) => q.b.reduce((a, p, i) => a + (p ? Math.sign(p) * (Math.abs(p) === 2 ? 175 : 100 + (p > 0 ? 7 - (i >> 3) : i >> 3) * 3 + (i % 8 === 0 || i % 8 === 7 ? 4 : 0)) : 0), 0) * q.t; let bm = ms[0], bv = -1e9; for (const x of shuffle([...ms])) { const v = -search(ckPlay(s, x), D - 1, -1e9, -bv, { moves: ckMoves, play: ckPlay, score: (q) => (ckMoves(q).length ? sc(q) : -9000), done: () => false }) + (g.mode === "Easy" ? rnd(90) : 0); if (v > bv) { bv = v; bm = x; } } busy = false; if (!g.ended) go(bm); });
    }
    g.el.append(b.el); draw(); g.msg(two ? "Red starts. Captures are compulsory." : "You play red. Captures are compulsory.");
  },
};

interface Rv { b: number[]; t: number }
const RD = [-9, -8, -7, -1, 1, 7, 8, 9];
const flips = (s: Rv, i: number) => { if (s.b[i]) return []; const o: number[] = []; for (const d of RD) { const r: number[] = []; for (let a = i, c = i + d; c >= 0 && c < 64 && Math.abs((c % 8) - (a % 8)) < 2; a = c, c += d) { if (s.b[c] === -s.t) r.push(c); else { if (s.b[c] === s.t) o.push(...r); break; } } } return o; };
const rvMoves = (s: Rv) => { const m = range(64).filter((i) => flips(s, i).length); return m.length ? m : flipsAny({ b: s.b, t: -s.t }) ? [-1] : []; };
const flipsAny = (s: Rv) => range(64).some((i) => flips(s, i).length);
const rvPlay = (s: Rv, i: number): Rv => { const b = [...s.b]; if (i >= 0) [i, ...flips(s, i)].forEach((j) => (b[j] = s.t)); return { b, t: -s.t }; };
const RW = [120, -20, 20, 5, -20, -40, -5, -5, 20, -5, 15, 3, 5, -5, 3, 3];
const rvW = range(64).map((i) => { const x = Math.min(i % 8, 7 - (i % 8)), y = Math.min(i >> 3, 7 - (i >> 3)); return RW[y * 4 + x]; });
const reversi: GameDef = {
  modes: LV,
  run(g) {
    const two = g.mode === "2 players"; let s: Rv = { b: Array(64).fill(0), t: 1 }, busy = false, lastI = -1; s.b[27] = s.b[36] = -1; s.b[28] = s.b[35] = 1;
    const b = grid(g, 8, 8, { cls: "gx-rv", max: 480, gap: 2, label: "Reversi board", click: (i) => { if (!busy && flips(s, i).length) go(i); } }), tally = h("p.gx-lbl");
    b.cells.forEach((c) => c.append(h("i")));
    function draw() { const m = busy ? [] : rvMoves(s); b.cells.forEach((c, i) => { c.className = `gx-cell${s.b[i] ? (s.b[i] > 0 ? " bk" : " wt") : m.includes(i) ? " can" : ""}${i === lastI ? " last" : ""}`; c.setAttribute("aria-label", `Row ${(i >> 3) + 1}, column ${(i % 8) + 1}, ${s.b[i] ? (s.b[i] > 0 ? "black" : "white") : m.includes(i) ? "legal move" : "empty"}`); }); tally.textContent = `Black ${s.b.filter((x) => x > 0).length}, white ${s.b.filter((x) => x < 0).length}`; }
    function go(i: number) {
      s = rvPlay(s, i); lastI = i; g.sfx("move"); let m = rvMoves(s);
      if (!m.length) { busy = false; draw(); const n = s.b.reduce((a, v) => a + v, 0), x = s.b.filter((v) => v > 0).length, y = s.b.filter((v) => v < 0).length; return g.over({ won: n ? two || n > 0 : undefined, title: n ? `${n > 0 ? "Black" : "White"} wins` : "A draw", detail: `Black ${x}, white ${y}` }); }
      if (m[0] === -1) { g.msg(`${s.t > 0 ? "Black" : "White"} has no move and passes.`); s = { b: s.b, t: -s.t }; m = rvMoves(s); } else g.msg(`${s.t > 0 ? "Black" : "White"} to move`);
      busy = !two && s.t < 0; draw();
      if (busy) g.after(550, () => { const left = s.b.filter((v) => !v).length, D = g.mode === "Easy" ? 1 : g.mode === "Medium" ? 2 : left < 9 ? 8 : 4; let bm = m[0], bv = -1e9; for (const x of shuffle([...m])) { const v = -search(rvPlay(s, x), D - 1, -1e9, -bv, { moves: rvMoves, play: rvPlay, done: () => false, score: (q) => (!rvMoves(q).length ? q.b.reduce((a, c) => a + c, 0) * 100 : q.b.reduce((a, c, k) => a + c * rvW[k], 0)) * q.t }) + (g.mode === "Easy" ? rnd(70) : 0); if (v > bv) { bv = v; bm = x; } } busy = false; if (!g.ended) go(bm); });
    }
    g.el.append(b.el, tally); draw(); g.msg(two ? "Black starts. Trap discs between two of yours to flip them." : "You play black. Trap white discs between yours to flip them.");
  },
};

// Line games on a w x h board: shared win test.
const lineAt = (b: number[], w: number, hh: number, n: number, i: number) => { for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const l = [i]; for (const s of [1, -1]) for (let k = 1; ; k++) { const x = (i % w) + dx * k * s, y = ((i / w) | 0) + dy * k * s; if (x < 0 || y < 0 || x >= w || y >= hh || b[y * w + x] !== b[i]) break; l.push(y * w + x); } if (l.length >= n) return l; } return null; };

const four: GameDef = {
  modes: LV,
  run(g) {
    const two = g.mode === "2 players"; let b: number[] = Array(42).fill(0), t = 1, busy = false;
    const gr = grid(g, 7, 6, { cls: "gx-four", max: 480, gap: 0, label: "Four in a row board", click: (i) => { if (!busy) go(i % 7); } }); gr.cells.forEach((c) => c.append(h("i")));
    const land = (q: number[], c: number) => { for (let r = 5; r >= 0; r--) if (!q[r * 7 + c]) return r * 7 + c; return -1; };
    const lines = range(42).flatMap((i) => [[1, 0], [0, 1], [1, 1], [1, -1]].flatMap(([dx, dy]) => { const x = i % 7, y = (i / 7) | 0; return x + 3 * dx > 6 || y + 3 * dy > 5 || y + 3 * dy < 0 ? [] : [range(4).map((k) => (y + dy * k) * 7 + x + dx * k)]; }));
    type S = { b: number[]; t: number; w: boolean };
    const o = { moves: (s: S) => [3, 2, 4, 1, 5, 0, 6].filter((c) => !s.b[c]), play: (s: S, c: number): S => { const n = [...s.b], i = land(n, c); n[i] = s.t; return { b: n, t: -s.t, w: !!lineAt(n, 7, 6, 4, i) }; }, done: (s: S) => s.w, score: (s: S) => (s.w ? s.b.filter(Boolean).length - 1e5 : lines.reduce((a, l) => { const v = l.reduce((q, i) => q + s.b[i], 0), e = l.filter((i) => s.b[i]).length; return e === Math.abs(v) ? a + Math.sign(v) * [0, 1, 6, 30, 0][e] : a; }, 0) * s.t) };
    function go(c: number) {
      const i = land(b, c); if (i < 0 || g.ended) return; b[i] = t; const e = gr.cells[i]; e.classList.add(t > 0 ? "a" : "b"); (e.firstChild as HTMLElement).style.setProperty("--from", String(((i / 7) | 0) + 1)); e.setAttribute("aria-label", `Column ${c + 1}, ${t > 0 ? "red" : "yellow"}`); g.sfx("move");
      const w = lineAt(b, 7, 6, 4, i); if (w) { w.forEach((k) => gr.cells[k].classList.add("win")); return g.over({ won: two || t > 0, title: `${t > 0 ? "Red" : "Yellow"} connects four` }); }
      if (b.every(Boolean)) return g.over({ title: "Board full, a draw" });
      t = -t; g.msg(`${t > 0 ? "Red" : "Yellow"} to drop`); busy = !two && t < 0;
      if (busy) g.after(480, () => { let bm = 3, bv = -1e9; const s: S = { b, t, w: false }, D = { Easy: 2, Medium: 4, Hard: 7 }[g.mode]!; const easy = g.mode === "Easy"; for (const m of o.moves(s)) { const v = -search(o.play(s, m), D - 1, -1e9, easy ? 1e9 : -bv, o) + (easy ? rnd(24) : 0); if (v > bv) { bv = v; bm = m; } } busy = false; if (!g.ended) go(bm); });
    }
    g.onKey((k) => { if (+k >= 1 && +k <= 7 && !busy) go(+k - 1); });
    g.el.append(gr.el); g.msg(`${two ? "Red starts" : "You play red"}. Tap a column, or press 1 to 7.`);
  },
};

const ttt: GameDef = {
  modes: ["Easy", "Unbeatable", "2 players"],
  run(g) {
    const two = g.mode === "2 players"; let b: number[] = Array(9).fill(0), t = 1, first = 1, busy = false; const tl = [0, 0, 0], tally = h("p.gx-lbl");
    const gr = grid(g, 3, 3, { cls: "gx-ttt", max: 360, gap: 6, label: "Tic tac toe board", click: (i) => { if (!busy && !b[i]) go(i); } });
    const best = (q: number[], s: number): [number, number] => { let r: [number, number] = [-9, -1]; for (const i of shuffle(range(9).filter((k) => !q[k]))) { q[i] = s; const v = lineAt(q, 3, 3, 3, i) ? 1 : q.every(Boolean) ? 0 : -best(q, -s)[0]; q[i] = 0; if (v > r[0]) r = [v, i]; } return r; };
    const X = '<svg viewBox="0 0 100 100"><path d="M24 24L76 76M76 24L24 76"/></svg>', O = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="28"/></svg>';
    const count = () => (tally.textContent = `${two ? "X" : "You"} ${tl[0]}, ${two ? "O" : "computer"} ${tl[1]}, draws ${tl[2]}`);
    const draw = () => { gr.cells.forEach((c, i) => { c.className = `gx-cell${b[i] ? (b[i] > 0 ? " x" : " o") : ""}`; c.innerHTML = b[i] ? (b[i] > 0 ? X : O) : ""; c.setAttribute("aria-label", `Square ${i + 1}, ${["O", "empty", "X"][b[i] + 1]}`); }); count(); };
    const ai = () => { busy = true; g.after(380, () => { busy = false; const open = range(9).filter((i) => !b[i]); go(g.mode === "Easy" && Math.random() < 0.55 ? pick(open) : best(b, t)[1]); }); };
    function round(m: string) { g.msg(m); busy = true; g.after(1500, () => { busy = false; b = Array(9).fill(0); first = -first; t = first; draw(); g.msg(t > 0 ? "X to start" : "O to start"); if (!two && t < 0) ai(); }); }
    function go(i: number) { b[i] = t; g.sfx("tap"); draw(); const w = lineAt(b, 3, 3, 3, i); if (w) { w.forEach((k) => gr.cells[k].classList.add("win")); tl[t > 0 ? 0 : 1]++; g.sfx(t > 0 || two ? "good" : "bad"); count(); return round(`${t > 0 ? "X" : "O"} wins the round`); } if (b.every(Boolean)) { tl[2]++; count(); return round("A draw"); } t = -t; g.msg(`${t > 0 ? "X" : "O"} to play`); if (!two && t < 0) ai(); }
    g.el.append(gr.el, tally); draw(); g.msg(two ? "X starts. Rounds keep coming and the starter alternates." : "You are X. Rounds keep coming and the starter alternates.");
  },
};

const gomoku: GameDef = {
  modes: ["Easy", "Hard", "2 players"],
  run(g) {
    const n = 13, two = g.mode === "2 players", b: number[] = Array(n * n).fill(0); let t = 1, busy = false;
    const gr = grid(g, n, n, { cls: "gx-go", max: 540, gap: 0, label: "Five in a row board", click: (i) => { if (!busy && !b[i]) go(i); } }); gr.cells.forEach((c) => c.append(h("i")));
    // Score a point by the runs it would make for one side, counting open ends.
    const val = (i: number, s: number) => { let v = 0; for (const [dx, dy] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { let len = 1, open = 0; for (const q of [1, -1]) for (let k = 1; k < 6; k++) { const x = (i % n) + dx * k * q, y = ((i / n) | 0) + dy * k * q; if (x < 0 || y < 0 || x >= n || y >= n || b[y * n + x] === -s) break; if (!b[y * n + x]) { open++; break; } len++; } v += len >= 5 ? 1e6 : open ? [0, 1, 12, 120, 1500][len] * (open === 2 ? 4 : 1) : 0; } return v; };
    function go(i: number) {
      gr.cells.forEach((c) => c.classList.remove("last")); b[i] = t; gr.cells[i].classList.add(t > 0 ? "bk" : "wt", "last"); gr.cells[i].setAttribute("aria-label", t > 0 ? "Black stone" : "White stone"); g.sfx("tap");
      const w = lineAt(b, n, n, 5, i); if (w) { w.forEach((k) => gr.cells[k].classList.add("win")); return g.over({ won: two || t > 0, title: `${t > 0 ? "Black" : "White"} makes five` }); } if (b.every(Boolean)) return g.over({ title: "Board full, a draw" });
      t = -t; busy = !two && t < 0; g.msg(`${t > 0 ? "Black" : "White"} to play`);
      if (busy) g.after(420, () => { busy = false; let bi = 84, bv = -1; for (let k = 0; k < n * n; k++) if (!b[k] && near8(k, n, n).some((j) => b[j])) { const v = (val(k, t) * 1.15 + val(k, -t)) * (g.mode === "Easy" ? 0.3 + Math.random() : 1) + Math.random(); if (v > bv) { bv = v; bi = k; } } go(bi); });
    }
    g.el.append(gr.el); g.msg(`${two ? "Black starts" : "You play black"}. Get five in a line, any direction.`);
  },
};

interface Mc { p: number[]; t: number }
const mcMoves = (s: Mc) => range(6).map((i) => i + (s.t ? 7 : 0)).filter((i) => s.p[i]);
const mcPlay = (s: Mc, m: number): Mc => { const p = [...s.p]; let n = p[m], i = m; p[m] = 0; const skip = s.t ? 6 : 13, home = s.t ? 13 : 6; while (n) { i = (i + 1) % 14; if (i === skip) continue; p[i]++; n--; } if (i !== home && p[i] === 1 && (i > 6) === !!s.t && p[12 - i]) { p[home] += p[12 - i] + 1; p[i] = p[12 - i] = 0; } const t = i === home ? s.t : 1 - s.t; const a = range(6).reduce((x, k) => x + p[k], 0), b = range(6).reduce((x, k) => x + p[k + 7], 0); if (!a || !b) { p[6] += a; p[13] += b; for (const k of range(6)) p[k] = p[k + 7] = 0; } return { p, t }; };
const mancala: GameDef = {
  modes: LV,
  run(g) {
    const two = g.mode === "2 players"; let s: Mc = { p: range(14).map((i) => (i % 7 === 6 ? 0 : 4)), t: 0 }, busy = false;
    const pit = range(14).map((i) => h(i % 7 === 6 ? "div.store" : "button.pit", { style: { gridArea: i === 6 ? "1/8/3/9" : i === 13 ? "1/1/3/2" : i < 6 ? `2/${i + 2}` : `1/${14 - i}` }, onclick: () => { if (!busy && !g.ended && i % 7 !== 6 && mcMoves(s).includes(i)) void go(i); } }));
    g.el.append(h("div.gx-manc", {}, ...pit));
    const seeds = (n: number, i: number) => range(Math.min(n, 24)).map((k) => { const a = k * 2.4 + i, r = Math.sqrt(k + 0.4) * (i % 7 === 6 ? 7.5 : 9.5); return h("i", { style: { left: `${50 + Math.cos(a) * r}%`, top: `${50 + Math.sin(a) * r * (i % 7 === 6 ? 0.9 : 1)}%`, background: HUES[(k + i) % 5] } }); });
    const draw = (p = s.p) => pit.forEach((e, i) => { e.replaceChildren(...seeds(p[i], i), h("b", {}, p[i])); e.classList.toggle("can", !busy && mcMoves(s).includes(i)); e.setAttribute("aria-label", i % 7 === 6 ? `${i === 6 ? "Your" : "Other"} store, ${p[i]}` : `${i < 6 ? "Lower" : "Upper"} pit, ${p[i]} seeds`); });
    async function go(m: number) {
      busy = true; const nx = mcPlay(s, m), show = [...s.p]; let n = show[m], i = m; show[m] = 0; draw(show);
      while (n) { i = (i + 1) % 14; if (i === (s.t ? 6 : 13)) continue; show[i]++; n--; g.sfx("tap"); draw(show); pit[i].classList.add("hop"); const e = pit[i]; g.after(150, () => e.classList.remove("hop")); await g.wait(130); if (g.dead) return; }
      const again = nx.t === s.t, home = s.t ? 13 : 6, took = nx.p[home] - show[home]; s = nx; const over = !range(6).some((k) => s.p[k] || s.p[k + 7]); busy = !two && s.t === 1 && !over; draw();
      if (over) { const d = s.p[6] - s.p[13]; return g.over({ won: d ? two || d > 0 : undefined, title: d ? `${d > 0 ? "Lower" : "Upper"} side wins` : "A draw", detail: `${s.p[6]} to ${s.p[13]}` }); }
      g.msg(`${again ? "Last seed in the store: another turn. " : took ? `Captured ${took}. ` : ""}${s.t ? "Upper" : "Lower"} side to sow`);
      if (busy) { await g.wait(500); if (g.dead) return; const o = { moves: mcMoves, play: mcPlay, done: (q: Mc) => q.p[6] > 24 || q.p[13] > 24, score: (q: Mc) => (q.p[6] - q.p[13]) * (q.t ? -1 : 1), same: (a: Mc, b: Mc) => a.t === b.t }; const D = { Easy: 1, Medium: 4, Hard: 8 }[g.mode]!; let bm = 7, bv = -1e9; for (const x of shuffle(mcMoves(s))) { const q = mcPlay(s, x), v = (q.t === s.t ? 1 : -1) * search(q, D - 1, -1e9, 1e9, o) + (g.mode === "Easy" ? rnd(5) : 0); if (v > bv) { bv = v; bm = x; } } await go(bm); }
    }
    draw(); g.msg(two ? "The lower side starts. Its store is on the right." : "You sow from the lower row. Your store is on the right.");
  },
};

// Backgammon: positive counts are yours (moving 24 to 1), negative are the computer's. Index 0 = your point 1.
interface Bg { p: number[]; bar: [number, number]; off: [number, number] }
const bgStart = (): Bg => { const p = Array(24).fill(0); p[23] = 2; p[12] = 5; p[7] = 3; p[5] = 5; p[0] = -2; p[11] = -5; p[16] = -3; p[18] = -5; return { p, bar: [0, 0], off: [0, 0] }; };
const bgFlip = (s: Bg): Bg => ({ p: s.p.map((_, i) => -s.p[23 - i]), bar: [s.bar[1], s.bar[0]], off: [s.off[1], s.off[0]] });
function bgTo(s: Bg, f: number, d: number): number | null { // f 24 = bar, returns -1 for bearing off
  if (s.bar[0] && f !== 24) return null; if (f === 24 ? !s.bar[0] : s.p[f] <= 0) return null;
  const t = f - d; if (t >= 0) return s.p[t] < -1 ? null : t;
  if (s.bar[0] || s.p.some((v, i) => i > 5 && v > 0)) return null;
  return t === -1 || !s.p.some((v, i) => i > f && v > 0) ? -1 : null;
}
const bgMove = (s: Bg, f: number, d: number): Bg => { const t = bgTo(s, f, d)!, q: Bg = { p: [...s.p], bar: [...s.bar], off: [...s.off] }; f === 24 ? q.bar[0]-- : q.p[f]--; if (t < 0) q.off[0]++; else { if (q.p[t] === -1) { q.p[t] = 0; q.bar[1]++; } q.p[t]++; } return q; };
const bgAll = (s: Bg, dice: number[]): { m: [number, number][]; s: Bg }[] => { const o: { m: [number, number][]; s: Bg }[] = [], seen = new Set<string>(); const go = (q: Bg, left: number[], m: [number, number][]) => { const k = q.p.join() + q.bar + left.join("|"); if (seen.has(k)) return; seen.add(k); let any = false; for (const d of new Set(left)) for (let f = 24; f >= 0; f--) if (bgTo(q, f, d) !== null) { any = true; const l = [...left]; l.splice(l.indexOf(d), 1); go(bgMove(q, f, d), l, [...m, [f, d]]); } if (!any) o.push({ m, s: q }); }; go(s, dice, []); const mx = Math.max(...o.map((x) => x.m.length)), top = Math.max(...dice), all = o.filter((x) => x.m.length === mx), big = all.filter((x) => x.m[0]?.[1] === top); return mx === 1 && big.length ? big : all; };
// How many of these dice can still be played, and which die moves keep that number (the higher die if only one fits).
const bgMost = (s: Bg, dice: number[]): number => { let n = 0; for (const d of new Set(dice)) for (let f = 24; f >= 0 && n < dice.length; f--) if (bgTo(s, f, d) !== null) n = Math.max(n, 1 + bgMost(bgMove(s, f, d), less(dice, d))); return n; };
const less = (dice: number[], d: number) => { const l = [...dice]; l.splice(l.indexOf(d), 1); return l; };
const bgLegal = (s: Bg, dice: number[], f: number): [number, number][] => { const need = bgMost(s, dice), top = Math.max(...dice); return [...new Set(dice)].flatMap((d): [number, number][] => { const t = bgTo(s, f, d); return t === null || 1 + bgMost(bgMove(s, f, d), less(dice, d)) < need || (need === 1 && d < top && range(25).some((x) => bgTo(s, x, top) !== null)) ? [] : [[t, d]]; }); };
const backgammon: GameDef = {
  run(g) {
    let s = bgStart(), dice: number[] = [], sel = -1, busy = false, past: [Bg, number[]][] = [];
    const pts = range(24).map((i) => h("button.pt", { class: `${i % 2 ? "odd" : ""} ${i > 11 ? "top" : ""}`, style: { gridColumn: i > 11 ? i - 11 + (i > 17 ? 1 : 0) : 12 - i + (i < 6 ? 1 : 0), gridRow: i > 11 ? 1 : 2 }, onclick: () => tap(i) })), bar = h("button.bar", { onclick: () => tap(24) }), off = h("button.off", { onclick: () => tap(-1) }), tray = h("div.gx-dice"), roll = btn("Roll", () => { if (!busy && !dice.length) throwDice(); }, "main"), undo = btn("Undo move", () => { const p = past.pop(); if (p && !busy) { [s, dice] = p; sel = -1; draw(); } }), end = btn("End turn", () => void ai(), "main");
    g.el.append(h("div.gx-bg", {}, ...pts, bar, off), tray, row(roll, undo, end));
    const legal = (f: number) => bgLegal(s, dice, f);
    const stack = (n: number) => range(Math.min(5, Math.abs(n))).map((k) => h(`i.${n > 0 ? "me" : "ai"}`, {}, k === 4 && Math.abs(n) > 5 ? Math.abs(n) : ""));
    function draw() { if (s.bar[0] && !busy && legal(24).length) sel = 24; const to = sel >= 0 ? legal(sel).map((x) => x[0]) : [], src = !busy && dice.length ? range(25).filter((f) => legal(f).length) : []; pts.forEach((e, i) => { e.replaceChildren(...stack(s.p[i])); e.classList.toggle("sel", i === sel); e.classList.toggle("can", to.includes(i)); e.classList.toggle("src", src.includes(i) && sel < 0); e.setAttribute("aria-label", `Point ${i + 1}, ${s.p[i] ? `${Math.abs(s.p[i])} ${s.p[i] > 0 ? "of yours" : "of theirs"}` : "empty"}`); }); bar.replaceChildren(...stack(-s.bar[1]), ...stack(s.bar[0])); bar.classList.toggle("sel", sel === 24); bar.classList.toggle("src", src.includes(24)); bar.setAttribute("aria-label", `Bar, ${s.bar[0]} of yours`); off.textContent = `Off ${s.off[0]}`; off.classList.toggle("can", to.includes(-1)); tray.replaceChildren(...dice.map(die)); roll.hidden = busy || !!dice.length || !!past.length; undo.hidden = busy || !past.length; end.hidden = busy || !(past.length || dice.length) || !!src.length; }
    function throwDice() { const a = rnd(6) + 1, b = rnd(6) + 1; dice = a === b ? [a, a, a, a] : [a, b]; g.sfx("hit"); past = []; draw(); g.msg(bgMost(s, dice) ? `You rolled ${a} and ${b}` : `You rolled ${a} and ${b}, but nothing can move.`); }
    function tap(i: number) { if (busy || !dice.length || g.ended) return; if (sel >= 0) { const m = legal(sel).sort((a, b) => a[1] - b[1]).find((x) => x[0] === i); if (m) { past.push([s, [...dice]]); s = bgMove(s, sel, m[1]); dice.splice(dice.indexOf(m[1]), 1); sel = -1; g.sfx("move"); draw(); if (s.off[0] === 15) return g.over({ won: true, title: "All your checkers are home" }); if (!range(25).some((f) => legal(f).length)) g.msg("End your turn, or undo."); return; } } sel = i >= 0 && i !== sel && legal(i).length ? i : -1; draw(); }
    async function ai() {
      if (g.ended) return; busy = true; dice = []; sel = -1; past = []; draw(); await g.wait(350); if (g.dead) return; const a = rnd(6) + 1, b = rnd(6) + 1; dice = a === b ? [a, a, a, a] : [a, b]; g.sfx("hit"); tray.replaceChildren(...dice.map(die)); g.msg(`Computer rolled ${a} and ${b}`); await g.wait(800);
      const v = (q: Bg) => { let x = q.off[0] * 22 - q.bar[0] * 30 + q.bar[1] * 26; q.p.forEach((n, i) => { if (n > 0) { x -= n * i * 0.9; if (n > 1) x += i < 7 ? 9 : 5; else if (q.p.slice(0, i).some((m) => m < 0) || q.bar[1]) x -= i < 6 ? 5 : 11; } else x -= n * (23 - i) * 0.9; }); return x; };
      const all = bgAll(bgFlip(s), dice); let best = all[0]; for (const p of all) if (v(p.s) > v(best.s)) best = p;
      for (const [f, d] of best.m) { if (g.dead) return; s = bgFlip(bgMove(bgFlip(s), f, d)); g.sfx("move"); draw(); tray.replaceChildren(...dice.map(die)); await g.wait(420); }
      if (s.off[1] === 15) return g.over({ won: false, title: "The computer is home first", detail: `You had ${s.off[0]} off.` }); busy = false; dice = []; draw(); g.msg(best.m.length ? "Your roll." : "The computer cannot move. Your roll.");
    }
    g.onKey((k) => { if (k === "r") roll.click(); }); draw(); g.msg("You are the light side, moving toward the lower right. Roll to start.");
  },
};
const die = (v: number) => h(`span.die.d${v}`, { role: "img", "aria-label": `Die showing ${v}` }, ...range(v).map(() => h("i")));

const LUDO = [[6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8], [0, 7], [0, 6], [1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [14, 6], [14, 7], [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [9, 8], [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14], [7, 14], [6, 14]];
const ludo: GameDef = {
  modes: ["1 player", "2 players", "4 players"],
  run(g) {
    const humans = +g.mode[0], col = [P.tomato, P.leaf, P.gold, P.sea], names = ["Red", "Green", "Yellow", "Blue"], who = humans === 2 ? [0, 2] : [0, 1, 2, 3], human = (p: number) => (humans === 4 ? true : humans === 2 ? true : p === 0);
    const pos = range(4).map(() => [-1, -1, -1, -1]), S = 510, u = S / 15, d = canvas(g, S, S, "Ludo board"), base = [[1.5, 10.5], [1.5, 1.5], [10.5, 1.5], [10.5, 10.5]], lane = [[0, -1], [1, 0], [0, 1], [-1, 0]], start = [[7, 13], [1, 7], [7, 1], [13, 7]], safe = [0, 8, 13, 21, 26, 34, 39, 47];
    let turn = 0, roll = 0, phase: "roll" | "pick" | "wait" = "roll", six = 0;
    const xy = (p: number, k: number): [number, number] => { const v = pos[p][k]; if (v < 0) return [base[p][0] + (k % 2) * 2 + 0.5, base[p][1] + (k >> 1) * 2 + 0.5]; if (v < 51) { const c = LUDO[(v + p * 13) % 52]; return [c[0] + 0.5, c[1] + 0.5]; } const n = v - 51; return n >= 5 ? [7.5 - lane[p][0] * 0.9 + ((k % 2) - 0.5) * 0.5, 7.5 - lane[p][1] * 0.9 + ((k >> 1) - 0.5) * 0.5] : [start[p][0] + lane[p][0] * n + 0.5, start[p][1] + lane[p][1] * n + 0.5]; };
    const can = (p: number) => range(4).filter((k) => (pos[p][k] < 0 ? roll === 6 : pos[p][k] + roll <= 56));
    function draw() {
      d.clear(P.paper); [[0, 9], [0, 0], [9, 0], [9, 9]].forEach(([x, y], p) => { d.rect(x * u, y * u, 6 * u, 6 * u, col[p]); d.rect((x + 0.9) * u, (y + 0.9) * u, 4.2 * u, 4.2 * u, P.paper, 12); range(4).forEach((k) => d.circle((base[p][0] + (k % 2) * 2 + 0.5) * u, (base[p][1] + (k >> 1) * 2 + 0.5) * u, u * 0.62, "#e6ddc8")); if (turn === p && !g.ended) d.box((x + 0.25) * u, (y + 0.25) * u, 5.5 * u, 5.5 * u, P.ink, 4, 8); });
      LUDO.forEach(([x, y], i) => { const p = i % 13 === 0 ? i / 13 : -1; d.rect(x * u, y * u, u, u, p >= 0 ? col[p] : P.paper); d.box(x * u, y * u, u, u, "#b9ae95", 1); if (p < 0 && safe.includes(i)) d.ring((x + 0.5) * u, (y + 0.5) * u, u * 0.26, "#9b8f73", 3); });
      range(4).forEach((p) => range(5).forEach((n) => { const x = start[p][0] + lane[p][0] * n, y = start[p][1] + lane[p][1] * n; d.rect(x * u, y * u, u, u, col[p]); d.box(x * u, y * u, u, u, "#b9ae95", 1); }));
      const c = 7.5 * u, a = 6 * u, e = 9 * u; d.poly([a, e, e, e, c, c], col[0]); d.poly([a, a, a, e, c, c], col[1]); d.poly([a, a, e, a, c, c], col[2]); d.poly([e, a, e, e, c, c], col[3]);
      const ok = phase === "pick" ? can(turn) : [], cell = new Map<string, number>();
      who.forEach((p) => range(4).forEach((k) => { const [x, y] = xy(p, k), key = `${x},${y}`, n = cell.get(key) ?? 0; cell.set(key, n + 1); const X = x * u + n * 5, Y = y * u - n * 5, hot = p === turn && ok.includes(k); d.circle(X, Y + 2, u * 0.4, "rgba(0,0,0,.3)"); d.circle(X, Y, u * 0.38, P.white); d.circle(X, Y, u * 0.29, col[p]); if (hot) d.ring(X, Y, u * 0.46, P.ink, 3); d.text(k + 1, X, Y + 1, u * 0.34, p === 2 ? P.ink : P.white); }));
    }
    const face = h("div.gx-dice"), b = btn("Roll the die", () => void throwIt(), "main"); g.el.append(face, row(b));
    const say = () => { b.toggleAttribute("disabled", phase !== "roll" || !human(turn)); g.msg(`${names[turn]}: ${phase === "pick" && human(turn) ? "pick a ringed token" : human(turn) ? "roll" : "computer's turn"}`); draw(); };
    async function throwIt() { if (phase !== "roll" || g.ended) return; phase = "wait"; b.setAttribute("disabled", ""); for (let i = 0; i < 6; i++) { roll = rnd(6) + 1; face.replaceChildren(die(roll)); await g.wait(55); if (g.dead) return; } g.sfx("hit"); six = roll === 6 ? six + 1 : 0; const c = can(turn); if (six === 3 || !c.length) { g.msg(six === 3 ? "Three sixes: turn lost" : `${names[turn]} rolled ${roll}. Nothing can move.`); await g.wait(750); return next(true); } if (human(turn) && c.length > 1 && new Set(c.map((k) => pos[turn][k])).size > 1) { phase = "pick"; return say(); } await g.wait(human(turn) ? 150 : 350); await go(human(turn) ? c[0] : think(c)); }
    const hits = (p: number, k: number, to: number) => (to < 0 || to > 50 || safe.includes((to + p * 13) % 52) ? [] : who.flatMap((q) => (q === p ? [] : range(4).filter((j) => pos[q][j] >= 0 && pos[q][j] < 51 && (pos[q][j] + q * 13) % 52 === (to + p * 13) % 52).map((j) => [q, j]))));
    const think = (c: number[]) => { const v = (k: number) => { const f = pos[turn][k], to = f < 0 ? 0 : f + roll; return hits(turn, k, to).length * 60 + (to === 56 ? 50 : 0) + (f < 0 ? 40 : 0) + (to > 50 && f < 51 ? 25 : 0) + (to < 51 && safe.includes((to + turn * 13) % 52) ? 18 : 0) + to * 0.2; }; return [...c].sort((x, y) => v(y) - v(x))[0]; };
    async function go(k: number) { phase = "wait"; const p = turn, to = pos[p][k] < 0 ? 0 : pos[p][k] + roll; while (pos[p][k] < to) { pos[p][k]++; g.sfx("tap"); draw(); await g.wait(90); if (g.dead) return; } const hit = hits(p, k, to); hit.forEach(([q, j]) => (pos[q][j] = -1)); if (hit.length) { g.sfx("hit"); g.msg(`${names[p]} sends ${names[hit[0][0]]} home`); draw(); await g.wait(500); } if (pos[p].every((v) => v === 56)) { draw(); return g.over({ won: human(p), title: `${names[p]} is home` }); } next(roll !== 6 && !hit.length && to !== 56); }
    function next(pass: boolean) { if (g.ended) return; if (pass) { turn = who[(who.indexOf(turn) + 1) % who.length]; six = 0; } phase = "roll"; say(); if (!human(turn)) g.after(450, () => void throwIt()); }
    pointer(g, d, { down: (q) => { if (phase !== "pick" || !human(turn)) return; const k = can(turn).map((i) => ({ i, r: Math.hypot(xy(turn, i)[0] * u - q.x, xy(turn, i)[1] * u - q.y) })).sort((a, c) => a.r - c.r)[0]; if (k && k.r < u) void go(k.i); } });
    g.onKey((k) => { if (k === "space" && human(turn)) void throwIt(); if (phase === "pick" && human(turn) && can(turn).includes(+k - 1)) void go(+k - 1); });
    face.append(die(6)); say();
  },
};

const snakes: GameDef = {
  modes: ["vs computer", "2 players", "3 players", "4 players"],
  run(g) {
    const n = g.mode === "vs computer" ? 2 : +g.mode[0], S = 500, u = S / 10, d = canvas(g, S, S, "Snakes and ladders board"), J: Record<number, number> = { 4: 25, 9: 31, 20: 42, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91, 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 }, at = Array(n).fill(0), draws = Array(n).fill(0) as number[], col = [P.tomato, P.sea, P.gold, P.plum]; let turn = 0, busy = false, turns = 0;
    const XY = (v: number): [number, number] => { if (v < 1) return [-0.2, 9.5]; const r = ((v - 1) / 10) | 0, c = (v - 1) % 10; return [(r % 2 ? 9 - c : c) + 0.5, 9.5 - r]; };
    function draw() {
      range(100).forEach((i) => { const [x, y] = XY(i + 1); d.rect((x - 0.5) * u, (y - 0.5) * u, u, u, (Math.floor(x) + Math.floor(y)) % 2 ? "#f6e3b5" : "#cfe6cf"); d.text(i + 1, (x - 0.32) * u, (y - 0.34) * u, 11, "#5f5a45"); });
      for (const [a, b] of Object.entries(J)) { const [x1, y1] = XY(+a).map((v) => v * u), [x2, y2] = XY(b).map((v) => v * u), L = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / L, ny = (x2 - x1) / L; if (b > +a) { for (const s of [-7, 7]) d.line(x1 + nx * s, y1 + ny * s, x2 + nx * s, y2 + ny * s, "#8b5e34", 5); for (let k = 14; k < L - 6; k += 17) { const p = x1 + ((x2 - x1) * k) / L, q = y1 + ((y2 - y1) * k) / L; d.line(p + nx * 7, q + ny * 7, p - nx * 7, q - ny * 7, "#b98550", 4); } } else { const c = +a % 2 ? "#b3506a" : "#3f8f5e", x = d.c; for (const [w, cc] of [[12, "#24332e"], [9, c]] as const) { x.strokeStyle = cc; x.lineWidth = w; x.lineCap = "round"; x.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40, o = Math.sin(t * Math.PI * 4) * 13 * (1 - Math.abs(t - 0.5)); x.lineTo(x1 + (x2 - x1) * t + nx * o, y1 + (y2 - y1) * t + ny * o); } x.stroke(); } d.circle(x1, y1, 10, "#24332e"); d.circle(x1, y1, 8.5, c); d.circle(x1 - 3, y1 - 2, 2.4, P.white); d.circle(x1 + 3, y1 - 2, 2.4, P.white); d.circle(x1 - 3, y1 - 2, 1.1, P.ink); d.circle(x1 + 3, y1 - 2, 1.1, P.ink); } }
      at.forEach((_, i) => { const [x, y] = XY(draws[i]), X = clamp(x * u, 23, S - 23) + (i % 2 ? 9 : -9), Y = y * u + (i > 1 ? 9 : -5); d.circle(X, Y + 2, 13, "rgba(0,0,0,.3)"); d.circle(X, Y, 13, P.white); d.circle(X, Y, 10, col[i]); d.text(i + 1, X, Y + 1, 12, i === 2 ? P.ink : P.white); });
    }
    const face = h("div.gx-dice", {}, die(1)), b = btn("Roll the die", () => void go(), "main"), nm = (i: number) => (g.mode === "vs computer" ? ["You", "Computer"][i] : `Player ${i + 1}`);
    async function go() {
      if (busy || g.ended) return; busy = true; b.setAttribute("disabled", ""); let r = 1; for (let k = 0; k < 7; k++) { r = rnd(6) + 1; face.replaceChildren(die(r)); await g.wait(50); if (g.dead) return; } g.sfx("hit"); turns++;
      const p = turn; if (at[p] + r <= 100) { for (let k = 0; k < r; k++) { draws[p] = ++at[p]; g.sfx("tap"); draw(); await g.wait(130); if (g.dead) return; } const j = J[at[p]]; if (j) { g.sfx(j > at[p] ? "good" : "bad"); g.msg(j > at[p] ? `${nm(p)}: up the ladder to ${j}` : `${nm(p)}: down the snake to ${j}`); await g.wait(300); at[p] = draws[p] = j; draw(); await g.wait(400); if (g.dead) return; } } else g.msg(`${nm(p)} needs exactly ${100 - at[p]}`);
      if (at[p] === 100) return g.over({ won: g.mode !== "vs computer" || !p, title: `${nm(p)} reached 100`, detail: `${Math.ceil(turns / n)} rounds` });
      if (r !== 6) turn = (turn + 1) % n; busy = false; b.removeAttribute("disabled"); if (g.mode === "vs computer" && turn) { b.setAttribute("disabled", ""); g.after(500, () => void go()); } else g.msg(`${nm(turn)} to roll${r === 6 ? " again" : ""}`);
    }
    g.el.append(face, row(b)); g.onKey((k) => { if (k === "space" && !(g.mode === "vs computer" && turn)) void go(); }); draw(); g.msg(`${nm(0)} to roll. A six rolls again.`);
  },
};

const dots: GameDef = {
  modes: ["Small", "Large", "2 players"],
  run(g) {
    const n = g.mode === "Large" ? 6 : 4, two = g.mode === "2 players", S = 460, m = 40, u = (S - 2 * m) / n, d = canvas(g, S, S, "Dots and boxes"), on = new Map<string, number>(), own = Array(n * n).fill(-1), all: string[] = []; let t = 0, busy = false, hov = "";
    for (const y of range(n + 1)) for (const x of range(n + 1)) { if (x < n) all.push(`h,${x},${y}`); if (y < n) all.push(`v,${x},${y}`); }
    const sides = (i: number) => { const x = i % n, y = (i / n) | 0; return [`h,${x},${y}`, `h,${x},${y + 1}`, `v,${x},${y}`, `v,${x + 1},${y}`]; }, touch = new Map(all.map((e) => [e, range(n * n).filter((i) => sides(i).includes(e))])), cnt = (i: number, ex = "") => sides(i).filter((e) => on.has(e) || e === ex).length, col = [P.tomato, P.sea];
    function draw() { d.clear(P.paper); own.forEach((o, i) => { if (o >= 0) { const X = m + (i % n) * u, Y = m + ((i / n) | 0) * u; d.rect(X + 4, Y + 4, u - 8, u - 8, o ? "#c4dff0" : "#f6cabd", 6); d.text(o ? "B" : "A", X + u / 2, Y + u / 2 + 2, u * 0.34, o ? "#1a5c86" : "#a63a22"); } }); const seg = (e: string, c: string, w: number) => { const [k, x, y] = e.split(","), X = m + +x * u, Y = m + +y * u; d.line(X, Y, k === "h" ? X + u : X, k === "v" ? Y + u : Y, c, w); }; all.forEach((e) => { if (!on.has(e)) seg(e, e === hov ? "#c9bd9f" : "#ece2ca", e === hov ? 8 : 3); }); on.forEach((o, e) => seg(e, col[o], 7)); for (const y of range(n + 1)) for (const x of range(n + 1)) d.circle(m + x * u, m + y * u, 7, P.ink); const s = [0, 1].map((k) => own.filter((o) => o === k).length); d.text(`A ${s[0]}`, m, 18, 17, "#a63a22", "left"); d.text(`B ${s[1]}`, S - m, 18, 17, "#1a5c86", "right"); }
    function go(e: string) { if (on.has(e) || g.ended) return; on.set(e, t); hov = ""; let got = 0; touch.get(e)!.forEach((i) => { if (cnt(i) === 4) { own[i] = t; got++; } }); g.sfx(got ? "good" : "tap"); if (!got) t = 1 - t; draw(); if (on.size === all.length) { const a = own.filter((o) => !o).length, b = n * n - a; return g.over({ won: a === b ? undefined : two || a > b, title: a === b ? "A draw" : `${a > b ? "A" : "B"} wins`, detail: `${a} to ${b}` }); } g.msg(`${t ? "B" : "A"} to draw${got ? " again" : ""}`); busy = !two && t === 1; if (busy) g.after(420, () => { busy = false; const free = shuffle(all.filter((x) => !on.has(x))); const chain = (x: string) => { const add = [x], seen = new Set([x]); let k = 0; for (;;) { const i = range(n * n).find((q) => own[q] < 0 && sides(q).filter((s) => on.has(s) || seen.has(s)).length === 3); if (i === undefined) return k; const s = sides(i).find((z) => !on.has(z) && !seen.has(z))!; seen.add(s); add.push(s); k++; } }; go(free.find((x) => touch.get(x)!.some((i) => cnt(i) === 3)) ?? free.find((x) => touch.get(x)!.every((i) => cnt(i) < 2)) ?? free.sort((a, b) => chain(a) - chain(b))[0]); }); }
    const at = (p: { x: number; y: number }) => { let b = "", bd = u * 0.42; for (const e of all) { const [k, x, y] = e.split(","), q = Math.hypot(p.x - (m + (+x + (k === "h" ? 0.5 : 0)) * u), p.y - (m + (+y + (k === "v" ? 0.5 : 0)) * u)); if (q < bd && !on.has(e)) { bd = q; b = e; } } return b; };
    pointer(g, d, { down: (p) => { if (!busy) { const e = at(p); if (e) go(e); } }, move: (p) => { const e = at(p); if (e !== hov) { hov = e; draw(); } } }); d.el.tabIndex = 0;
    g.onKey((k) => { const free = all.filter((e) => !on.has(e)), q = dirOf(k); if (q) { const i = Math.max(0, free.indexOf(hov)); hov = free[(i + (q === "right" || q === "down" ? 1 : free.length - 1)) % free.length]; draw(); } if (k === "space" && hov && !busy) go(hov); });
    draw(); g.msg(two ? "A starts. Close a box to claim it and draw again." : "You are A. Close a box to claim it and draw again.");
  },
};

const sea: GameDef = {
  best: "low", unit: "shots",
  run(g) {
    const n = 10, sizes = [5, 4, 3, 3, 2]; let going = false, busy = false; const place = () => { for (;;) { const f: number[][] = []; for (const s of sizes) for (let k = 0; k < 200; k++) { const v = rnd(2), x = rnd(v ? n : n - s + 1), y = rnd(v ? n - s + 1 : n), c = range(s).map((i) => (y + (v ? i : 0)) * n + x + (v ? 0 : i)); if (!c.some((i) => f.flat().includes(i) || near8(i, n, n).some((j) => f.flat().includes(j)))) { f.push(c); break; } } if (f.length === 5) return f; } };
    let mine = place(); const foe = place(), sm = new Set<number>(), sf = new Set<number>();
    const A = grid(g, n, n, { cls: "gx-sea", max: 380, gap: 1, label: "Enemy waters", click: (i) => fire(i) }), B = grid(g, n, n, { cls: "gx-sea own", max: 380, gap: 1, label: "Your fleet" }); B.cells.forEach((c) => (c.tabIndex = -1));
    const paint = (cs: HTMLElement[], fleet: number[][], shots: Set<number>, show: boolean) => cs.forEach((c, i) => { const s = fleet.find((x) => x.includes(i)), hit = shots.has(i), sunk = !!s && s.every((j) => shots.has(j)); c.className = `gx-cell${s && (show || sunk || g.ended) ? " ship" : ""}${hit ? (s ? " hit" : " miss") : ""}${sunk ? " sunk" : ""}`; c.setAttribute("aria-label", `${"ABCDEFGHIJ"[i % n]}${((i / n) | 0) + 1}${hit ? (sunk ? ", sunk" : s ? ", hit" : ", miss") : ""}`); });
    const draw = () => { paint(A.cells, foe, sf, false); paint(B.cells, mine, sm, true); }, left = (f: number[][], s: Set<number>) => f.filter((x) => !x.every((i) => s.has(i))).length;
    const again = btn("Rearrange my fleet", () => { if (!going) { mine = place(); draw(); } });
    function fire(i: number) { if (busy || sf.has(i)) return; going = true; again.hidden = true; sf.add(i); g.add(1); const s = foe.find((x) => x.includes(i)), sunk = s?.every((j) => sf.has(j)); g.sfx(s ? "hit" : "tap"); draw(); if (!left(foe, sf)) return g.over({ won: true, title: "Enemy fleet sunk", detail: `${g.points} shots` }); g.msg(sunk ? `You sank a ship of ${s!.length}. ${left(foe, sf)} to go.` : s ? "Hit." : "Miss."); busy = true; g.after(520, () => { busy = false; const open = range(100).filter((j) => !sm.has(j)), hurt = mine.filter((x) => x.some((j) => sm.has(j)) && !x.every((j) => sm.has(j))).flatMap((x) => x.filter((j) => sm.has(j))), dead = new Set(mine.filter((x) => x.every((j) => sm.has(j))).flatMap((x) => x.flatMap((j) => near8(j, n, n)))); let t = open.filter((j) => near(j, n).some((k) => hurt.includes(k))); if (hurt.length > 1) { const v = hurt[0] % n === hurt[1] % n; const l = t.filter((j) => (v ? j % n === hurt[0] % n : ((j / n) | 0) === ((hurt[0] / n) | 0))); if (l.length) t = l; } if (!t.length) t = open.filter((j) => !dead.has(j) && ((j % n) + ((j / n) | 0)) % 2 === 0); sm.add(pick(t.length ? t : open)); draw(); if (!left(mine, sm)) { g.over({ won: false, title: "Your fleet is gone", detail: `Enemy ships left: ${left(foe, sf)}` }); draw(); } }); }
    g.el.append(h("div.gx-seas", {}, h("section", {}, h("h3", {}, "Enemy waters"), A.el), h("section", {}, h("h3", {}, "Your fleet"), B.el)), row(again)); g.score(0); draw(); g.msg("Fire at the enemy grid. Ships are 5, 4, 3, 3 and 2 long and never touch.");
  },
};

const fiveDice: GameDef = {
  best: "high",
  run(g) {
    let d = [1, 2, 3, 4, 5], keep = Array(5).fill(false), left = 3, busy = false; const got: (number | null)[] = Array(13).fill(null);
    const tray = h("div.gx-dice.big"), b = btn("Roll", () => void roll(), "main"), cells = DICE_ROWS.map((r, i) => h("button", { onclick: () => put(i) }, h("span", {}, r), h("b"))), up = h("p.gx-lbl"); g.el.append(tray, row(b), h("div.gx-sheet", {}, ...cells), up);
    const total = () => { const s = (a: number, z: number) => got.slice(a, z).reduce<number>((x, v) => x + (v ?? 0), 0), u = s(0, 6); return { u, t: u + (u >= 63 ? 35 : 0) + s(6, 13) }; };
    function draw() { refill(tray, d.map((v, i) => h("button", { class: keep[i] ? "keep" : "", "aria-pressed": String(keep[i]), "aria-label": `Die ${i + 1} shows ${v}${keep[i] ? ", kept" : ""}`, onclick: () => { if (!busy && left < 3 && left) { keep[i] = !keep[i]; g.sfx("tap"); draw(); } } }, die(v)))); cells.forEach((c, i) => { c.className = got[i] !== null ? "done" : left < 3 ? "open" : ""; c.lastChild!.textContent = got[i] !== null ? String(got[i]) : left < 3 ? String(diceScore(d, i)) : ""; }); b.textContent = left === 3 ? "Roll" : left ? `Roll again (${left} left)` : "Pick a row"; b.toggleAttribute("disabled", !left); const { u, t } = total(); up.textContent = `Upper rows ${u} of 63 for a 35 point bonus`; g.score(t); }
    async function roll() { if (!left || busy || g.ended) return; left--; busy = true; b.setAttribute("disabled", ""); for (let k = 0; k < 6; k++) { d = d.map((v, i) => (keep[i] ? v : rnd(6) + 1)); tray.querySelectorAll("button").forEach((e, i) => e.replaceChildren(die(d[i]))); await g.wait(50); if (g.dead) return; } busy = false; g.sfx("hit"); draw(); g.msg(left ? "Tap dice to keep them, then roll again or score a row." : "Pick a row to score."); }
    function put(i: number) { if (got[i] !== null || busy || left === 3 || g.ended) return; got[i] = diceScore(d, i); g.sfx(got[i] ? "good" : "tap"); left = 3; keep = Array(5).fill(false); draw(); if (got.every((x) => x !== null)) g.over({ won: true, title: `${g.points} points`, detail: total().u >= 63 ? "Including the upper bonus." : "No upper bonus this time." }); else g.msg("Roll all five dice."); }
    g.onKey((k) => { if (k === "space") void roll(); if (+k >= 1 && +k <= 5) (tray.children[+k - 1] as HTMLElement).click(); });
    draw(); g.msg("Three rolls per turn, thirteen rows to fill.");
  },
};

const dominoes: GameDef = {
  best: "high", unit: "points",
  run(g) {
    type D = [number, number]; const set = shuffle(range(7).flatMap((a) => range(a + 1).map((b): D => [a, b]))), hand = set.splice(0, 7), ai = set.splice(0, 7), chain: D[] = []; let busy = false, pend: D | null = null, pass = 0;
    const ends = () => (chain.length ? [chain[0][0], chain[chain.length - 1][1]] : [-1, -1]), can = (t: D) => !chain.length || t.some((v) => ends().includes(v)), sum = (x: D[]) => x.reduce((a, t) => a + t[0] + t[1], 0);
    const tile = (t: D, cls: string, on?: () => void) => h(on ? "button.dom" : "span.dom", { class: `${cls}${t[0] === t[1] ? " dbl" : ""}`, onclick: on, "aria-label": `${t[0]} ${t[1]}` }, half(t[0]), half(t[1])), half = (v: number) => h(`span.hf.d${v}`, {}, ...range(v).map(() => h("i")));
    const top = h("p.gx-lbl"), mid = h("div.chain"), me = h("div.dhand"), ask = h("div.gx-row"); g.el.append(h("div.gx-felt.gx-dom", {}, top, mid, me), ask);
    function draw() { top.textContent = `Computer holds ${ai.length}. Boneyard ${set.length}.`; mid.replaceChildren(...(chain.length ? chain.map((t) => tile(t, "")) : [h("p.gx-lbl", {}, "Play any tile to begin")])); refill(me, hand.map((t) => tile(t, busy || !can(t) ? "dim" : "", () => play(t)))); ask.replaceChildren(...(pend ? [btn(`Left end (${ends()[0]})`, () => put(pend!, true)), btn(`Right end (${ends()[1]})`, () => put(pend!, false))] : !busy && !hand.some(can) ? [btn(set.length ? "Draw a tile" : "Pass", draw1, "main")] : [])); }
    const add = (t: D, l: boolean) => { const [a, b] = ends(); if (!chain.length) chain.push(t); else if (l) chain.unshift(t[1] === a ? t : [t[1], t[0]]); else chain.push(t[0] === b ? t : [t[1], t[0]]); g.sfx("move"); pass = 0; };
    function play(t: D) { if (busy || g.ended || !can(t)) return; const [a, b] = ends(); if (chain.length && a !== b && t.includes(a) && t.includes(b)) { pend = t; return draw(); } put(t, chain.length > 0 && t.includes(a)); }
    function put(t: D, l: boolean) { pend = null; hand.splice(hand.indexOf(t), 1); add(t, l); if (!hand.length) { draw(); return fin(); } foe(); }
    function draw1() { if (set.length) { hand.push(set.pop()!); g.sfx("tap"); draw(); } else { pass++; if (pass > 1) return fin(); foe(); } }
    function foe() { busy = true; draw(); g.msg("Computer is playing"); const step = () => { const t = ai.filter(can).sort((x, y) => y[0] + y[1] - x[0] - x[1])[0]; if (t) { ai.splice(ai.indexOf(t), 1); add(t, chain.length > 0 && t.includes(ends()[0])); busy = false; draw(); if (!ai.length) return fin(); g.msg("Your turn. Match either end."); } else if (set.length) { ai.push(set.pop()!); draw(); g.after(300, step); } else { pass++; busy = false; if (pass > 1) return fin(); draw(); g.msg("The computer passes."); } }; g.after(650, step); }
    function fin() { const a = sum(hand), b = sum(ai), won = !hand.length || (!!ai.length && a < b); g.score(won ? Math.max(0, b - a) : 0); g.over({ won: a === b ? undefined : won, title: a === b ? "Blocked and level" : won ? "You win the round" : "The computer wins the round", detail: `Pips left: you ${a}, computer ${b}` }); }
    g.score(0); draw(); g.msg("Your turn. Match either end of the line.");
  },
};

export const games: Record<string, GameDef> = { chess, checkers, reversi, "four-in-a-row": four, "tic-tac-toe": ttt, gomoku, mancala, backgammon, ludo, "snakes-and-ladders": snakes, "dots-and-boxes": dots, "sea-battle": sea, "five-dice": fiveDice, dominoes };
