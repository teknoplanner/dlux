// Pure logic for tool batch x1 (live data tools). No DOM here: scripts/check-tools-x1.mjs runs it in Node.

// ---- Dates ----
export const isoDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** "2026-12-25" as local midnight; null when it is not a real date. */
export function fromIso(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  d.setFullYear(+m[1]);
  return isoDay(d) === s ? d : null;
}
export const daysUntil = (d: Date, now: Date) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
/** Milliseconds as "2 d 03:04:05" (days only when needed). */
export function countdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400), p = (n: number) => String(n).padStart(2, "0");
  return `${d ? `${d} d ` : ""}${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

// ---- Prayer times ----
export const PRAYERS = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as const;
export type Prayer = (typeof PRAYERS)[number];
/** The next prayer after now from days sorted by date. Sunrise is shown in tables but is not a prayer. */
export function nextPrayer(days: { timings: Record<string, string> }[], now: number) {
  for (const d of days) for (const p of PRAYERS) {
    const t = Date.parse(d.timings[p]);
    if (p !== "Sunrise" && t > now) return { name: p, at: t };
  }
  return null;
}

// ---- Hijri (Umm al-Qura) ----
export const HIJRI_MONTHS = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Thani", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Shaban", "Ramadan", "Shawwal", "Dhu al-Qadah", "Dhu al-Hijjah"];
export type Hijri = { y: number; m: number; d: number };
const hijriFmt = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { year: "numeric", month: "numeric", day: "numeric", timeZone: "UTC" });
const utcHijri = (t: number): Hijri => {
  const p = Object.fromEntries(hijriFmt.formatToParts(t).map((x) => [x.type, parseInt(x.value)]));
  return { y: p.year, m: p.month, d: p.day };
};
export const toHijri = (d: Date): Hijri => utcHijri(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
/** Gregorian date (local midnight) for a Hijri date; null when that month has no such day or the year is outside the Umm al-Qura tables. */
export function fromHijri(h: Hijri): Date | null {
  if (![h.y, h.m, h.d].every(Number.isInteger) || h.y < 1300 || h.y > 1600 || h.m < 1 || h.m > 12 || h.d < 1 || h.d > 30) return null;
  // Mean-length estimate from 1 Muharram 1 AH, then a short walk to the exact day.
  const guess = Date.UTC(622, 6, 19) + Math.round((h.y - 1) * 354.36707 + (h.m - 1) * 29.530589 + h.d - 1) * 864e5;
  for (let i = -4; i <= 4; i++) {
    const t = guess + i * 864e5, g = utcHijri(t);
    if (g.y === h.y && g.m === h.m && g.d === h.d) { const u = new Date(t); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); }
  }
  return null;
}
export const hijriText = (h: Hijri) => `${h.d} ${HIJRI_MONTHS[h.m - 1]} ${h.y} AH`;
export const HIJRI_EVENTS: [string, number, number][] = [
  ["Islamic New Year", 1, 1], ["Ashura", 1, 10], ["Mawlid (Sunni date)", 3, 12], ["Isra and Miraj", 7, 27], ["First day of Ramadan", 9, 1], ["27th of Ramadan", 9, 27], ["Eid al-Fitr", 10, 1], ["Day of Arafah", 12, 9], ["Eid al-Adha", 12, 10],
];

// ---- Gold and silver ----
export const TROY = 31.1034768; // grams
export const GRAMS: Record<string, number> = { g: 1, ozt: TROY, dwt: TROY / 20, tola: 11.6638038 };
/** Melt value from the spot price per troy ounce. */
export const metalValue = (spotOz: number, weight: number, unit: string, fineness: number) => (spotOz / TROY) * weight * (GRAMS[unit] ?? NaN) * fineness;

// ---- Series ----
export function seriesStats(v: number[]) {
  if (!v.length) return null;
  const first = v[0], last = v[v.length - 1];
  return { low: Math.min(...v), high: Math.max(...v), avg: v.reduce((a, b) => a + b, 0) / v.length, first, last, changePct: first ? (last / first - 1) * 100 : 0 };
}
/** Round tick values covering lo..hi. */
export function ticks(lo: number, hi: number, n = 4) {
  if (!(hi > lo)) { const pad = Math.abs(lo) * 0.01 || 1; lo -= pad; hi += pad; }
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s >= raw)!;
  const out: number[] = [];
  for (let i = Math.floor(lo / step + 1e-9); i <= Math.ceil(hi / step - 1e-9); i++) out.push(+(i * step).toPrecision(12));
  return out;
}

// ---- VIN ----
const VIN_VAL: Record<string, number> = Object.fromEntries([..."ABCDEFGH"].map((c, i) => [c, i + 1]).concat([..."JKLMN"].map((c, i) => [c, i + 1]), [["P", 7], ["R", 9]], [..."STUVWXYZ"].map((c, i) => [c, i + 2]), [..."0123456789"].map((c, i) => [c, i])));
const VIN_WT = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
export const cleanVin = (s: string) => s.toUpperCase().replace(/[\s-]/g, "");
export function vinCheck(vin: string): { error: string } | { error: ""; expected: string; actual: string; ok: boolean } {
  if (vin.length !== 17) return { error: `A VIN has 17 characters. This one has ${vin.length}.` };
  const bad = [...vin].find((c) => !(c in VIN_VAL));
  if (bad) return { error: "IOQ".includes(bad) ? `The letter ${bad} is never used in a VIN. It is probably a ${bad === "I" ? "1" : "0"}.` : `“${bad}” is not allowed in a VIN. Use only letters and digits.` };
  const r = [...vin].reduce((a, c, i) => a + VIN_VAL[c] * VIN_WT[i], 0) % 11, expected = r === 10 ? "X" : String(r);
  return { error: "", expected, actual: vin[8], ok: vin[8] === expected };
}

// ---- Domains ----
/** Host name from a domain, URL or email address, in ASCII form; null when it is not one. */
export function hostOf(s: string): string | null {
  const t = s.trim().replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/^[^/@]*@/, "");
  try {
    const h = new URL(`https://${t}`).hostname.replace(/\.$/, "");
    return h.length <= 253 && /^(?:[a-z0-9_](?:[a-z0-9_-]{0,61}[a-z0-9_])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/.test(h) ? h : null;
  } catch { return null; }
}
/** Registered part of a host. shortcut: knows only the common two-part endings such as co.uk, use the Public Suffix List if others matter. */
export function registrable(host: string) {
  const p = host.split(".");
  const two = p.length > 2 && p[p.length - 1].length === 2 && /^(co|com|net|org|gov|edu|ac|or|go|ne|gob|web|sch|mil|my|biz|desa|ltd|plc|me|id|in|firm|gen|ind|nom)$/.test(p[p.length - 2]);
  return p.slice(two ? -3 : -2).join(".");
}
type VEntity = { roles?: string[]; vcardArray?: [string, [string, unknown, string, unknown][]]; handle?: string; entities?: VEntity[] };
export type Rdap = { ldhName?: string; status?: string[]; events?: { eventAction: string; eventDate: string }[]; entities?: VEntity[]; nameservers?: { ldhName?: string }[] };
export function readRdap(r: Rdap) {
  const ev = (a: string) => { const t = Date.parse(r.events?.find((e) => e.eventAction === a)?.eventDate ?? ""); return Number.isNaN(t) ? null : new Date(t); };
  const reg = r.entities?.find((e) => e.roles?.includes("registrar")), fn = reg?.vcardArray?.[1]?.find((x) => x[0] === "fn")?.[3];
  return {
    created: ev("registration"), expires: ev("expiration"), changed: ev("last changed"),
    registrar: (typeof fn === "string" && fn) || reg?.handle || "",
    ns: [...new Set((r.nameservers ?? []).map((n) => (n.ldhName ?? "").toLowerCase().replace(/\.$/, "")).filter(Boolean))], status: r.status ?? [],
  };
}
/** Full years, months and days between two dates, UTC. A start on the 31st counts from the last day of shorter months. */
export function ageYmd(a: Date, b: Date) {
  const add = (n: number) => { const y = a.getUTCFullYear(), m = a.getUTCMonth() + n; return Date.UTC(y, m, Math.min(a.getUTCDate(), new Date(Date.UTC(y, m + 1, 0)).getUTCDate())); };
  const end = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  let n = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth();
  if (add(n) > end) n--;
  return n < 0 ? { y: 0, m: 0, d: 0 } : { y: Math.floor(n / 12), m: n % 12, d: Math.round((end - add(n)) / 864e5) };
}
export const DNS_TYPES = { A: 1, AAAA: 28, MX: 15, TXT: 16, NS: 2, CNAME: 5, SOA: 6 } as const;
/** TXT records can arrive as several quoted chunks that belong together. */
export const cleanTxt = (s: string) => (/^".*"$/.test(s) ? s.slice(1, -1).replace(/"\s*"/g, "").replace(/\\"/g, '"') : s);
export const ttlText = (s: number) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : s < 86400 ? `${+(s / 3600).toFixed(1)} h` : `${+(s / 86400).toFixed(1)} d`);

// ---- Leaked passwords ----
/** Count for a 35-character hash suffix in a Pwned Passwords range response. */
export function leakCount(body: string, suffix: string) {
  for (const l of body.split("\n")) { const [s, n] = l.trim().split(":"); if (s.toUpperCase() === suffix.toUpperCase()) return parseInt(n) || 0; }
  return 0;
}

// ---- ISS ----
type V3 = [number, number, number];
export type Fix = { lat: number; lon: number; t: number }; // t in seconds
const R = Math.PI / 180, SPIN = 360 / 86164.0905, MU = 398600.4418, EARTH = 6371;
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const n = Math.hypot(...a); return [a[0] / n, a[1] / n, a[2] / n]; };
const vec = (lat: number, lon: number): V3 => [Math.cos(lat * R) * Math.cos(lon * R), Math.cos(lat * R) * Math.sin(lon * R), Math.sin(lat * R)];
export const wrapLon = (l: number) => ((((l + 180) % 360) + 360) % 360) - 180;
/** Circular-orbit prediction from two fixes a few seconds apart: rotates the last fix in its orbital plane while the Earth turns below. */
export function orbit(a: Fix, b: Fix, altKm: number) {
  const p = vec(b.lat, b.lon), n = unit(cross(vec(a.lat, a.lon + SPIN * (a.t - b.t)), p)), q = cross(n, p);
  const w = Math.sqrt(MU / (EARTH + 7 + altKm) ** 3); // rad per second
  const drift = -5 / 86400; // the orbital plane turns about 5 degrees west a day
  return (t: number): { lat: number; lon: number } => {
    const dt = t - b.t, c = Math.cos(w * dt), s = Math.sin(w * dt), v = [0, 1, 2].map((i) => p[i] * c + q[i] * s);
    return { lat: Math.asin(Math.max(-1, Math.min(1, v[2]))) / R, lon: wrapLon(Math.atan2(v[1], v[0]) / R + (drift - SPIN) * dt) };
  };
}
/** Ground distance in km at which the station sits at a given height above the horizon. */
export const reachKm = (altKm: number, elevDeg: number) => { const e = elevDeg * R; return EARTH * (Math.acos((EARTH * Math.cos(e)) / (EARTH + altKm)) - e); };

// ---- Aurora ----
// Real field minus tilted dipole, in tenths of a degree, traced along IGRF-14 field lines (2026).
// Rows: geographic latitude in CGM_ROWS. Columns: longitude from -180 in steps of 15.
const CGM_ROWS = [80, 70, 60, 50, 40, 30, -30, -40, -50, -60, -70, -80];
const CGM = [
  [26, 22, 18, 15, 12, 7, -6, -30, -30, -24, -17, -9, 0, 10, 21, 30, 38, 45, 48, 48, 46, 42, 37, 32],
  [9, 3, 0, 0, 0, -1, -8, -20, -32, -39, -40, -33, -22, -7, 10, 26, 40, 50, 55, 54, 48, 39, 28, 17],
  [-5, -10, -10, -7, -1, 2, -1, -14, -32, -48, -55, -52, -40, -21, 1, 22, 39, 52, 58, 56, 47, 33, 18, 4],
  [-14, -17, -16, -10, -2, 5, 3, -11, -36, -62, -78, -78, -63, -38, -10, 16, 36, 49, 56, 54, 44, 27, 9, -5],
  [-15, -16, -15, -10, -2, 6, 7, -10, -44, -85, -116, -121, -99, -63, -24, 8, 30, 43, 50, 50, 40, 22, 3, -10],
  [-10, -9, -10, -9, -3, 6, 10, -7, -52, -120, -187, -207, -164, -103, -44, -2, 22, 34, 41, 44, 36, 17, -2, -11],
  [-23, -18, -15, -11, -6, 6, 23, 26, -6, -53, -92, -113, -115, -100, -74, -51, -37, -31, -26, -21, -20, -25, -29, -28],
  [-29, -22, -15, -8, 1, 14, 29, 31, 9, -27, -59, -78, -80, -68, -51, -38, -32, -32, -33, -33, -34, -37, -38, -35],
  [-32, -23, -13, -3, 9, 23, 36, 38, 25, 1, -22, -35, -36, -29, -20, -16, -18, -26, -35, -43, -48, -49, -47, -41],
  [-33, -21, -8, 4, 17, 31, 41, 45, 39, 27, 15, 8, 7, 10, 13, 12, 4, -10, -29, -47, -59, -61, -55, -45],
  [-25, -11, 2, 14, 26, 37, 45, 50, 50, 48, 45, 43, 43, 44, 44, 41, 33, 19, -4, -35, -66, -69, -55, -40],
  [12, 18, 25, 32, 39, 46, 51, 55, 58, 61, 63, 64, 66, 67, 69, 69, 69, 68, 67, 65, 36, 14, 6, 7],
];
/** Corrected geomagnetic latitude. shortcut: interpolated from a 10 by 15 degree grid, good to about 1 degree outside the tropics. */
export function magLat(lat: number, lon: number) {
  const pole = vec(80.83, -72.8), v = vec(lat, lon), dipole = Math.asin(Math.max(-1, Math.min(1, pole[0] * v[0] + pole[1] * v[1] + pole[2] * v[2]))) / R;
  const a = Math.min(80, Math.max(30, Math.abs(lat))), s = lat < 0 ? -1 : 1, lo = Math.min(70, Math.floor(a / 10) * 10), fy = (a - lo) / 10;
  const x = (wrapLon(lon) + 180) / 15, c = Math.floor(x), fx = x - c, at = (la: number) => { const r = CGM[CGM_ROWS.indexOf(la * s)]; return r[c % 24] * (1 - fx) + r[(c + 1) % 24] * fx; };
  return dipole + ((at(lo) * (1 - fy) + at(lo + 10) * fy) / 10) * Math.min(1, Math.abs(lat) / 30);
}
/** Magnetic latitude of the equatorward edge of the auroral oval, from NOAA's Kp table (66.5 at Kp 0, 48.1 at Kp 9). */
export const ovalEdge = (kp: number) => 66.5 - (18.4 * Math.max(0, Math.min(9, kp))) / 9;
export function auroraChance(mlat: number, kp: number) {
  const m = Math.abs(mlat) - ovalEdge(kp);
  return m >= 1 ? { level: 3, label: "Good", text: "The auroral oval reaches your latitude. With a dark, clear sky it can appear overhead." }
    : m >= -3 ? { level: 2, label: "Possible", text: "You are near the edge of the oval. Look toward the pole, low to mid sky." }
      : m >= -8 ? { level: 1, label: "Slim", text: "Only a glow low on the horizon is likely, and a camera may see it before you do." }
        : { level: 0, label: "Very unlikely", text: "The oval is too far away at this activity level." };
}
/** Smallest whole Kp that gives at least the "possible" level; null when even Kp 9 is not enough. */
export const kpNeeded = (mlat: number) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((k) => auroraChance(mlat, k).level >= 2) ?? null;
export const kpLabel = (kp: number) => (kp >= 8.67 ? "Extreme storm (G5)" : kp >= 7.67 ? "Severe storm (G4)" : kp >= 6.67 ? "Strong storm (G3)" : kp >= 5.67 ? "Moderate storm (G2)" : kp >= 4.67 ? "Minor storm (G1)" : kp >= 3.67 ? "Active" : kp >= 2.67 ? "Unsettled" : "Quiet");

// ---- Barcodes and books ----
/** Error text for a retail barcode, or "" when the length and check digit are right. */
export function barcodeError(code: string) {
  if (!/^\d+$/.test(code)) return "Type the digits only, without letters.";
  if (![8, 12, 13, 14].includes(code.length)) return `Food barcodes have 8, 12, 13 or 14 digits. This one has ${code.length}.`;
  const d = [...code].map(Number), check = d.pop()!, sum = d.reverse().reduce((a, x, i) => a + x * (i % 2 ? 1 : 3), 0);
  return (10 - (sum % 10)) % 10 === check ? "" : "The last digit does not match the others, so one digit is probably mistyped.";
}
export const asIsbn = (s: string) => { const t = s.replace(/[\s-]/g, "").toUpperCase(); return /^(\d{9}[\dX]|97[89]\d{10})$/.test(t) ? t : null; };

// ---- Inflation ----
/** What `amount` at the end of year `from` costs at the end of year `to`; null if a year in between has no data. */
export function inflate(amount: number, byYear: Map<number, number>, from: number, to: number) {
  let v = amount;
  for (let y = from + 1; y <= to; y++) { const r = byYear.get(y); if (r == null) return null; v *= 1 + r / 100; }
  return v;
}

// ---- Day and night ----
/** Latitude where the sun sits on the horizon at a longitude. Everything on the far side from the sun is in darkness. */
export const terminatorLat = (lon: number, sunLat: number, sunLon: number) => Math.atan(-Math.cos((lon - sunLon) * R) / Math.tan((Math.abs(sunLat) < 0.1 ? 0.1 : sunLat) * R)) / R;

// ---- Food label levels ----
// UK front-of-pack limits per 100 g of food: [low up to, high above]. For drinks they are half, except low salt.
const FOOD_LIMITS: Record<string, [number, number]> = { fat: [3, 17.5], "saturated-fat": [1.5, 5], sugars: [5, 22.5], salt: [0.3, 1.5] };
export function foodLevel(nutrient: string, per100: number, drink = false): "Low" | "Medium" | "High" | null {
  const f = FOOD_LIMITS[nutrient], l = f && drink ? [nutrient === "salt" ? f[0] : f[0] / 2, f[1] / 2] : f;
  return l ? (per100 <= l[0] ? "Low" : per100 > l[1] ? "High" : "Medium") : null;
}
