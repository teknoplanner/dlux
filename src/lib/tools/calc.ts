// Pure maths behind the free tools. Kept free of React so scripts/check-tools.mjs can test it.

export const round = (n: number, d = 2) => (Number.isFinite(n) ? Math.round(n * 10 ** d) / 10 ** d : NaN);

// --- text ---
export function textStats(t: string) {
  const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  const sentences = (t.match(/[^.!?]+[.!?]+(\s|$)/g) || []).length || (t.trim() ? 1 : 0);
  const paragraphs = t.split(/\n\s*\n/).filter((p) => p.trim()).length;
  return {
    words,
    chars: [...t].length,
    charsNoSpaces: [...t.replace(/\s/g, "")].length,
    sentences: t.trim() ? sentences : 0,
    paragraphs,
    readingMin: words / 238, // average adult silent reading speed (Brysbaert 2019)
    speakingMin: words / 140,
  };
}

const small = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "in", "nor", "of", "on", "or", "the", "to", "up", "via", "with"]);
export function convertCase(t: string, mode: string): string {
  switch (mode) {
    case "upper": return t.toUpperCase();
    case "lower": return t.toLowerCase();
    case "sentence": return t.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase());
    case "title":
      return t.toLowerCase().replace(/\p{L}[\p{L}'’]*/gu, (w, i: number) => (i > 0 && small.has(w) ? w : w[0].toUpperCase() + w.slice(1)));
    case "capitalized": return t.toLowerCase().replace(/\p{L}[\p{L}'’]*/gu, (w) => w[0].toUpperCase() + w.slice(1));
    case "alternating": { let k = 0; return [...t].map((c) => (/\p{L}/u.test(c) ? (k++ % 2 ? c.toUpperCase() : c.toLowerCase()) : c)).join(""); }
    case "inverse": return [...t].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("");
    case "snake": return words(t).join("_").toLowerCase();
    case "kebab": return words(t).join("-").toLowerCase();
    case "camel": return words(t).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())).join("");
    default: return t;
  }
}
const words = (t: string) => t.replace(/([a-z])([A-Z])/g, "$1 $2").split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// --- percentages ---
export const pctOf = (p: number, x: number) => (p / 100) * x;
export const whatPct = (x: number, y: number) => (x / y) * 100;
export const pctChange = (from: number, to: number) => ((to - from) / Math.abs(from)) * 100;

// --- dates ---
export function ageOn(birth: Date, on: Date) {
  let y = on.getFullYear() - birth.getFullYear();
  let m = on.getMonth() - birth.getMonth();
  let d = on.getDate() - birth.getDate();
  if (d < 0) { m--; d += new Date(on.getFullYear(), on.getMonth(), 0).getDate(); }
  if (m < 0) { y--; m += 12; }
  const days = Math.round((Date.UTC(on.getFullYear(), on.getMonth(), on.getDate()) - Date.UTC(birth.getFullYear(), birth.getMonth(), birth.getDate())) / 864e5);
  return { years: y, months: m, days: d, totalDays: days, totalWeeks: Math.floor(days / 7) };
}
export function daysBetween(a: Date, b: Date, includeEnd = false) {
  const n = Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  return n + (includeEnd ? Math.sign(n || 1) : 0);
}
export function businessDays(a: Date, b: Date) {
  const [s, e] = a <= b ? [a, b] : [b, a];
  let n = 0;
  for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) if (d.getDay() % 6 !== 0) n++;
  return n;
}

// --- health ---
export const bmi = (kg: number, m: number) => kg / (m * m);
export function bmiClass(b: number) {
  if (b < 18.5) return "Underweight";
  if (b < 25) return "Healthy weight";
  if (b < 30) return "Overweight";
  return "Obesity";
}

// --- money ---
export function loanPayment(principal: number, annualRatePct: number, months: number) {
  const r = annualRatePct / 100 / 12;
  return r === 0 ? principal / months : (principal * r) / (1 - (1 + r) ** -months);
}
export function compound(principal: number, annualRatePct: number, years: number, perYear: number, monthlyAdd = 0) {
  const rows: { year: number; balance: number; contributed: number }[] = [];
  let bal = principal, contributed = principal;
  const r = annualRatePct / 100;
  for (let y = 1; y <= years; y++) {
    for (let k = 0; k < 12; k++) {
      bal += monthlyAdd; contributed += monthlyAdd;
      // compound at each period boundary inside the year
      if (perYear >= 12) bal *= (1 + r / perYear) ** (perYear / 12);
      else if (((k + 1) * perYear) % 12 === 0) bal *= 1 + r / perYear;
    }
    rows.push({ year: y, balance: bal, contributed });
  }
  return rows;
}
export const tip = (bill: number, pct: number, people: number) => {
  const t = (bill * pct) / 100;
  return { tip: t, total: bill + t, each: (bill + t) / Math.max(1, people) };
};

// --- colors ---
export function hexToRgb(hex: string): [number, number, number] | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}
export const rgbToHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, round(l * 100, 0)];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [round(h * 60, 0), round(s * 100, 0), round(l * 100, 0)];
}
// WCAG relative luminance contrast ratio
export function contrast(a: [number, number, number], b: [number, number, number]) {
  const lum = ([r, g, bl]: number[]) => {
    const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bl);
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

// --- units (factor to the base unit) ---
export const UNITS: Record<string, Record<string, number>> = {
  Length: { Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000, Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344 },
  Weight: { Milligram: 1e-6, Gram: 0.001, Kilogram: 1, "Metric ton": 1000, Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318 },
  Volume: { Milliliter: 0.001, Liter: 1, "Cubic meter": 1000, "Teaspoon (US)": 0.00492892, "Tablespoon (US)": 0.0147868, "Cup (US)": 0.236588, "Fluid ounce (US)": 0.0295735, "Gallon (US)": 3.785411784, "Gallon (UK)": 4.54609 },
  Area: { "Square meter": 1, "Square kilometer": 1e6, Hectare: 1e4, "Square foot": 0.09290304, "Square yard": 0.83612736, Acre: 4046.8564224, "Square mile": 2589988.110336 },
  Speed: { "Meters per second": 1, "Kilometers per hour": 1 / 3.6, "Miles per hour": 0.44704, Knot: 0.514444 },
  Data: { Byte: 1, Kilobyte: 1e3, Megabyte: 1e6, Gigabyte: 1e9, Terabyte: 1e12, Kibibyte: 1024, Mebibyte: 1048576, Gibibyte: 1073741824 },
};
export function convertTemp(v: number, from: string, to: string) {
  const c = from === "Celsius" ? v : from === "Fahrenheit" ? ((v - 32) * 5) / 9 : v - 273.15;
  return to === "Celsius" ? c : to === "Fahrenheit" ? (c * 9) / 5 + 32 : c + 273.15;
}
export const convertUnit = (v: number, group: string, from: string, to: string) =>
  group === "Temperature" ? convertTemp(v, from, to) : (v * UNITS[group][from]) / UNITS[group][to];

// --- random (crypto when available) ---
export function randInt(min: number, max: number) {
  const span = max - min + 1;
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const lim = Math.floor(2 ** 32 / span) * span; // rejection sampling avoids modulo bias
    const a = new Uint32Array(1);
    do crypto.getRandomValues(a); while (a[0] >= lim);
    return min + (a[0] % span);
  }
  return min + Math.floor(Math.random() * span);
}
export function password(len: number, sets: { lower: boolean; upper: boolean; digits: boolean; symbols: boolean }, noLookalike = false) {
  const pools = [
    sets.lower && "abcdefghijkmnopqrstuvwxyz" + (noLookalike ? "" : "l"),
    sets.upper && "ABCDEFGHJKLMNPQRSTUVWXYZ" + (noLookalike ? "" : "IO"),
    sets.digits && "23456789" + (noLookalike ? "" : "01"),
    sets.symbols && "!@#$%^&*()-_=+[]{};:,.?",
  ].filter(Boolean) as string[];
  if (!pools.length) return "";
  const all = pools.join("");
  // one from each chosen set, then shuffle, so every set is guaranteed to appear
  const out = pools.map((p) => p[randInt(0, p.length - 1)]);
  while (out.length < len) out.push(all[randInt(0, all.length - 1)]);
  for (let i = out.length - 1; i > 0; i--) { const j = randInt(0, i); [out[i], out[j]] = [out[j], out[i]]; }
  return out.slice(0, len).join("");
}
export const entropyBits = (len: number, poolSize: number) => len * Math.log2(poolSize || 1);

// --- Free Fire sensitivity: a starting point, not a guarantee ---
export interface FfInput { ramGb: number; hz: number; screenIn: number; style: "rush" | "balanced" | "sniper"; fingers: 2 | 3 | 4; scaleMax: 100 | 200 }
export function ffSensitivity(i: FfInput) {
  // Base values on a 0-100 scale, the middle of what most published guides recommend.
  let g = 92, rd = 86, x2 = 80, x4 = 70, sn = 42, fl = 70;
  const perf = i.ramGb <= 3 ? 4 : i.ramGb <= 4 ? 2 : i.ramGb >= 8 ? -2 : 0; // laggy phones need faster camera to keep up
  const hz = i.hz >= 120 ? -3 : i.hz >= 90 ? -1 : 0; // smoother frames make the same value feel faster
  const screen = i.screenIn >= 7 ? 6 : i.screenIn >= 6.7 ? 2 : i.screenIn <= 6.1 ? -2 : 0; // longer swipes on big screens
  const style = i.style === "rush" ? 4 : i.style === "sniper" ? -6 : 0;
  const fingers = i.fingers >= 4 ? -2 : i.fingers === 2 ? 2 : 0;
  const adj = perf + hz + screen + fingers;
  g += adj + style; rd += adj + style; x2 += adj + style / 2; x4 += adj; sn += adj + (i.style === "sniper" ? 6 : 0); fl += adj / 2;
  const k = i.scaleMax / 100;
  const clamp = (v: number) => Math.round(Math.max(0, Math.min(100, v)) * k);
  return { general: clamp(g), redDot: clamp(rd), scope2x: clamp(x2), scope4x: clamp(x4), sniper: clamp(sn), freeLook: clamp(fl) };
}

// --- typing ---
export function typingResult(target: string, typed: string, ms: number) {
  let correct = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === target[i]) correct++;
  const minutes = ms / 60000;
  return { wpm: minutes > 0 ? correct / 5 / minutes : 0, accuracy: typed.length ? (correct / typed.length) * 100 : 100 };
}

// --- GPA (4.0 scale) ---
export const GRADE_POINTS: Record<string, number> = { "A+": 4, A: 4, "A-": 3.7, "B+": 3.3, B: 3, "B-": 2.7, "C+": 2.3, C: 2, "C-": 1.7, "D+": 1.3, D: 1, F: 0 };
export function gpa(rows: { grade: string; credits: number }[]) {
  const valid = rows.filter((r) => r.credits > 0 && r.grade in GRADE_POINTS);
  const cr = valid.reduce((s, r) => s + r.credits, 0);
  return cr ? valid.reduce((s, r) => s + GRADE_POINTS[r.grade] * r.credits, 0) / cr : 0;
}

// --- Roman numerals ---
const ROMAN: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export function toRoman(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return "";
  let s = "";
  for (const [v, r] of ROMAN) while (n >= v) { s += r; n -= v; }
  return s;
}
export function fromRoman(s: string) {
  const t = s.trim().toUpperCase();
  if (!/^[MDCLXVI]+$/.test(t)) return NaN;
  const val: Record<string, number> = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  let n = 0;
  for (let i = 0; i < t.length; i++) n += val[t[i]] < (val[t[i + 1]] || 0) ? -val[t[i]] : val[t[i]];
  return toRoman(n) === t ? n : NaN; // reject non-canonical forms like IIII
}
