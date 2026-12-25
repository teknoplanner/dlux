import { GameDef, HUES, P, btn, canvas, grid, h, pick, pointer, range, refill, rnd, row, shuffle, tone, between } from "./shared.ts";
import { make24 } from "../logic.ts";
import { CAPITALS } from "./wordlists.ts";

const PIC = [ // 24x24 silhouettes, two tones
  '<circle cx="12" cy="12" r="8" fill="A"/><path d="M4 12a8 8 0 0 0 16 0z" fill="B"/>', '<path d="M12 3l9 17H3z" fill="A"/><path d="M12 11l5 9H7z" fill="B"/>', '<path d="M3 13h18l-3 6H6z" fill="A"/><path d="M12 2v10H5z" fill="B"/>', '<path d="M5 4h14v7a7 7 0 0 1-14 0z" fill="A"/><path d="M10 17h4v4h-4z" fill="B"/>', '<rect x="4" y="9" width="16" height="11" fill="A"/><path d="M2 10l10-8 10 8z" fill="B"/>', '<path d="M12 21C2 14 3 5 8 5c3 0 4 3 4 3s1-3 4-3c5 0 6 9-4 16z" fill="A"/>', '<circle cx="9" cy="16" r="5" fill="A"/><circle cx="17" cy="14" r="4" fill="B"/><path d="M9 11c1-5 5-7 8-8M17 10c0-3 0-5 0-7" stroke="A" stroke-width="1.6" fill="none"/>', '<path d="M3 12c4-7 11-7 15-1l4-4v10l-4-4c-4 6-11 6-15-1z" fill="A"/><circle cx="8" cy="11" r="1.4" fill="B"/>',
  '<path d="M12 2a7 7 0 0 1 7 7c0 3-2 4-3 6H8c-1-2-3-3-3-6a7 7 0 0 1 7-7z" fill="A"/><path d="M9 17h6v4H9z" fill="B"/>', '<path d="M6 21V8a6 6 0 0 1 12 0v13l-3-2-3 2-3-2z" fill="A"/><circle cx="10" cy="9" r="1.5" fill="B"/><circle cx="14" cy="9" r="1.5" fill="B"/>', '<path d="M4 20V8l8-5 8 5v12h-5v-6H9v6z" fill="A"/><path d="M9 14h6v6H9z" fill="B"/>', '<path d="M2 15h20v3H2z" fill="B"/><path d="M5 15l2-6h10l2 6z" fill="A"/><circle cx="7" cy="19" r="2.4" fill="A"/><circle cx="17" cy="19" r="2.4" fill="A"/>', '<path d="M12 3a5 5 0 0 1 5 5c5 1 5 9 0 9H7c-5 0-5-8 0-9a5 5 0 0 1 5-5z" fill="A"/><path d="M8 19l-1 3M12 19l-1 3M16 19l-1 3" stroke="B" stroke-width="2"/>', '<path d="M4 10h13v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="A"/><path d="M17 11h2a2 2 0 0 1 0 5h-2" fill="none" stroke="A" stroke-width="2"/><path d="M8 3v4M12 3v4" stroke="B" stroke-width="2"/>', '<path d="M5 21l3-9 8 0 3 9z" fill="A"/><circle cx="12" cy="8" r="5" fill="B"/>',
];
const pic = (i: number) => `<svg viewBox="0 0 24 24" aria-hidden="true">${PIC[i % PIC.length].replaceAll('"A"', `"${HUES[i % 5]}"`).replaceAll('"B"', `"${HUES[(i + 5) % 12]}"`)}</svg>`;
const PICN = ["ball", "tent", "boat", "cup", "house", "heart", "cherries", "fish", "bulb", "ghost", "cottage", "car", "cloud", "mug", "person"];
const memory: GameDef = {
  modes: ["12 cards", "20 cards", "30 cards"], best: "low", unit: "turns",
  run(g) {
    const n = parseInt(g.mode), [c, r] = { 12: [4, 3], 20: [5, 4], 30: [6, 5] }[n]!, k = shuffle(shuffle(range(PIC.length)).slice(0, n / 2).flatMap((x) => [x, x])), up = new Set<number>(), done = new Set<number>(); let busy = false;
    const b = grid(g, c, r, { cls: "gx-mem", max: 560, gap: 10, label: "Memory cards", click: async (i) => { if (busy || up.has(i) || done.has(i)) return; up.add(i); g.sfx("tap"); draw(); if (up.size < 2) return; g.add(1); const [x, y] = [...up]; if (k[x] === k[y]) { done.add(x); done.add(y); up.clear(); g.sfx("good"); draw(); g.msg(`${(n - done.size) / 2} pairs left`); if (done.size === n) g.over({ won: true, title: "All pairs found", detail: `${g.points} turns` }); } else { busy = true; await g.wait(850); if (g.dead) return; up.clear(); busy = false; draw(); } } });
    b.cells.forEach((e, i) => (e.innerHTML = `<span class="in"><span class="bk"></span><span class="fr">${pic(k[i])}</span></span>`)); const draw = () => b.cells.forEach((e, i) => { const on = up.has(i) || done.has(i); e.classList.toggle("up", on); e.classList.toggle("done", done.has(i)); e.setAttribute("aria-label", `Card ${i + 1}, ${on ? PICN[k[i]] : "face down"}`); }); g.el.append(b.el); g.score(0); draw(); g.msg("Turn two cards at a time and find the pairs.");
  },
};

const simon: GameDef = {
  best: "high", unit: "rounds",
  run(g) {
    const F = [329, 262, 220, 165], nm = ["Green", "Red", "Yellow", "Blue"], seq: number[] = []; let at = 0, live = false; const ps = range(4).map((i) => h("button", { class: `s${i}`, "aria-label": `${nm[i]}, key ${i + 1}`, onclick: () => press(i) })), mid = h("div.mid", {}, "Go"), go = btn("Start", () => { go.hidden = true; void round(); }, "main"); g.el.append(h("div.gx-simon", {}, ...ps, mid), row(go));
    const flash = (i: number, ms: number) => { ps[i].classList.add("lit"); tone(F[i], 0, ms / 1000, "sine", 0.16); g.after(ms * 0.8, () => ps[i].classList.remove("lit")); };
    async function round() { live = false; seq.push(rnd(4)); mid.textContent = String(seq.length); g.msg("Watch"); await g.wait(600); const ms = Math.max(210, 480 - seq.length * 18); for (const i of seq) { if (g.dead) return; flash(i, ms); await g.wait(ms + 60); } at = 0; live = true; g.msg("Your turn"); }
    function press(i: number) { if (!live || g.ended) return; if (seq[at] !== i) { flash(seq[at], 700); return g.over({ won: false, title: `The next one was ${nm[seq[at]].toLowerCase()}`, detail: `Rounds: ${g.points}` }); } flash(i, 240); if (++at === seq.length) { live = false; g.add(1); g.after(500, () => void round()); } }
    g.onKey((k) => { if ("1234".includes(k)) press(+k - 1); }); g.score(0); g.msg("Repeat the sequence. It grows by one each round.");
  },
};

const numbers: GameDef = {
  best: "high", unit: "digits",
  run(g) {
    let n = 3, num = "", cur = "", show = false; const big = h("div.gx-digits", { "aria-live": "assertive" }), bar = h("div.gx-bar", {}, h("i")), kp = h("div.gx-pin", {}, ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "OK"].map((k) => h("button", { "aria-label": k === "⌫" ? "Delete" : k, onclick: () => key(k === "⌫" ? "backspace" : k === "OK" ? "enter" : k) }, k))), go = btn("Show the first number", () => { go.hidden = true; void round(); }, "main"); g.el.append(big, bar, kp, row(go)); big.textContent = "···";
    async function round() { num = String(1 + rnd(9)) + range(n - 1).map(() => rnd(10)).join(""); cur = ""; show = true; big.textContent = num; const i = bar.firstChild as HTMLElement, ms = 900 + n * 420; i.style.transition = "none"; i.style.width = "100%"; void i.offsetWidth; i.style.transition = `width ${ms}ms linear`; i.style.width = "0"; g.msg(`Remember ${n} digits`); await g.wait(ms); if (g.dead) return; show = false; big.textContent = "_"; g.msg("Type the number, then OK."); }
    function key(k: string) { if (show || !num || g.ended) return; if (k === "enter") { if (!cur) return; if (cur === num) { g.score(n); n++; g.sfx("good"); num = ""; big.textContent = "Right"; g.after(700, () => void round()); } else { big.textContent = num; g.over({ won: false, title: `It was ${num}`, detail: `You typed ${cur}. Longest: ${g.points} digits.` }); } return; } cur = k === "backspace" ? cur.slice(0, -1) : cur.length < n + 2 ? cur + k : cur; big.textContent = cur || "_"; g.sfx("tap"); }
    g.onKey((k, e) => { if (/^\d$/.test(k) || k === "backspace" || k === "enter") { if (k === "enter" && !num) return; e?.preventDefault(); key(k); } }); g.score(0); g.msg("A number appears, then vanishes. Each round adds a digit.");
  },
};

const schulte: GameDef = {
  modes: ["4×4", "5×5", "6×6"], timed: true,
  run(g) { const n = +g.mode[0], v = shuffle(range(n * n).map((i) => i + 1)); let nx = 1; const b = grid(g, n, n, { cls: "gx-schulte", max: 460, gap: 4, label: "Number table", click: (i, c) => { if (v[i] !== nx) { g.sfx("bad"); c.classList.remove("nope"); void c.offsetWidth; c.classList.add("nope"); return; } c.classList.add("done"); g.sfx("tap"); nx++; g.msg(nx > n * n ? "Done" : `Find ${nx}`); if (nx > n * n) g.over({ won: true, title: `1 to ${n * n}` }); } }); b.cells.forEach((c, i) => { c.textContent = String(v[i]); c.setAttribute("aria-label", String(v[i])); }); g.el.append(b.el); g.msg("Tap the numbers in order. Find 1"); },
};

const stroop: GameDef = {
  modes: ["45 seconds"], best: "high",
  run(g) {
    const N = ["Red", "Yellow", "Green", "Blue", "Purple"], C = ["#cf3f25", "#d99a10", "#23825a", "#1f6b9c", "#80406f"]; let w = 0, c = 0, left = 45, run = 0, askInk = true; const q = h("p.gx-lbl"), word = h("div.gx-stroop"), t = h("p.gx-big", {}, "45 s"), bs = h("div.gx-row", {}); g.el.append(t, q, word, bs);
    const next = () => { w = rnd(5); do c = rnd(5); while (c === w && Math.random() < 0.8); askInk = g.points < 80 || Math.random() < 0.6; q.textContent = askInk ? "Which color is the INK?" : "Which color does the WORD say?"; word.textContent = N[w]; word.style.color = C[c]; refill(bs, shuffle(range(5)).map((i) => btn(N[i], () => ans(i)))); };
    const ans = (i: number) => { if (g.ended) return; if (i === (askInk ? c : w)) { run++; g.add(10 + Math.min(run, 10)); g.sfx("good"); g.msg(run > 2 ? `${run} in a row` : "Right"); } else { run = 0; left = Math.max(1, left - 3); g.sfx("bad"); g.msg("Wrong. Three seconds lost."); } next(); };
    g.onKey((k) => { const b = bs.children[+k - 1] as HTMLElement | undefined; if (+k >= 1 && b) b.click(); }); g.every(1000, () => { if (!g.running) return; left--; t.textContent = `${left} s`; if (left <= 0) g.over({ won: true, title: "Time is up", detail: `${g.points} points` }); }); g.score(0); next(); g.msg("The clock starts with your first answer.");
  },
};

const sprint: GameDef = {
  modes: ["Add and subtract", "Times tables", "Mixed"], best: "high",
  run(g) {
    let left = 60, ans = 0, cur = "", run = 0, lvl = 0, stale = false; const t = h("p.gx-big", {}, "60 s"), q = h("div.gx-digits"), a = h("div.gx-answer", { "aria-live": "polite" }), kp = h("div.gx-pin", {}, ...["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "Skip"].map((k) => h("button", { "aria-label": k === "⌫" ? "Delete" : k, onclick: () => key(k === "⌫" ? "backspace" : k === "Skip" ? "enter" : k) }, k))); g.el.append(t, q, a, kp);
    const next = () => { cur = ""; stale = false; a.textContent = "?"; const m = 10 + lvl * 4, op = g.mode === "Times tables" ? pick(["×", "×", "÷"]) : g.mode === "Mixed" ? pick(["+", "−", "×", "÷"]) : pick(["+", "−"]); let x = 2 + rnd(m), y = 2 + rnd(m); if (op === "×" || op === "÷") { x = 2 + rnd(Math.min(11, 5 + lvl)); y = 2 + rnd(Math.min(11, 5 + lvl)); } if (op === "−" && y > x) [x, y] = [y, x]; ans = op === "+" ? x + y : op === "−" ? x - y : op === "×" ? x * y : x; q.textContent = op === "÷" ? `${x * y} ÷ ${y}` : `${x} ${op} ${y}`; };
    function key(k: string) { if (g.ended) return; if (k === "enter") { run = 0; left = Math.max(1, left - 2); g.msg(`Skipped: ${ans}. Two seconds lost.`); return next(); } if (stale) { cur = ""; stale = false; } cur = k === "backspace" ? cur.slice(0, -1) : (cur + k).slice(0, 4); a.textContent = cur || "?"; if (+cur === ans && cur) { run++; lvl++; g.add(10 + Math.min(run, 10)); g.sfx("good"); g.msg(run > 2 ? `${run} in a row` : "Right"); next(); } else { g.sfx("tap"); if (cur.length >= String(ans).length) { run = 0; stale = true; a.classList.remove("nope"); void a.offsetWidth; a.classList.add("nope"); g.after(220, () => { if (stale) { cur = ""; stale = false; a.textContent = "?"; } }); } } }
    g.onKey((k, e) => { if (/^\d$/.test(k) || k === "backspace" || k === "enter") { e?.preventDefault(); key(k); } }); g.every(1000, () => { if (!g.running) return; left--; t.textContent = `${left} s`; if (left <= 0) g.over({ won: true, title: "Sixty seconds done", detail: `${lvl} right answers` }); }); g.score(0); next(); g.msg("Type the answer. It is accepted the moment it is right.");
  },
};

const g24: GameDef = {
  best: "high", unit: "solved",
  run(g) {
    type F = { v: number; s: string }; let deal: number[] = [], ns: (F | null)[] = [], a = -1, op = "", past: (F | null)[][] = [], left = 180, sol = "", busy = false; const t = h("p.gx-big"), el = h("div.gx-24"), ops = h("div.gx-row", {}, ...["+", "−", "×", "÷"].map((o) => btn(o, () => { if (a >= 0) { op = o; draw(); } }, "op")));
    const fmt = (v: number) => { if (Number.isInteger(+v.toFixed(6))) return String(+v.toFixed(6)); for (let q = 2; q < 60; q++) if (Math.abs(v * q - Math.round(v * q)) < 1e-6) return `${Math.round(v * q)}/${q}`; return v.toFixed(2); };
    const draw = () => { refill(el, ns.map((n, i) => h("button", { class: `${n ? "" : "gone"}${i === a ? " sel" : ""}`, "aria-label": n ? fmt(n.v) : "used", onclick: () => tap(i) }, n ? fmt(n.v) : ""))); [...ops.children].forEach((b) => b.classList.toggle("on", b.textContent === op)); }, clock = () => (t.textContent = `${(left / 60) | 0}:${String(left % 60).padStart(2, "0")}`);
    const next = () => { let s: string | null; do { deal = range(4).map(() => 1 + rnd(g.points > 3 ? 12 : 9)); s = make24(deal); } while (!s); sol = s; busy = false; reset(); }, reset = () => { if (busy || g.ended) return; ns = deal.map((v) => ({ v, s: String(v) })); a = -1; op = ""; past = []; draw(); };
    function tap(i: number) { if (busy || g.ended || !ns[i]) return; if (a < 0 || !op || a === i) { a = i; op = ""; g.sfx("tap"); return draw(); } const x = ns[a]!, y = ns[i]!; if (op === "÷" && !y.v) return g.msg("You cannot divide by zero."); past.push([...ns]); const v = op === "+" ? x.v + y.v : op === "−" ? x.v - y.v : op === "×" ? x.v * y.v : x.v / y.v; ns[i] = { v, s: "" }; ns[a] = null; a = i; op = ""; g.sfx("move"); draw(); if (ns.filter(Boolean).length === 1) { if (Math.abs(v - 24) < 1e-6) { busy = true; g.add(1); g.sfx("good"); g.msg("24. Next four."); g.after(500, next); } else { g.sfx("bad"); g.msg(`That makes ${fmt(v)}. Undo or start over.`); } } }
    g.el.append(t, el, ops, row(btn("Undo", () => { const p = !busy && !g.ended && past.pop(); if (p) { ns = p; a = -1; op = ""; draw(); } }), btn("Start over", reset), btn("Give up, show answer", () => { if (busy || g.ended) return; g.msg(`One answer: ${sol.replace(/^\(|\)$/g, "")} = 24`); left = Math.max(1, left - 15); next(); }))); g.every(1000, () => { if (!g.running) return; left--; clock(); if (left <= 0) g.over({ won: true, title: `${g.points} solved`, detail: `Last one: ${sol.replace(/^\(|\)$/g, "")} = 24` }); }); g.score(0); clock(); next(); g.msg("Tap a number, a sign, then another number. Use all four to make 24.");
  },
};

const reaction: GameDef = {
  best: "low", unit: "ms",
  run(g) {
    const r: number[] = []; let st: "idle" | "wait" | "go" = "idle", t0 = 0, stop: () => void = () => {}; const big = h("span"), sm = h("small"), b = h("button.gx-react", {}, big, sm), dots = h("p.gx-lbl"); g.el.append(b, dots); const set = (c: string, x: string, y: string) => { b.className = `gx-react ${c}`; big.textContent = x; sm.textContent = y; };
    const arm = () => { st = "wait"; set("wait", "Wait for green", "Do not press yet"); stop = g.after(1200 + rnd(2800), () => { st = "go"; set("go", "Now", ""); t0 = performance.now(); }); };
    const hit = () => { if (g.ended) return; if (st === "wait") { stop(); st = "idle"; g.sfx("bad"); return set("early", "Too early", "Press to try that round again"); } if (st === "idle") return arm(); const ms = Math.round(performance.now() - t0); r.push(ms); g.sfx("tap"); st = "idle"; dots.textContent = r.map((x) => `${x} ms`).join("   "); if (r.length === 5) { const m = Math.round(r.reduce((a, c) => a + c, 0) / 5); g.score(m); set("", `${m} ms`, "Average of five"); return g.over({ won: true, title: `${m} ms average`, detail: `Fastest ${Math.min(...r)} ms` }); } set("", `${ms} ms`, `Round ${r.length} of 5. Press for the next.`); };
    g.on(b, "pointerdown", hit); g.onKey((k, e) => { if (k === "space" && !e?.repeat) hit(); }); g.on(b, "keydown", (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); e.stopPropagation(); g.start(); hit(); } }); set("", "Press to start", "Five rounds, average counts"); g.msg("Press as soon as the panel turns green.");
  },
};

const aim: GameDef = {
  modes: ["Normal", "Small targets"], best: "high", live: true,
  run(g) {
    const d = canvas(g, 720, 440, "Aim trainer"), R = g.mode === "Normal" ? 32 : 20; let left = 30, hits = 0, shots = 0, ts: { x: number; y: number; t: number }[] = []; const fx: { x: number; y: number; t: number; ok: boolean }[] = []; const add = () => { let x = 0, y = 0, k = 0; do { x = between(R + 8, 712 - R); y = between(R + 34, 432 - R); } while (k++ < 50 && ts.some((t) => Math.hypot(t.x - x, t.y - y) < R * 2.4)); ts.push({ x, y, t: 0 }); }; range(3).forEach(add);
    g.loop((dt) => { left -= dt; d.clear("#20352f"); d.rect(0, 0, 720 * Math.max(0, left / 30), 6, P.gold); ts.forEach((t) => { t.t = Math.min(1, t.t + dt * 7); const r = R * (dt ? t.t : 1); d.circle(t.x, t.y, r, P.tomato); d.circle(t.x, t.y, r * 0.68, P.cream); d.circle(t.x, t.y, r * 0.36, P.tomato); }); fx.forEach((f) => { f.t += dt * 3; if (f.t < 1) d.ring(f.x, f.y, 8 + f.t * R, f.ok ? P.mint : P.stone, 3 * (1 - f.t)); }); while (fx[0]?.t > 1) fx.shift(); if (left <= 0) g.over({ won: true, title: `${hits} hits`, detail: `Accuracy ${shots ? Math.round((hits / shots) * 100) : 0}%` }); });
    pointer(g, d, { down: (p) => { shots++; const far = (q: { x: number; y: number }) => Math.hypot(q.x - p.x, q.y - p.y), near = [...ts].sort((a, b) => far(a) - far(b))[0], t = far(near) <= Math.max(R + 2, (22 * 720) / d.el.clientWidth) ? near : undefined; /* at least a 44 px target on a phone */ fx.push({ x: p.x, y: p.y, t: 0, ok: !!t }); if (t) { const q = Math.hypot(t.x - p.x, t.y - p.y) < R * 0.36; hits++; ts = ts.filter((o) => o !== t); add(); g.add(q ? 15 : 10); g.sfx("pop"); } else { g.score(Math.max(0, g.points - 5)); g.sfx("hit"); } } }); g.score(0); g.msg("Thirty seconds. Center hits score 15, others 10, misses cost 5.");
  },
};

const cps: GameDef = {
  modes: ["5 seconds", "10 seconds", "30 seconds"], best: "high", unit: "clicks",
  run(g) { const s = parseInt(g.mode); let t0 = 0, n = 0; const big = h("span", {}, "Click here"), sm = h("small", {}, `As many as you can in ${s} seconds`), b = h("button.gx-react.cps", {}, big, sm), bar = h("div.gx-bar", {}, h("i")); g.el.append(b, bar); const hit = () => { if (g.ended) return; if (!t0) t0 = performance.now(); n++; g.score(n); big.textContent = String(n); g.sfx("tap"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }; g.on(b, "pointerdown", hit); g.on(b, "keydown", (e: KeyboardEvent) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); g.start(); hit(); } }); g.onKey((k, e) => { if (k === "space" && !e?.repeat) hit(); }); g.loop(() => { if (!t0) return; const e = (performance.now() - t0) / 1000; (bar.firstChild as HTMLElement).style.width = `${Math.max(0, 100 - (e / s) * 100)}%`; sm.textContent = `${(n / Math.max(e, 0.3)).toFixed(1)} per second`; if (e >= s) g.over({ won: true, title: `${(n / s).toFixed(1)} clicks per second`, detail: `${n} clicks in ${s} seconds` }); }); g.score(0); g.msg("The timer starts with your first click."); },
};

const capitals: GameDef = {
  modes: ["Well known", "Mixed", "Expert"], best: "high", unit: "right",
  run(g) {
    const lv = ["Well known", "Mixed", "Expert"].indexOf(g.mode) + 1, pool = CAPITALS.filter((c) => (lv === 3 ? c[2] > 1 : c[2] <= lv)), qs = shuffle([...pool]).slice(0, 20); let i = 0, lives = 3, busy = false; const no = h("p.gx-lbl"), q = h("div.gx-q"), as = h("div.gx-opts"); g.el.append(no, q, as);
    const the = (c: string) => (/^(United|Philippines)/.test(c) ? `the ${c}` : c), show = () => { const [c, k] = qs[i], rev = i % 4 === 3; no.textContent = `Question ${i + 1} of ${qs.length}, ${lives} ${lives === 1 ? "life" : "lives"} left`; q.textContent = rev ? `${k} is the capital of which country?` : `What is the capital of ${the(c)}?`; const o = shuffle([qs[i], ...shuffle(pool.filter((p) => p[0] !== c)).slice(0, 3)]); as.replaceChildren(...o.map((p, n) => h("button", { onclick: (e: Event) => void ans(p, e.currentTarget as HTMLElement) }, h("b", {}, n + 1), p[rev ? 0 : 1]))); as.dataset.a = String(o.indexOf(qs[i])); };
    async function ans(p: (typeof qs)[0], b: HTMLElement) { if (busy || g.ended) return; busy = true; const ok = p === qs[i]; as.children[+as.dataset.a!].classList.add("ok"); if (ok) { g.add(1); g.sfx("good"); } else { b.classList.add("no"); lives--; g.sfx("bad"); } g.msg(ok ? "Right" : `${qs[i][1]} is the capital of ${the(qs[i][0])}.`); await g.wait(ok ? 650 : 1600); if (g.dead) return; busy = false; i++; if (!lives || i === qs.length) return g.over({ won: lives > 0, title: `${g.points} of ${qs.length}`, detail: lives ? "You made it to the end." : "Three wrong answers." }); show(); }
    g.onKey((k) => { if ("1234".includes(k)) (as.children[+k - 1] as HTMLElement)?.click(); }); g.score(0); show(); g.msg("Twenty questions, three lives.");
  },
};

export const games: Record<string, GameDef> = { "memory-match": memory, "color-sequence": simon, "number-memory": numbers, "schulte-table": schulte, "color-word-test": stroop, "math-sprint": sprint, "make-24": g24, "reaction-test": reaction, "aim-trainer": aim, "clicks-per-second": cps, "capital-cities-quiz": capitals };
