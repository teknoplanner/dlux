// Pure maths for the fourth batch of tools. Checked by scripts/check-tools.mjs.

// --- Time ---
export function to24(h12: number, m: number, pm: boolean) { return ((h12 % 12) + (pm ? 12 : 0)) * 60 + m; }
export function militaryToCivil(hhmm: string) {
  const m = /^(\d{1,2}):?(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = +m[1], min = +m[2];
  if (h > 24 || min > 59 || (h === 24 && min > 0)) return null;
  const hh = h % 24;
  return `${hh % 12 || 12}:${String(min).padStart(2, "0")} ${hh < 12 ? "AM" : "PM"}`;
}
// Sum of signed h:m:s durations, e.g. ["+1:30", "-0:45"].
export function sumTimes(items: { sign: 1 | -1; h: number; m: number; s: number }[]) {
  return items.reduce((a, x) => a + x.sign * (x.h * 3600 + x.m * 60 + x.s), 0);
}
export function hms(total: number) {
  const neg = total < 0, t = Math.abs(Math.round(total));
  return { neg, h: Math.floor(t / 3600), m: Math.floor((t % 3600) / 60), s: t % 60 };
}
// ISO 8601 week number (weeks start Monday, week 1 holds the first Thursday).
export function isoWeek(d: Date) {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return { year: y, week: w };
}
export function weeksInYear(y: number) { return isoWeek(new Date(y, 11, 28)).week; }

// --- Money and home ---
export const electricityCost = (watts: number, hoursPerDay: number, pricePerKwh: number) => {
  const kwhDay = (watts * hoursPerDay) / 1000;
  return { kwhDay, day: kwhDay * pricePerKwh, month: kwhDay * pricePerKwh * 30.42, year: kwhDay * pricePerKwh * 365 };
};
// Distance in km or miles; economy as L/100km, km/L or mpg (US).
export function fuelCost(distance: number, economy: number, unit: "l100" | "kml" | "mpg", price: number) {
  const fuel = unit === "l100" ? (distance * economy) / 100 : unit === "kml" ? distance / economy : distance / economy;
  return { fuel, cost: fuel * price };
}
export const unitPrice = (price: number, qty: number) => (qty > 0 ? price / qty : NaN);

// --- Health ---
// Calendar method: ovulation about 14 days before the next period.
export function ovulation(lmp: Date, cycle = 28) {
  const add = (n: number) => { const d = new Date(lmp); d.setDate(d.getDate() + n); return d; };
  const ov = cycle - 14;
  return { ovulation: add(ov), fertileStart: add(ov - 5), fertileEnd: add(ov + 1), nextPeriod: add(cycle) };
}
// Grams of protein, fat and carbs from calories; protein by body weight, fat by share of calories.
export function macros(kcal: number, kg: number, proteinPerKg: number, fatPct: number) {
  const protein = kg * proteinPerKg, fat = (kcal * fatPct) / 100 / 9, carbs = Math.max(0, (kcal - protein * 4 - fat * 9) / 4);
  return { protein, fat, carbs };
}
// Ideal body weight formulas in kg; height in cm. Based on inches over 5 ft.
export function idealWeight(sex: "male" | "female", cm: number) {
  const inch = Math.max(0, cm / 2.54 - 60), m = sex === "male";
  return {
    devine: (m ? 50 : 45.5) + 2.3 * inch,
    robinson: (m ? 52 : 49) + (m ? 1.9 : 1.7) * inch,
    miller: (m ? 56.2 : 53.1) + (m ? 1.41 : 1.36) * inch,
    hamwi: (m ? 48 : 45.5) + (m ? 2.7 : 2.2) * inch,
    bmiRange: [18.5 * (cm / 100) ** 2, 24.9 * (cm / 100) ** 2] as [number, number],
  };
}
export const oneRepMax = (w: number, reps: number) => ({ epley: reps === 1 ? w : w * (1 + reps / 30), brzycki: reps >= 37 ? NaN : (w * 36) / (37 - reps) });
// Karvonen method zones from max and resting heart rate.
export function hrZones(age: number, resting: number) {
  const max = 220 - age, reserve = max - resting;
  return { max, zones: [[50, 60], [60, 70], [70, 80], [80, 90], [90, 100]].map(([a, b]) => [Math.round(resting + (reserve * a) / 100), Math.round(resting + (reserve * b) / 100)] as [number, number]) };
}

// --- Text and code ---
export const textToBinary = (t: string, sep = " ") => [...new TextEncoder().encode(t)].map((b) => b.toString(2).padStart(8, "0")).join(sep);
export function binaryToText(b: string) {
  const bits = b.replace(/[^01]/g, "");
  if (!bits.length || bits.length % 8) return null;
  const bytes = new Uint8Array(bits.match(/.{8}/g)!.map((x) => parseInt(x, 2)));
  try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { return null; }
}

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion", "quadrillion"];
function under1000(n: number) {
  const h = Math.floor(n / 100), r = n % 100, out: string[] = [];
  if (h) out.push(`${ONES[h]} hundred`);
  if (r) out.push(r < 20 ? ONES[r] : TENS[Math.floor(r / 10)] + (r % 10 ? `-${ONES[r % 10]}` : ""));
  return out.join(" and ");
}
// English words for an integer string up to 10^18 (BigInt keeps it exact).
export function numberToWords(input: string) {
  const s = input.replace(/[,\s_]/g, "");
  if (!/^-?\d+$/.test(s)) return null;
  let n = BigInt(s); const neg = n < 0n; if (neg) n = -n;
  if (n >= 10n ** 18n) return null;
  if (n === 0n) return "zero";
  const parts: string[] = [];
  for (let i = 0; n > 0n; i++, n /= 1000n) { const c = Number(n % 1000n); if (c) parts.unshift(under1000(c) + (SCALES[i] ? ` ${SCALES[i]}` : "")); }
  return (neg ? "minus " : "") + parts.join(" ");
}
export function checkWords(input: string) {
  const [i, d = ""] = input.replace(/[,\s]/g, "").split(".");
  const w = numberToWords(i || "0"); if (w === null) return null;
  const cents = Math.round(Number(`0.${d || "0"}`) * 100);
  return `${w[0].toUpperCase()}${w.slice(1)} and ${String(cents).padStart(2, "0")}/100`;
}

// RFC 4180 CSV: quoted fields, escaped quotes, newlines inside quotes.
export function parseCsv(t: string, delim = ",") {
  const rows: string[][] = []; let row: string[] = [], f = "", q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"' && f === "") q = true;
    else if (c === delim) { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && t[i + 1] === "\n") i++; row.push(f); rows.push(row); row = []; f = ""; }
    else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.some((x) => x !== ""));
}
export function csvToJson(t: string, delim = ",", typed = true) {
  const [head, ...rows] = parseCsv(t, delim);
  if (!head) return [];
  const conv = (v: string) => !typed ? v : v === "" ? null : /^-?\d+(\.\d+)?$/.test(v) && !/^-?0\d/.test(v) ? Number(v) : v === "true" ? true : v === "false" ? false : v;
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h.trim() || `column${i + 1}`, conv(r[i] ?? "")])));
}

export function decodeJwt(token: string) {
  const parts = token.trim().split(".");
  if (parts.length < 2) return null;
  const dec = (p: string) => { const b = p.replace(/-/g, "+").replace(/_/g, "/"); const bin = atob(b + "=".repeat((4 - (b.length % 4)) % 4)); return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))); };
  try { return { header: dec(parts[0]), payload: dec(parts[1]), signed: !!parts[2] }; } catch { return null; }
}

// Unicode "fonts": map A-Z, a-z, 0-9 to a styled block. Missing letters fall back to the plain one.
const STYLES: Record<string, [number, number, number | null, Record<string, string>?]> = {
  Bold: [0x1d400, 0x1d41a, 0x1d7ce], Italic: [0x1d434, 0x1d44e, null, { h: "ℎ" }], "Bold italic": [0x1d468, 0x1d482, null],
  Script: [0x1d49c, 0x1d4b6, null, { B: "ℬ", E: "ℰ", F: "ℱ", H: "ℋ", I: "ℐ", L: "ℒ", M: "ℳ", R: "ℛ", e: "ℯ", g: "ℊ", o: "ℴ" }],
  "Bold script": [0x1d4d0, 0x1d4ea, null], Fraktur: [0x1d504, 0x1d51e, null, { C: "ℭ", H: "ℌ", I: "ℑ", R: "ℜ", Z: "ℨ" }],
  "Double-struck": [0x1d538, 0x1d552, 0x1d7d8, { C: "ℂ", H: "ℍ", N: "ℕ", P: "ℙ", Q: "ℚ", R: "ℝ", Z: "ℤ" }],
  "Sans bold": [0x1d5d4, 0x1d5ee, 0x1d7ec], Monospace: [0x1d670, 0x1d68a, 0x1d7f6],
};
export const FANCY_STYLES = [...Object.keys(STYLES), "Circled", "Small caps", "Upside down", "Strikethrough"];
const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const FLIP: Record<string, string> = { a: "ɐ", b: "q", c: "ɔ", d: "p", e: "ǝ", f: "ɟ", g: "ƃ", h: "ɥ", i: "ᴉ", j: "ɾ", k: "ʞ", l: "l", m: "ɯ", n: "u", o: "o", p: "d", q: "b", r: "ɹ", s: "s", t: "ʇ", u: "n", v: "ʌ", w: "ʍ", x: "x", y: "ʎ", z: "z", ".": "˙", ",": "'", "?": "¿", "!": "¡", "'": ",", "(": ")", ")": "(", "6": "9", "9": "6" };
export function fancy(t: string, style: string) {
  if (style === "Strikethrough") return [...t].map((c) => (c === " " ? c : c + "̶")).join("");
  if (style === "Upside down") return [...t.toLowerCase()].reverse().map((c) => FLIP[c] ?? c).join("");
  return [...t].map((c) => {
    const code = c.charCodeAt(0), up = c >= "A" && c <= "Z", lo = c >= "a" && c <= "z", dg = c >= "0" && c <= "9";
    if (style === "Circled") return up ? String.fromCodePoint(0x24b6 + code - 65) : lo ? String.fromCodePoint(0x24d0 + code - 97) : dg ? (c === "0" ? "⓪" : String.fromCodePoint(0x2460 + code - 49)) : c;
    if (style === "Small caps") return lo || up ? SMALL[c.toLowerCase().charCodeAt(0) - 97] : c;
    const s = STYLES[style]; if (!s) return c;
    if (s[3]?.[c]) return s[3][c];
    if (up) return String.fromCodePoint(s[0] + code - 65);
    if (lo) return String.fromCodePoint(s[1] + code - 97);
    if (dg && s[2]) return String.fromCodePoint(s[2] + code - 48);
    return c;
  }).join("");
}
