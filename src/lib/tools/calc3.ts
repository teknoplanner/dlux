// Pure maths for the third batch of tools. Checked by scripts/check-tools.mjs.

// --- Safe expression evaluator for the scientific calculator (no eval). ---
type Tok = { t: "n"; v: number } | { t: "op"; v: string } | { t: "fn"; v: string } | { t: "(" } | { t: ")" } | { t: "," };
const FNS: Record<string, (x: number, deg: boolean) => number> = {
  sin: (x, d) => Math.sin(d ? (x * Math.PI) / 180 : x), cos: (x, d) => Math.cos(d ? (x * Math.PI) / 180 : x),
  tan: (x, d) => Math.tan(d ? (x * Math.PI) / 180 : x),
  asin: (x, d) => Math.asin(x) * (d ? 180 / Math.PI : 1), acos: (x, d) => Math.acos(x) * (d ? 180 / Math.PI : 1),
  atan: (x, d) => Math.atan(x) * (d ? 180 / Math.PI : 1),
  sqrt: Math.sqrt, cbrt: Math.cbrt, ln: Math.log, log: Math.log10, abs: Math.abs, exp: Math.exp,
};
function factorial(n: number) {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
}
function tokenize(s: string): Tok[] | null {
  const out: Tok[] = [];
  const src = s.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/π/g, "pi").replace(/√/g, "sqrt");
  let i = 0;
  // implicit multiplication: 2pi, 3(4), (1)(2), 2sqrt(9)
  const implicit = () => { const l = out[out.length - 1]; if (l && (l.t === "n" || l.t === ")")) out.push({ t: "op", v: "*" }); };
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i++; continue; }
    const num = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+)?/i.exec(src.slice(i));
    if (num) { out.push({ t: "n", v: parseFloat(num[0]) }); i += num[0].length; continue; }
    const id = /^[a-z]+/i.exec(src.slice(i));
    if (id) {
      const w = id[0].toLowerCase();
      implicit();
      if (w === "pi") out.push({ t: "n", v: Math.PI }); else if (w === "e") out.push({ t: "n", v: Math.E });
      else if (FNS[w]) out.push({ t: "fn", v: w }); else return null;
      i += id[0].length; continue;
    }
    if ("+-*/^%!".includes(c)) { out.push({ t: "op", v: c }); i++; continue; }
    if (c === "(") { implicit(); out.push({ t: "(" }); } else if (c === ")") out.push({ t: ")" }); else return null;
    i++;
  }
  return out;
}
// Recursive descent: expr = term (+|- term)*, term = unary (*|/|% unary)*, unary = -unary | power, power = postfix (^ unary)?
export function evaluate(s: string, deg = true): number {
  const parsed = tokenize(s);
  if (!parsed || !parsed.length) return NaN;
  const toks = parsed;
  let p = 0;
  const peek = () => toks[p];
  const isOp = (v: string) => { const t = peek(); return t && t.t === "op" && t.v === v; };
  function primary(): number {
    const t = toks[p++];
    if (!t) return NaN;
    if (t.t === "n") return t.v;
    if (t.t === "(") { const v = expr(); if (!toks[p] || toks[p].t !== ")") return NaN; p++; return v; }
    if (t.t === "fn") { const arg = peek()?.t === "(" ? primary() : unary(); return FNS[t.v](arg, deg); }
    return NaN;
  }
  function postfix(): number {
    let v = primary();
    while (isOp("!") || isOp("%")) {
      if (isOp("!")) { p++; v = factorial(v); continue; }
      // % directly after a number means percent, unless another operand follows (then it is modulo).
      const next = toks[p + 1];
      if (next && (next.t === "n" || next.t === "(" || next.t === "fn")) break;
      p++; v /= 100;
    }
    return v;
  }
  function power(): number { const b = postfix(); if (isOp("^")) { p++; return b ** unary(); } return b; }
  function unary(): number { if (isOp("-")) { p++; return -unary(); } if (isOp("+")) { p++; return unary(); } return power(); }
  function term(): number {
    let v = unary();
    while (isOp("*") || isOp("/") || isOp("%")) { const o = (toks[p++] as { v: string }).v; const r = unary(); v = o === "*" ? v * r : o === "/" ? v / r : v % r; }
    return v;
  }
  function expr(): number {
    let v = term();
    while (isOp("+") || isOp("-")) { const o = (toks[p++] as { v: string }).v; const r = term(); v = o === "+" ? v + r : v - r; }
    return v;
  }
  const v = expr();
  return p === toks.length ? v : NaN;
}

// --- Health ---
// U.S. Navy circumference method (centimetres).
export function bodyFatNavy(sex: "male" | "female", heightCm: number, neckCm: number, waistCm: number, hipCm = 0) {
  if (sex === "male") return 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450;
  return 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
}
export function bodyFatClass(sex: "male" | "female", pct: number) {
  const t = sex === "male" ? [2, 6, 14, 18, 25] : [10, 14, 21, 25, 32];
  return pct < t[0] ? "Below essential fat" : pct < t[1] ? "Essential fat" : pct < t[2] ? "Athletes" : pct < t[3] ? "Fitness" : pct < t[4] ? "Average" : "Above average";
}
// 35 ml per kg plus 500 ml per hour of exercise; a common starting rule, not a medical target.
export const waterIntakeMl = (kg: number, exerciseMin: number, hot: boolean) => kg * 35 + (exerciseMin / 60) * 500 + (hot ? 500 : 0);

// Sleep cycles of 90 minutes plus time to fall asleep.
export function bedtimes(wake: Date, fallAsleepMin = 15, cycles = [6, 5, 4, 3]) {
  return cycles.map((c) => ({ cycles: c, at: new Date(wake.getTime() - (c * 90 + fallAsleepMin) * 60000) }));
}
export function wakeTimes(sleepAt: Date, fallAsleepMin = 15, cycles = [3, 4, 5, 6]) {
  return cycles.map((c) => ({ cycles: c, at: new Date(sleepAt.getTime() + (c * 90 + fallAsleepMin) * 60000) }));
}

// Naegele's rule with a cycle-length adjustment: LMP + 280 days + (cycle − 28).
export function dueDate(lmp: Date, cycle = 28) {
  const d = new Date(lmp); d.setDate(d.getDate() + 280 + (cycle - 28)); return d;
}

// --- Money ---
// Monthly deposit needed to reach a goal, with monthly compounding.
export function savingsMonthly(goal: number, start: number, annualPct: number, months: number) {
  const r = annualPct / 100 / 12;
  const fvStart = start * (1 + r) ** months;
  if (months <= 0) return NaN;
  return r ? ((goal - fvStart) * r) / ((1 + r) ** months - 1) : (goal - start) / months;
}
export function margin(cost: number, price: number) {
  const profit = price - cost;
  return { profit, marginPct: price ? (profit / price) * 100 : NaN, markupPct: cost ? (profit / cost) * 100 : NaN };
}
export const priceForMargin = (cost: number, marginPct: number) => cost / (1 - marginPct / 100);
export const simpleInterest = (p: number, ratePct: number, years: number) => (p * ratePct * years) / 100;
// Months to clear a card balance at a fixed payment; Infinity if the payment never beats the interest.
export function payoff(balance: number, aprPct: number, payment: number) {
  const r = aprPct / 100 / 12;
  if (payment <= balance * r) return { months: Infinity, interest: Infinity };
  let b = balance, m = 0, interest = 0;
  while (b > 0.005 && m < 1200) { const i = b * r; interest += i; b = b + i - payment; m++; }
  return { months: m, interest };
}

// --- Text ---
export function wordFrequency(t: string, skipCommon: boolean) {
  const COMMON = new Set("the a an and or but of to in on at for with is are was were be been it this that as by from i you he she we they not no so if".split(" "));
  const m = new Map<string, number>();
  for (const w of t.toLowerCase().match(/[\p{L}\p{N}']+/gu) || []) {
    const k = w.replace(/^'+|'+$/g, "");
    if (!k || (skipCommon && COMMON.has(k))) continue;
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
// Line diff by longest common subsequence.
export function diffLines(a: string, b: string) {
  const A = a.split("\n"), B = b.split("\n"), n = A.length, m = B.length;
  if (n * m > 4_000_000) return null; // shortcut: quadratic table; fine for ~2000 lines each, upgrade to Myers diff for bigger files
  const L = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: { k: "same" | "del" | "add"; line: string }[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (A[i] === B[j]) { out.push({ k: "same", line: A[i] }); i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ k: "del", line: A[i++] });
    else out.push({ k: "add", line: B[j++] });
  }
  while (i < n) out.push({ k: "del", line: A[i++] });
  while (j < m) out.push({ k: "add", line: B[j++] });
  return out;
}
export const htmlEncode = (s: string, all = false) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!)
    .replace(all ? /[^\x00-\x7f]/gu : /(?!)/g, (c) => `&#${c.codePointAt(0)};`);

// --- Gaming: mouse sensitivity via degrees per count (yaw). ---
export const YAW: Record<string, number> = { "CS2 / CS:GO": 0.022, Valorant: 0.07, "Apex Legends": 0.022, "Overwatch 2": 0.0066, "Team Fortress 2": 0.022, "Call of Duty (MW / Warzone)": 0.0066 };
export const convertSens = (sens: number, from: string, to: string) => (sens * YAW[from]) / YAW[to];
export const cmPer360 = (sens: number, game: string, dpi: number) => (360 / (sens * YAW[game] * dpi)) * 2.54;
