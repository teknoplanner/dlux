// Pure maths for the second batch of tools. Checked by scripts/check-tools.mjs.

// --- Calories (Mifflin-St Jeor) ---
export const ACTIVITY: [string, number, string][] = [
  ["sedentary", 1.2, "Little or no exercise"],
  ["light", 1.375, "Exercise 1-3 days a week"],
  ["moderate", 1.55, "Exercise 3-5 days a week"],
  ["active", 1.725, "Hard exercise 6-7 days a week"],
  ["very", 1.9, "Physical job plus training"],
];
export function bmr(sex: "male" | "female", kg: number, cm: number, age: number) {
  return 10 * kg + 6.25 * cm - 5 * age + (sex === "male" ? 5 : -161);
}

// --- Money ---
export function discount(price: number, pct: number, extraPct = 0) {
  const after = price * (1 - pct / 100) * (1 - extraPct / 100);
  return { final: after, saved: price - after, effectivePct: price ? ((price - after) / price) * 100 : 0 };
}
export function addTax(net: number, ratePct: number) {
  const tax = net * ratePct / 100;
  return { net, tax, gross: net + tax };
}
export function removeTax(gross: number, ratePct: number) {
  const net = gross / (1 + ratePct / 100);
  return { net, tax: gross - net, gross };
}
export function payFromHourly(rate: number, hoursPerWeek: number, weeksPerYear = 52) {
  const year = rate * hoursPerWeek * weeksPerYear;
  return { hour: rate, day: rate * hoursPerWeek / 5, week: rate * hoursPerWeek, month: year / 12, year };
}
export const hourlyFromYear = (year: number, hoursPerWeek: number, weeksPerYear = 52) => year / (hoursPerWeek * weeksPerYear);

// --- Statistics ---
export function parseNumbers(s: string) {
  return (s.match(/-?\d+(?:[.,]\d+)?(?:e-?\d+)?/gi) || []).map((x) => Number(x.replace(",", ".")));
}
export function stats(xs: number[]) {
  if (!xs.length) return null;
  const sorted = [...xs].sort((a, b) => a - b);
  const n = xs.length, sum = xs.reduce((a, b) => a + b, 0), mean = sum / n;
  const mid = Math.floor(n / 2);
  const median = n % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const counts = new Map<number, number>();
  for (const x of xs) counts.set(x, (counts.get(x) || 0) + 1);
  const top = Math.max(...counts.values());
  const mode = top > 1 ? [...counts].filter(([, c]) => c === top).map(([v]) => v).sort((a, b) => a - b) : [];
  const variance = xs.reduce((a, x) => a + (x - mean) ** 2, 0) / n;
  const sampleSd = n > 1 ? Math.sqrt(xs.reduce((a, x) => a + (x - mean) ** 2, 0) / (n - 1)) : 0;
  return { n, sum, mean, median, mode, min: sorted[0], max: sorted[n - 1], range: sorted[n - 1] - sorted[0], sd: Math.sqrt(variance), sampleSd };
}

// --- Fractions ---
export const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export type Frac = [number, number];
export function simplify([n, d]: Frac): Frac | null {
  if (!d || !Number.isInteger(n) || !Number.isInteger(d)) return null;
  const g = gcd(n, d) || 1, s = d < 0 ? -1 : 1;
  return [(s * n) / g, (s * d) / g];
}
export function fracOp(a: Frac, op: "+" | "-" | "×" | "÷", b: Frac): Frac | null {
  const [an, ad] = a, [bn, bd] = b;
  if (op === "+") return simplify([an * bd + bn * ad, ad * bd]);
  if (op === "-") return simplify([an * bd - bn * ad, ad * bd]);
  if (op === "×") return simplify([an * bn, ad * bd]);
  return simplify([an * bd, ad * bn]);
}
export function mixed([n, d]: Frac) {
  const whole = Math.trunc(n / d), rem = Math.abs(n % d);
  return { whole, rem, d };
}

// --- Aspect ratio ---
export function ratioOf(w: number, h: number): [number, number] | null {
  if (!(w > 0 && h > 0) || !Number.isInteger(w) || !Number.isInteger(h)) return null;
  const g = gcd(w, h);
  return [w / g, h / g];
}

// --- Grades ---
export function weightedAverage(rows: { score: number; weight: number }[]) {
  const valid = rows.filter((r) => Number.isFinite(r.score) && r.weight > 0);
  const w = valid.reduce((s, r) => s + r.weight, 0);
  return { avg: w ? valid.reduce((s, r) => s + r.score * r.weight, 0) / w : NaN, weight: w };
}
// Score needed on the final to reach a target, given the current grade and the final's weight (%).
export const finalNeeded = (current: number, target: number, finalWeightPct: number) =>
  (target - current * (1 - finalWeightPct / 100)) / (finalWeightPct / 100);

// --- Pace ---
export function parseDuration(s: string) {
  const parts = s.trim().split(":").map(Number);
  if (!parts.length || parts.some((p) => !Number.isFinite(p) || p < 0)) return NaN;
  return parts.reduce((acc, p) => acc * 60 + p, 0);
}
export function fmtDuration(sec: number) {
  if (!Number.isFinite(sec)) return "";
  const s = Math.round(sec), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? `${h}:${String(m).padStart(2, "0")}` : `${m}`) + `:${String(r).padStart(2, "0")}`;
}
export const KM_PER_MILE = 1.609344;

// --- Number bases ---
export function convertBase(input: string, from: number) {
  const digits = "0123456789abcdefghijklmnopqrstuvwxyz".slice(0, from);
  let t = input.trim().toLowerCase().replace(/[\s_]/g, "");
  const neg = t.startsWith("-");
  if (neg) t = t.slice(1);
  t = t.replace(from === 16 ? /^0x/ : from === 2 ? /^0b/ : from === 8 ? /^0o/ : /^$/, "");
  if (!t || [...t].some((c) => !digits.includes(c))) return null;
  let v = 0n;
  for (const c of t) v = v * BigInt(from) + BigInt(digits.indexOf(c));
  return neg ? -v : v;
}

// --- Text ---
export function slugify(s: string, sep = "-") {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, sep).replace(new RegExp(`^\\${sep}+|\\${sep}+$`, "g"), "");
}
export function dedupeLines(t: string, o: { ignoreCase: boolean; trim: boolean; removeEmpty: boolean; sort: "none" | "az" | "za" }) {
  const seen = new Set<string>();
  let lines = t.split(/\r?\n/);
  const before = lines.length;
  lines = lines.filter((l) => {
    const v = o.trim ? l.trim() : l;
    if (o.removeEmpty && !v) return false;
    const k = o.ignoreCase ? v.toLowerCase() : v;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).map((l) => (o.trim ? l.trim() : l));
  if (o.sort !== "none") lines.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base", numeric: true }) * (o.sort === "az" ? 1 : -1));
  return { text: lines.join("\n"), removed: before - lines.length };
}

const LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum".split(" ");
// Deterministic for a given seed so the page does not change between server and client render.
export function lorem(kind: "paragraphs" | "sentences" | "words", count: number, startClassic = true, seed = 1) {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const word = () => LOREM[Math.floor(rnd() * LOREM.length)];
  const sentence = () => { const n = 6 + Math.floor(rnd() * 9); const w = Array.from({ length: n }, word); if (n > 9) w[Math.floor(n / 2)] += ","; const t = w.join(" "); return t[0].toUpperCase() + t.slice(1) + "."; };
  const classic = "Lorem ipsum dolor sit amet, consectetur adipiscing elit.";
  if (kind === "words") { const w = Array.from({ length: count }, word); if (startClassic) w.splice(0, Math.min(2, count), ...["lorem", "ipsum"].slice(0, Math.min(2, count))); return w.join(" "); }
  const sentences = (n: number, first: boolean) => Array.from({ length: n }, (_, i) => (first && i === 0 && startClassic ? classic : sentence())).join(" ");
  if (kind === "sentences") return sentences(count, true);
  return Array.from({ length: count }, (_, i) => sentences(4 + Math.floor(rnd() * 3), i === 0)).join("\n\n");
}

// --- Teams ---
export function splitTeams<T>(items: T[], teams: number, shuffle: (a: T[]) => T[]) {
  const out: T[][] = Array.from({ length: Math.max(1, teams) }, () => []);
  shuffle([...items]).forEach((x, i) => out[i % out.length].push(x));
  return out;
}

// --- Clock hours ---
export function clockMinutes(t: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m || +m[1] > 23 || +m[2] > 59) return NaN;
  return +m[1] * 60 + +m[2];
}
// Minutes worked between two clock times; an end before the start means the shift ran past midnight.
export function shiftMinutes(start: string, end: string, breakMin = 0) {
  const a = clockMinutes(start), b = clockMinutes(end);
  if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
  return Math.max(0, ((b - a + 1440) % 1440) - breakMin);
}
