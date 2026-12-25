import { G, GameDef, HUES, P, btn, canvas, clamp, grid, h, pick, pointer, range, refill, rnd, row, shuffle, words } from "./shared.ts";
import { crosswordMake, near8 } from "../logic.ts";
import { CLUES, GROUPS, PROVERBS, RUDE, TOPICS } from "./wordlists.ts";

// On-screen keyboard that mirrors the physical one.
function keyboard(g: G, fn: (k: string) => void, extra = true) {
  const keys = new Map<string, HTMLElement>(), mk = (k: string, label = k) => { const b = h(`button${k.length > 1 ? ".wide" : ""}`, { "aria-label": k, onclick: () => fn(k) }, label); keys.set(k, b); return b; };
  g.el.append(h("div.gx-kb", {}, ...["qwertyuiop", "asdfghjkl", "zxcvbnm"].map((r, i) => h("div", {}, ...(i === 2 && extra ? [mk("enter", "Enter")] : []), ...[...r].map((c) => mk(c)), ...(i === 2 && extra ? [mk("backspace", "Delete")] : [])))));
  g.onKey((k, e) => { if (/^[a-z]$/.test(k) || (extra && (k === "enter" || k === "backspace"))) { e?.preventDefault(); fn(k); } });
  return keys;
}
async function load(g: G) { const w = h("p.gx-lbl", {}, "Loading the word list"); g.el.append(w); try { const d = await words(); w.remove(); return g.dead ? null : d; } catch { w.replaceChildren("The word list did not load. Check your connection. ", btn("Try again", () => { g.el.replaceChildren(); void g.def.run(g); })); return null; } }

const guess: GameDef = {
  modes: ["5 letters", "4 letters", "6 letters"], best: "low", unit: "guesses",
  async run(g) {
    const d = await load(g); if (!d) return;
    const n = +g.mode[0], pool = d.common.filter((w) => w.length === n && !(w.endsWith("s") && !w.endsWith("ss"))), ans = pick(pool.slice(0, 900)), R = 6;
    let r = 0, cur = "", busy = false; const st: Record<string, number> = {};
    const cells = range(R * n).map(() => h("i")), el = h("div.gx-guess", { style: { "--n": n }, role: "log", "aria-label": "Guesses" }, ...cells); g.el.append(el);
    const kb = keyboard(g, async (k) => {
      if (busy || g.ended) return;
      if (k === "backspace") cur = cur.slice(0, -1); else if (k === "enter") return submit(); else if (cur.length < n) { cur += k; g.sfx("tap"); }
      range(n).forEach((i) => { const c = cells[r * n + i]; c.textContent = cur[i] ?? ""; c.classList.toggle("f", !!cur[i]); });
    });
    async function submit() {
      const no = (m: string) => { g.msg(m); g.sfx("bad"); range(n).forEach((i) => { const c = cells[r * n + i]; c.classList.remove("nope"); void c.offsetWidth; c.classList.add("nope"); }); };
      if (cur.length < n) return no("Not enough letters."); if (!d!.all.has(cur)) return no(`“${cur}” is not in the word list.`);
      busy = true; const w = cur, m = Array(n).fill(0), left = [...ans]; [...w].forEach((c, i) => { if (ans[i] === c) { m[i] = 2; left[i] = ""; } }); [...w].forEach((c, i) => { if (!m[i] && left.includes(c)) { m[i] = 1; left[left.indexOf(c)] = ""; } });
      for (const i of range(n)) { const c = cells[r * n + i]; c.classList.add("rv", ["no", "near", "hit"][m[i]]); c.setAttribute("aria-label", `${w[i]}, ${["not in the word", "wrong place", "right place"][m[i]]}`); g.sfx("tap"); await g.wait(170); if (g.dead) return; }
      [...w].forEach((c, i) => { st[c] = Math.max(st[c] ?? 0, m[i] + 1); kb.get(c)!.className = ["", "no", "near", "hit"][st[c]]; });
      r++; cur = ""; busy = false; g.score(r);
      if (w === ans) return g.over({ won: true, title: ["First try", "Two guesses", "Three guesses", "Four guesses", "Five guesses", "Just in time"][r - 1], detail: `The word was ${ans.toUpperCase()}.` });
      if (r === R) return g.over({ won: false, title: "Out of guesses", detail: `The word was ${ans.toUpperCase()}.` }); g.msg(`${R - r} ${R - r > 1 ? "guesses" : "guess"} left`);
    }
    g.score(0); g.msg("Green: right place. Yellow: in the word, wrong place.");
  },
};

const hangman: GameDef = {
  modes: Object.keys(TOPICS), best: "high", unit: "words in a row",
  run(g) {
    const d = canvas(g, 420, 230, "Balloons left"), wd = h("div.gx-hang", { "aria-live": "polite" }); g.el.append(wd); let word = "", used = new Set<string>(), miss = 0, busy = false, bag: string[] = [];
    const draw = () => { d.clear("#cfe6ee"); d.poly([0, 230, 0, 196, 110, 184, 250, 198, 420, 186, 420, 230], "#8fc3a0"); const y = 118 + miss * 9; range(6).forEach((i) => { if (i < miss) return; const x = 210 + (i - 2.5) * 34, Y = 52 + Math.abs(i - 2.5) * 9 + miss * 6; d.line(x, Y + 20, 210, y + 24, "#5f7a86", 1.5); d.c.fillStyle = HUES[i]; d.c.beginPath(); d.c.ellipse(x, Y, 16, 20, 0, 0, 7); d.c.fill(); d.circle(x - 5, Y - 7, 4, "rgba(255,255,255,.5)"); }); d.rect(188, y + 24, 44, 30, "#b98550", 5); d.line(188, y + 34, 232, y + 34, "#8b5e34", 2); d.circle(210, y + 14, 12, "#f3c9a0"); d.circle(206, y + 13, 1.8, P.ink); d.circle(214, y + 13, 1.8, P.ink); d.ring(210, y + 16, 4, P.ink, 1.5, miss > 3 ? 3.5 : 0.3, miss > 3 ? 5.9 : 2.8); };
    const show = (all = false) => { wd.replaceChildren(...[...word].map((c) => h("i", { class: used.has(c) ? "" : all ? "gone" : "un" }, used.has(c) || all ? c : ""))); draw(); };
    const kb = keyboard(g, (k) => { if (busy || used.has(k) || g.ended) return; used.add(k); const ok = word.includes(k); kb.get(k)!.className = ok ? "hit" : "no"; if (!ok) miss++; g.sfx(ok ? "good" : "bad"); show(); if ([...word].every((c) => used.has(c))) { g.add(1); g.msg(`Yes, ${word}. Next word coming.`); busy = true; return void g.after(1100, fresh); } if (miss === 6) { show(true); return g.over({ won: false, title: `It was ${word}`, detail: `Words in a row: ${g.points}` }); } g.msg(`${6 - miss} balloon${miss < 5 ? "s" : ""} left`); }, false);
    function fresh() { if (!bag.length) bag = shuffle([...TOPICS[g.mode]]); word = bag.pop()!; used = new Set(); miss = 0; busy = false; kb.forEach((b) => (b.className = "")); g.msg(`${g.mode}, ${word.length} letters`); show(); } g.score(0); fresh();
  },
};

const search: GameDef = {
  modes: Object.keys(TOPICS), timed: true,
  run(g) {
    const n = 12, list = shuffle(TOPICS[g.mode].filter((w) => w.length <= 11)).slice(0, 10), D = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1]], b: string[] = Array(n * n).fill(""), S = 480, u = S / n, found = new Map<string, [number, number]>(), at = new Map<string, number[]>();
    for (const w of [...list].sort((a, c) => c.length - a.length)) for (let k = 0; k < 900; k++) { const [dx, dy] = pick(D), x = rnd(n), y = rnd(n), c = range(w.length).map((i) => [x + dx * i, y + dy * i]); if (c.every(([p, q], i) => p >= 0 && q >= 0 && p < n && q < n && (!b[q * n + p] || b[q * n + p] === w[i]))) { c.forEach(([p, q], i) => (b[q * n + p] = w[i])); at.set(w, c.map(([p, q]) => q * n + p)); break; } }
    const todo = list.filter((w) => at.has(w)); const free = range(n * n).filter((i) => !b[i]), rude = () => range(n * n).some((i) => [...D, [-1, -1], [-1, 1]].some(([dx, dy]) => { const c = range(5).map((k) => [(i % n) + dx * k, ((i / n) | 0) + dy * k]).filter(([p, q]) => p >= 0 && q >= 0 && p < n && q < n).map(([p, q]) => q * n + p), m = c.map((k) => b[k]).join("").match(RUDE); return !!m && c.slice(0, m[0].length).some((k) => free.includes(k)); })); for (let k = 0; k < 50; k++) { free.forEach((i) => (b[i] = pick([..."abcdefghiklmnoprstuvwy"]))); if (!rude()) break; }
    const d = canvas(g, S, S, `Word search grid. Words: ${todo.join(", ")}`), ul = h("ul.gx-words", {}, ...todo.map((w) => h("li", {}, w))); g.el.append(ul); let a = -1, z = -1;
    const XY = (i: number) => [((i % n) + 0.5) * u, (((i / n) | 0) + 0.5) * u]; const draw = () => { d.clear(P.paper); let k = 0; found.forEach(([p, q]) => { d.c.globalAlpha = 0.45; d.line(XY(p)[0], XY(p)[1], XY(q)[0], XY(q)[1], HUES[k++ % 7], u * 0.72); d.c.globalAlpha = 1; }); if (a >= 0) { d.c.globalAlpha = 0.6; d.line(XY(a)[0], XY(a)[1], XY(z)[0], XY(z)[1], P.gold, u * 0.72); d.c.globalAlpha = 1; } b.forEach((c, i) => d.text(c.toUpperCase(), XY(i)[0], XY(i)[1] + 1, u * 0.5, P.ink)); };
    const snap = (p: { x: number; y: number }) => { const ax = a % n, ay = (a / n) | 0; let dx = clamp((p.x / u) | 0, 0, n - 1) - ax, dy = clamp((p.y / u) | 0, 0, n - 1) - ay; const A = Math.abs(dx), B = Math.abs(dy); if (A > 2 * B) dy = 0; else if (B > 2 * A) dx = 0; else { let m = Math.max(A, B); const sx = Math.sign(dx) || 1, sy = Math.sign(dy) || 1; while (ax + sx * m < 0 || ax + sx * m >= n || ay + sy * m < 0 || ay + sy * m >= n) m--; dx = sx * m; dy = sy * m; } return (ay + dy) * n + ax + dx; };
    const check = () => { const dx = Math.sign((z % n) - (a % n)), dy = Math.sign(((z / n) | 0) - ((a / n) | 0)); let s = ""; for (let i = a; ; i += dy * n + dx) { s += b[i]; if (i === z) break; } const w = todo.find((x) => !found.has(x) && (x === s || x === [...s].reverse().join(""))); if (w) { found.set(w, [a, z]); ul.children[todo.indexOf(w)].classList.add("done"); g.sfx("good"); g.msg(`Found ${found.size} of ${todo.length}`); } a = z = -1; draw(); if (found.size === todo.length) g.over({ won: true, title: "Every word found" }); };
    const cell = (p: { x: number; y: number }) => clamp((p.y / u) | 0, 0, n - 1) * n + clamp((p.x / u) | 0, 0, n - 1); pointer(g, d, { down: (p) => { a = z = cell(p); draw(); }, move: (p, on) => { if (on && a >= 0) { z = snap(p); draw(); } }, up: () => a >= 0 && check() });
    g.el.append(row(btn("Hint", () => { const w = todo.find((x) => !found.has(x)); if (!w) return; const [x, y] = XY(at.get(w)![0]); draw(); d.ring(x, y, u * 0.42, P.tomato, 3); g.msg(`“${w}” starts in the red ring.`); })));
    draw(); g.msg("Drag across a word. Words run in any direction.");
  },
};

const scramble: GameDef = {
  modes: ["60 seconds", "120 seconds"], best: "high",
  async run(g) {
    const d = await load(g); if (!d) return; const pool = d.common.slice(0, 5000).filter((w) => w.length > 4 && w.length < 8 && !w.endsWith("s")); let ans = "", ls: { c: string; id: number }[] = [], cur: number[] = [], left = parseInt(g.mode), solved = 0, busy = false;
    const slots = h("div.gx-slots"), tray = h("div.gx-tray"), key = (s: string) => [...s].sort().join(""), all = new Set(d.common); g.el.append(slots, tray, row(btn("Shuffle", () => { shuffle(ls); draw(); }), btn("Clear", () => { if (busy) return; cur = []; draw(); }), btn("Skip, 5 seconds", () => { if (busy || g.ended) return; left = Math.max(1, left - 5); g.msg(`It was ${ans}.`); next(); })));
    const draw = () => { refill(slots, range(ans.length).map((i) => h("button", { class: cur[i] === undefined ? "un" : "", "aria-label": cur[i] === undefined ? `Empty place ${i + 1}` : null, onclick: () => { if (busy) return; cur.splice(i, 1); draw(); } }, ls.find((l) => l.id === cur[i])?.c ?? ""))); refill(tray, ls.map((l) => h("button", { class: cur.includes(l.id) ? "used" : "", onclick: () => add(l.id) }, l.c))); };
    const next = () => { ans = pick(pool); do ls = shuffle([...ans].map((c, id) => ({ c, id }))); while (ls.map((l) => l.c).join("") === ans || RUDE.test(ls.map((l) => l.c).join(""))); cur = []; busy = false; draw(); };
    function add(id: number) { if (busy || cur.includes(id) || g.ended) return; cur.push(id); g.sfx("tap"); draw(); if (cur.length < ans.length) return; busy = true; const w = cur.map((i) => ls.find((l) => l.id === i)!.c).join(""); if (w === ans || (key(w) === key(ans) && all.has(w))) { solved++; g.add(w.length * 10); g.sfx("good"); g.msg(`${w} is right.`); g.after(260, next); } else { g.sfx("bad"); slots.classList.remove("nope"); void slots.offsetWidth; slots.classList.add("nope"); g.after(350, () => { cur = []; busy = false; draw(); }); } }
    g.onKey((k) => { if (busy) return; if (k === "backspace") { cur.pop(); draw(); } const l = ls.find((x) => x.c === k && !cur.includes(x.id)); if (l) add(l.id); });
    const t = h("p.gx-big", {}, `${left} s`); g.el.prepend(t); g.every(1000, () => { if (!g.running) return; left--; t.textContent = `${Math.max(0, left)} s`; if (left <= 0) g.over({ won: true, title: `${solved} words solved`, detail: `The last one was ${ans}.` }); }); g.score(0); next(); g.msg("Tap or type the letters in order. The clock starts with your first letter.");
  },
};

const hive: GameDef = {
  best: "high",
  async run(g) {
    const d = await load(g); if (!d) return; let ls: string[] = [], list: string[] = []; const seeds = shuffle(d.common.slice(0, 14000).filter((w) => w.length > 6 && new Set(w).size === 7 && !w.includes("s")));
    for (const w of seeds) { const s = shuffle([...new Set(w)]), ok = (c: string) => d.common.filter((x) => x.length > 3 && x.includes(c) && [...x].every((q) => s.includes(q))); const c = s.find((q) => { const k = ok(q).length; return k > 18 && k < 55; }); if (c) { ls = [c, ...s.filter((q) => q !== c)]; list = ok(c); break; } }
    const pts = (w: string) => (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0), max = list.reduce((a, w) => a + pts(w), 0), got: string[] = []; let cur = "";
    const inp = h("p.gx-type", { "aria-live": "polite" }), hex = h("div.gx-hive"), out = h("p.gx-found"), bar = h("div.gx-bar", {}, h("i")); g.el.append(bar, inp, hex, row(btn("Delete", () => { cur = cur.slice(0, -1); draw(); }), btn("Shuffle", () => { ls = [ls[0], ...shuffle(ls.slice(1))]; hexes(); }), btn("Enter", () => enter(), "main")), out, row(btn("Finish and show words", () => { if (g.ended) return; out.textContent = `Missed: ${list.filter((w) => !got.includes(w)).join(", ")}`; g.over({ won: got.length > list.length / 2, title: `${got.length} of ${list.length} words`, detail: `${g.points} of ${max} points` }); })));
    const draw = () => { inp.replaceChildren(...(cur ? [...cur].map((c) => h("span", { class: c === ls[0] ? "c" : "" }, c)) : [h("span.ph", {}, "Type or tap")])); out.textContent = got.length ? `${got.length} found: ${[...got].sort().join(", ")}` : `${list.length} words to find`; (bar.firstChild as HTMLElement).style.width = `${(g.points / max) * 100}%`; }, hexes = () => hex.replaceChildren(...ls.map((c, i) => h("button", { class: `p${i}`, "aria-label": i ? c : `${c}, center letter`, onclick: () => { if (g.ended || cur.length > 15) return; cur += c; g.sfx("tap"); draw(); } }, c)));
    function enter() { const w = cur; if (!w || g.ended) return; cur = ""; let m = ""; if (w.length < 4) m = "Four letters or more."; else if (!w.includes(ls[0])) m = `Use the center letter ${ls[0].toUpperCase()}.`; else if (got.includes(w)) m = "Already found."; else if (!list.includes(w)) m = d!.all.has(w) ? "" : `“${w}” is not in the list.`; if (m) { g.sfx("bad"); g.msg(m); } else { got.push(w); g.add(pts(w)); g.sfx("good"); g.msg(new Set(w).size === 7 ? "All seven letters." : `${pts(w)} point${pts(w) > 1 ? "s" : ""}`); } draw(); if (list.every((x) => got.includes(x))) g.over({ won: true, title: "Every word found" }); }
    g.onKey((k, e) => { if (ls.includes(k) && cur.length < 16) { cur += k; draw(); } if (k === "backspace") { cur = cur.slice(0, -1); draw(); } if (k === "enter") { e?.preventDefault(); enter(); } }); g.score(0); hexes(); draw(); g.msg("Every word needs the gold center letter. Letters can repeat.");
  },
};

const DICE = ["aaeegn", "abbjoo", "achops", "affkps", "aoottw", "cimotu", "deilrx", "delrvy", "distty", "eeghnw", "eeinsu", "ehrtvw", "eiosst", "elrtty", "himnuq", "hlnnrz"];
const wordGrid: GameDef = {
  modes: ["2 minutes", "3 minutes"], best: "high",
  async run(g) {
    const d = await load(g); if (!d) return; const pre = new Set<string>(); d.all.forEach((w) => { for (let i = 1; i <= w.length; i++) pre.add(w.slice(0, i)); }); let b: string[] = [], all = new Set<string>();
    for (let t = 0; t < 30; t++) { b = shuffle([...DICE]).map((x) => pick([...x])).map((c) => (c === "q" ? "qu" : c)); all = new Set(); const go = (i: number, s: string, u: number[]) => { s += b[i]; if (!pre.has(s)) return; if (s.length > 2 && d.all.has(s)) all.add(s); for (const j of near8(i, 4, 4)) if (!u.includes(j)) go(j, s, [...u, j]); }; range(16).forEach((i) => go(i, "", [i])); if (all.size > 50) break; }
    let path: number[] = [], left = parseInt(g.mode) * 60, typed = ""; const got: string[] = [], pts = (w: string) => [0, 0, 0, 1, 1, 2, 3, 5, 11][Math.min(8, w.length)], tm = h("p.gx-big"), cur = h("p.gx-type"), out = h("p.gx-found", {}, "No words yet"), S = 360, u = 90, dr = canvas(g, S, S, `Letter grid: ${b.join(" ")}`); g.el.prepend(tm, cur); g.el.append(out);
    const word = () => path.map((i) => b[i]).join(""), draw = () => { dr.clear("#8b5e34"); b.forEach((c, i) => { const x = (i % 4) * u, y = ((i / 4) | 0) * u, on = path.includes(i); dr.rect(x + 6, y + 6, u - 12, u - 12, on ? P.gold : P.cream, 14); dr.text(c === "qu" ? "Qu" : c.toUpperCase(), x + u / 2, y + u / 2 + 2, 38, P.ink); }); path.slice(1).forEach((i, k) => dr.line(((path[k] % 4) + 0.5) * u, (((path[k] / 4) | 0) + 0.5) * u, ((i % 4) + 0.5) * u, (((i / 4) | 0) + 0.5) * u, "rgba(226,85,58,.55)", 9)); cur.textContent = (word() || typed || "\u00A0").toUpperCase(); };
    const enter = (w: string) => { if (w.length > 2) { if (got.includes(w)) g.msg("Already found."); else if (all.has(w)) { got.unshift(w); g.add(pts(w)); g.sfx("good"); g.msg(`${w}: ${pts(w)}`); out.textContent = got.join(", "); } else { g.sfx("bad"); g.msg(`“${w}” does not count.`); } } path = []; typed = ""; draw(); };
    const add = (p: { x: number; y: number }, first = false) => { const x = (p.x / u) | 0, y = (p.y / u) | 0, i = y * 4 + x; if (x < 0 || y < 0 || x > 3 || y > 3 || Math.hypot(p.x - (x + 0.5) * u, p.y - (y + 0.5) * u) > u * 0.41) return; if (first) path = [i]; else if (i === path[path.length - 2]) path.pop(); else if (!path.includes(i) && path.length && near8(path[path.length - 1], 4, 4).includes(i)) path.push(i); else return; g.sfx("tap"); draw(); };
    pointer(g, dr, { down: (p) => add(p, true), move: (p, on) => on && add(p), up: () => enter(word()) }); g.onKey((k, e) => { if (/^[a-z]$/.test(k)) typed += k; else if (k === "backspace") typed = typed.slice(0, -1); else if (k === "enter") { e?.preventDefault(); return enter(typed); } draw(); });
    const clock = () => (tm.textContent = `${(left / 60) | 0}:${String(left % 60).padStart(2, "0")}`); g.every(1000, () => { if (!g.running) return; left--; clock(); if (left <= 0) { const m = [...all].filter((w) => !got.includes(w)).sort((x, y) => y.length - x.length).slice(0, 12); out.textContent = `Found: ${got.join(", ") || "none"}. You could also have had: ${m.join(", ")}`; g.over({ won: true, title: `${got.length} words`, detail: `The grid held ${all.size}.` }); } }); g.score(0); clock(); draw(); g.msg("Drag through touching letters, or type and press Enter.");
  },
};

const crypto: GameDef = {
  timed: true,
  run(g) {
    const [q, who] = pick(PROVERBS), text = q.toLowerCase(), AZ = [..."abcdefghijklmnopqrstuvwxyz"]; let sh: string[]; do sh = shuffle([...AZ]); while (sh.some((c, i) => c === AZ[i])); const enc = (c: string) => sh[AZ.indexOf(c)], used = [...new Set(text.replace(/[^a-z]/g, ""))], g0: Record<string, string> = {}; let sel = enc(used[0]);
    const el = h("div.gx-crypt"), sig = h("p.gx-lbl", {}, who); g.el.append(el, sig); const cells: [HTMLElement, string][] = []; el.append(...text.split(" ").map((w) => h("span.w", {}, ...[...w].map((c) => { const b = h("button", { onclick: () => { sel = enc(c); draw(); } }, h("b"), h("i", {}, enc(c).toUpperCase())); cells.push([b, enc(c)]); return b; }))));
    const truth = Object.fromEntries(used.map((c) => [enc(c), c])); const draw = () => cells.forEach(([b, e]) => { b.firstChild!.textContent = (g0[e] ?? "").toUpperCase(); b.classList.toggle("sel", e === sel); b.classList.toggle("bad", !!g0[e] && Object.entries(g0).some(([k, v]) => k !== e && v === g0[e])); b.setAttribute("aria-label", `Code ${e}, ${g0[e] ? `guess ${g0[e]}` : "empty"}`); });
    const step = () => { const o = [...new Set(cells.map((c) => c[1]))], i = o.indexOf(sel); for (let k = 1; k <= o.length; k++) { const e = o[(i + k) % o.length]; if (!g0[e]) { sel = e; return; } } }, done = () => used.every((c) => g0[enc(c)] === c) && (draw(), g.over({ won: true, title: "Decoded", detail: `${q}. ${who}` }));
    keyboard(g, (k) => { if (g.ended) return; if (k === "backspace") delete g0[sel]; else if (k !== "enter") { g0[sel] = k; g.sfx("tap"); step(); } draw(); done(); }); g.el.append(row(btn("Reveal a letter", () => { if (g.ended) return; const e = g0[sel] === truth[sel] ? enc(pick(used.filter((c) => g0[enc(c)] !== c))) : sel; for (const k in g0) if (g0[k] === truth[e]) delete g0[k]; g0[e] = truth[e]; step(); draw(); done(); }), btn("Clear", () => { if (g.ended) return; for (const k in g0) delete g0[k]; draw(); })));
    g.onKey((k) => { const o = [...new Set(cells.map((c) => c[1]))], s = k === "left" ? -1 : k === "right" ? 1 : 0; if (s) { sel = o[(o.indexOf(sel) + s + o.length) % o.length]; draw(); } });
    for (const c of shuffle([...used]).slice(0, 3)) g0[enc(c)] = c; step(); draw(); g.msg("Each code letter stands for one real letter. Three are given.");
  },
};

const crossword: GameDef = {
  modes: ["Mini", "Midi"], timed: true,
  run(g) {
    const mini = g.mode === "Mini", ws = crosswordMake(CLUES, mini ? 9 : 12, mini ? 9 : 17), W = Math.max(...ws.map((w) => (w.down ? w.x + 1 : w.x + w.word.length))), H = Math.max(...ws.map((w) => (w.down ? w.y + w.word.length : w.y + 1))), sol = new Map<number, string>(), v = new Map<number, string>(), cs = (w: (typeof ws)[0]) => range(w.word.length).map((k) => (w.y + (w.down ? k : 0)) * W + w.x + (w.down ? 0 : k)); ws.forEach((w) => cs(w).forEach((i, k) => sol.set(i, w.word[k])));
    let cur = ws[0], at = cs(cur)[0], bad = new Set<number>(); const b = grid(g, W, H, { cls: "gx-cross", max: 460, gap: 1, label: "Crossword grid", click: (i) => { if (!sol.has(i)) return; const o = ws.filter((w) => cs(w).includes(i)); cur = i === at && o.length > 1 ? o.find((w) => w !== cur)! : o.includes(cur) ? cur : o[0]; at = i; draw(); } }), line = h("p.gx-clue");
    b.cells.forEach((c, i) => { if (!sol.has(i)) { c.classList.add("blank"); c.setAttribute("disabled", ""); return; } const w = ws.find((x) => cs(x)[0] === i); c.append(h("span.v"), ...(w ? [h("span.tag", {}, w.num)] : [])); });
    const li = ws.map((w) => h("button", { onclick: () => { cur = w; at = cs(w).find((i) => !v.get(i)) ?? cs(w)[0]; draw(); } }, h("b", {}, w.num), ` ${w.clue} (${w.word.length})`)), col = (d: boolean) => h("section", {}, h("h3", {}, d ? "Down" : "Across"), ...li.filter((_, i) => ws[i].down === d));
    const draw = () => { const c = cs(cur); b.cells.forEach((e, i) => { if (!sol.has(i)) return; e.firstChild!.textContent = v.get(i) ?? ""; e.classList.toggle("peer", c.includes(i)); e.classList.toggle("sel", i === at); e.classList.toggle("bad", bad.has(i)); }); line.textContent = `${cur.num} ${cur.down ? "down" : "across"}: ${cur.clue}`; li.forEach((e, i) => { e.classList.toggle("on", ws[i] === cur); e.classList.toggle("done", cs(ws[i]).every((k) => v.get(k))); }); };
    const done = () => { if ([...sol].every(([i, c]) => v.get(i) === c)) { draw(); g.over({ won: true, title: "Crossword complete" }); } else if ([...sol.keys()].every((i) => v.get(i))) g.msg("The grid is full, but something is wrong. Try Check."); };
    g.el.append(line, h("div.gx-crosswrap", {}, b.el, h("div.gx-clues", {}, col(false), col(true)))); const go = (k: string) => { const s = { left: -1, right: 1, up: -W, down: W }[k]; if (!s || g.ended) return false; for (let i = at + s; i >= 0 && i < W * H && (Math.abs(s) > 1 || ((i / W) | 0) === ((at / W) | 0)); i += s) if (sol.has(i)) { const o = ws.filter((w) => cs(w).includes(i)); at = i; cur = o.find((w) => w === cur) ?? o.find((w) => w.down === Math.abs(s) > 1) ?? o[0]; draw(); break; } return true; };
    g.onKey((k) => void go(k)); g.on(b.el, "keydown", (e: KeyboardEvent) => { if (e.key.startsWith("Arrow") && go(e.key.slice(5).toLowerCase())) { e.preventDefault(); e.stopImmediatePropagation(); g.start(); b.focus(at); } }, { capture: true });
    keyboard(g, (k) => { if (g.ended) return; const c = cs(cur), p = c.indexOf(at); if (k === "enter") { cur = ws[(ws.indexOf(cur) + 1) % ws.length]; at = cs(cur)[0]; } else if (k === "backspace") { if (!v.get(at) && p) at = c[p - 1]; v.delete(at); bad.delete(at); } else { v.set(at, k.toUpperCase()); bad.delete(at); g.sfx("tap"); at = c[p + 1] ?? at; } draw(); done(); });
    g.el.append(row(btn("Check", () => { bad = new Set([...v].filter(([i, c]) => sol.get(i) !== c).map((x) => x[0])); g.msg(bad.size ? `${bad.size} wrong so far` : "Everything entered is right."); draw(); }), btn("Reveal letter", () => { if (g.ended) return; v.set(at, sol.get(at)!); bad.delete(at); draw(); done(); }))); draw(); g.msg("Tap a square twice to switch between across and down.");
  },
};

const ladder: GameDef = {
  modes: ["4 letters", "3 letters"], best: "low", unit: "steps",
  async run(g) {
    const d = await load(g); if (!d) return; const n = +g.mode[0], pool = d.common.slice(0, 9000).filter((w) => w.length === n), set = new Set(d.common.filter((w) => w.length === n)), AZ = [..."abcdefghijklmnopqrstuvwxyz"], nb = (w: string) => range(n).flatMap((i) => AZ.map((c) => w.slice(0, i) + c + w.slice(i + 1)).filter((x) => x !== w && set.has(x)));
    const bfs = (a: string) => { const p = new Map<string, string>([[a, ""]]); let q = [a]; const lv = [q]; for (let k = 0; k < 6 && q.length; k++) { const nx: string[] = []; for (const w of q) for (const x of nb(w)) if (!p.has(x)) { p.set(x, w); nx.push(x); } q = nx; lv.push(q); } return { p, lv }; }; let from = "", to = "", par = 0;
    for (let t = 0; t < 200; t++) { from = pick(pool.slice(0, 700)); par = 4 + rnd(2); const c = (bfs(from).lv[par] ?? []).filter((w) => pool.slice(0, 900).includes(w)); if (c.length) { to = pick(c); break; } }
    const steps = [from]; let cur = ""; const el = h("div.gx-ladder"), draw = () => { const r = (w: string, c: string, prev = "") => h("div", { class: c }, ...range(n).map((i) => h("i", { class: `${w[i] && w[i] === to[i] ? "ok" : ""}${prev && w[i] && w[i] !== prev[i] ? " chg" : ""}` }, w[i] ?? ""))); el.replaceChildren(...steps.map((w, i) => r(w, "", steps[i - 1])), ...(g.ended ? [] : [r(cur, "now")]), h("span.gap", { "aria-hidden": "true" }, "⋮"), r(to, "goal")); }; g.el.append(el);
    keyboard(g, (k) => { if (g.ended) return; if (k === "backspace") cur = cur.slice(0, -1); else if (k === "enter") { const l = steps[steps.length - 1], df = [...cur].filter((c, i) => c !== l[i]).length; if (cur.length < n) g.msg("Fill in the whole word."); else if (df !== 1) { g.msg("Change exactly one letter."); g.sfx("bad"); } else if (!set.has(cur) && !d.all.has(cur)) { g.msg(`“${cur}” is not in the word list.`); g.sfx("bad"); } else { steps.push(cur); g.add(1); g.sfx("good"); if (cur === to) { cur = ""; g.over({ won: true, title: `${from} to ${to}`, detail: `${steps.length - 1} steps. The shortest is ${par}.` }); } cur = ""; } } else if (cur.length < n) cur += k; draw(); });
    g.el.append(row(btn("Step back", () => { if (steps.length > 1 && !g.ended) { steps.pop(); g.add(-1); draw(); } }), btn("Hint", () => { const { p } = bfs(to), w = p.get(steps[steps.length - 1]); g.msg(w ? `Try “${w}”.` : "Step back first: no short route from here."); }))); g.score(0); draw(); g.msg(`Change one letter at a time to get from ${from} to ${to}. Shortest: ${par} steps.`);
  },
};

const groups: GameDef = {
  best: "high", unit: "in a row",
  run(g) {
    const col = ["#f8dc92", "#a9dfbf", "#a9cfe6", "#e3bcd6"]; let bag = shuffle([...GROUPS]), z = bag.pop()!, left: string[] = [], sel: string[] = [], miss = 4, tried = new Set<string>(), busy = false; const top = h("div.gx-solved"), el = h("div.gx-groups"), lives = h("p.gx-lbl"); g.el.append(top, el, lives, row(btn("Shuffle", () => { shuffle(left); draw(); }), btn("Deselect", () => { sel = []; draw(); }), btn("Submit", submit, "main")));
    const draw = () => { refill(el, left.map((w) => h("button", { class: `${sel.includes(w) ? "sel" : ""}${w.length > 8 ? " sm" : ""}`, "aria-pressed": String(sel.includes(w)), onclick: () => { if (busy) return; sel = sel.includes(w) ? sel.filter((x) => x !== w) : sel.length < 4 ? [...sel, w] : sel; g.sfx("tap"); draw(); } }, w))); lives.textContent = `Mistakes left: ${miss}`; }, solve = (k: number) => { top.append(h("div", { style: { background: col[k] } }, h("b", {}, z[k][0]), z[k][1].join(", "))); left = left.filter((w) => !z[k][1].includes(w)); };
    function load0() { left = shuffle(z.flatMap((x) => [...x[1]])); sel = []; miss = 4; tried = new Set(); top.replaceChildren(); busy = false; draw(); }
    function submit() { if (busy || g.ended) return; if (sel.length < 4) return g.msg("Select four words."); const key = [...sel].sort().join(); if (tried.has(key)) return g.msg("You tried that already."); tried.add(key); const c = z.map((x) => sel.filter((w) => x[1].includes(w)).length), k = c.indexOf(4); if (k >= 0) { solve(k); sel = []; g.sfx("good"); g.msg("That is a group."); draw(); if (!left.length) { g.add(1); busy = true; g.msg("All four groups. Next puzzle coming."); g.after(2200, () => { if (!bag.length) return g.over({ won: true, title: "You finished every puzzle" }); z = bag.pop()!; load0(); g.msg("Find four groups of four."); }); } return; } miss--; g.sfx("bad"); g.msg(c.includes(3) ? "One word away." : "Not a group."); draw(); if (!miss) { z.forEach((x, i) => left.includes(x[1][0]) && solve(i)); el.replaceChildren(); g.over({ won: false, title: "Out of mistakes", detail: `${g.points} puzzle${g.points === 1 ? "" : "s"} solved` }); } }
    g.score(0); load0(); g.msg("Find four groups of four words that belong together.");
  },
};

const rain: GameDef = {
  modes: ["Easy", "Medium", "Hard"], best: "high",
  async run(g) {
    const d = await load(g); if (!d) return; const k = ["Easy", "Medium", "Hard"].indexOf(g.mode), pool = d.common.slice(0, 4000).filter((w) => w.length >= 3 + k && w.length <= 5 + k * 1.5), c = canvas(g, 640, 400, "Falling words"), inp = h("input.gx-input", { type: "text", autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", inputmode: "none", "aria-label": "Type the falling words", placeholder: "Type here to start" }) as HTMLInputElement; g.el.append(inp); let ws: { w: string; x: number; y: number; v: number }[] = [], t = 0, lives = 5, n = 0, secs = 0; const pops: { x: number; y: number; t: number; w: string }[] = [];
    const typed = () => { if (g.ended) return; g.start(); const v = inp.value.trim().toLowerCase(), hit = ws.filter((w) => w.w === v).sort((a, b) => b.y - a.y)[0]; if (hit) { ws = ws.filter((w) => w !== hit); pops.push({ x: hit.x, y: hit.y, t: 1, w: hit.w }); inp.value = ""; n++; g.add(hit.w.length * 10); g.sfx("pop"); } }; g.on(inp, "input", typed); keyboard(g, (k) => { inp.value = k === "enter" ? "" : k === "backspace" ? inp.value.slice(0, -1) : inp.value + k; typed(); }); g.on(inp, "keydown", (e: KeyboardEvent) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); inp.value = ""; } }); g.on(c.el, "pointerdown", () => g.after(0, () => inp.focus()));
    g.loop((dt) => { if (g.running) { t -= dt; secs += dt; if (t <= 0) { const w = pick(pool.filter((p) => !ws.some((q) => q.w[0] === p[0]))); if (w) ws.push({ w, x: 60 + rnd(520), y: -10, v: 24 + k * 8 + secs * 0.35 + rnd(10) }); t = Math.max(0.75, 2.3 - k * 0.3 - secs * 0.012); } } ws.forEach((w) => (w.y += w.v * dt)); const gone = ws.filter((w) => w.y > 366); if (gone.length) { ws = ws.filter((w) => w.y <= 366); lives -= gone.length; g.sfx("bad"); } c.clear("#dcebf0"); c.rect(0, 372, 640, 28, "#8fc3a0"); for (let i = 0; i < 5; i++) c.circle(24 + i * 24, 386, 7, i < lives ? P.tomato : "#74a486"); const v = inp.value.trim().toLowerCase(); ws.forEach((w) => { const L = w.w.length * 13 + 22, m = !!v && w.w.startsWith(v); c.rect(w.x - L / 2, w.y - 16, L, 32, m ? P.gold : P.paper, 8); c.text(w.w, w.x, w.y + 1, 20, P.ink); }); pops.forEach((p) => { p.t -= dt * 2; p.y -= dt * 50; c.c.globalAlpha = Math.max(0, p.t); c.text(`+${p.w.length * 10}`, p.x, p.y, 20, P.leaf); c.c.globalAlpha = 1; }); while (pops[0]?.t <= 0) pops.shift(); if (lives <= 0) g.over({ won: false, title: "Five words landed", detail: `${n} words typed, ${Math.round(n / Math.max(secs / 60, 0.1))} a minute` }); });
    g.score(0); g.msg("Type each word before it lands. Five landed words end the run.");
  },
};

export const games: Record<string, GameDef> = { "word-guess": guess, hangman, "word-search": search, "word-scramble": scramble, "letter-hive": hive, "word-grid": wordGrid, cryptogram: crypto, "mini-crossword": crossword, "word-ladder": ladder, "word-groups": groups, "word-rain": rain };
