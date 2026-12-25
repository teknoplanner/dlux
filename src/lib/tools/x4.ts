// Pure maths for tool batch x4. Checked by scripts/check-tools-x4.mjs.
import { evaluate } from "./calc3.ts";

const SUP: Record<string, string> = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
export const sup = (n: number | string) => String(n).replace(/[-\d]/g, (c) => SUP[c]);
// Readable number: grouped, up to d significant digits after the point, powers of ten when very large or small.
export function nice(n: number, d = 6): string {
  if (!Number.isFinite(n)) return "–";
  const a = Math.abs(n);
  if (a !== 0 && (a >= 1e15 || a < 1e-6)) { const [m, e] = n.toExponential(d - 1).split("e"); return `${+m} × 10${sup(+e)}`.replace("-", "−"); }
  const s = a < 1 ? n.toLocaleString("en-US", { maximumSignificantDigits: d }) : n.toLocaleString("en-US", { maximumFractionDigits: d });
  return s === "-0" ? "0" : s.replace("-", "−");
}
export const group = (n: bigint | number) => n.toLocaleString("en-US").replace("-", "−");
export const num = (s: string) => (s.trim() === "" ? NaN : Number(s.replace(/,/g, "").replace("−", "-")));

// --- Exact fractions on BigInt ---
export type Q = [bigint, bigint]; // lowest terms, denominator > 0
const babs = (a: bigint) => (a < 0n ? -a : a);
export const bgcd = (a: bigint, b: bigint): bigint => { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; };
export const q = (n: bigint, d = 1n): Q => { const g = (bgcd(n, d) || 1n) * (d < 0n ? -1n : 1n); return [n / g, d / g]; };
export const qadd = (a: Q, b: Q) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
export const qsub = (a: Q, b: Q) => q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
export const qmul = (a: Q, b: Q) => q(a[0] * b[0], a[1] * b[1]);
export const qdiv = (a: Q, b: Q) => q(a[0] * b[1], a[1] * b[0]);
export const qnum = (a: Q) => Number(a[0]) / Number(a[1]);
export const qstr = (a: Q) => (a[1] === 1n ? String(a[0]) : `${a[0]}/${a[1]}`).replace("-", "−");
// Reads 3, -0.25, 1/2 and 1 1/2. Null for anything else.
export function parseQ(s: string): Q | null {
  const t = s.trim().replace(/−/g, "-").replace(/,/g, "");
  const mix = /^([+-]?)(\d{1,12}) (\d{1,12})\/(\d{1,12})$/.exec(t);
  if (mix) { const d = BigInt(mix[4]); return d ? q((mix[1] === "-" ? -1n : 1n) * (BigInt(mix[2]) * d + BigInt(mix[3])), d) : null; }
  const part = (x: string): Q | null => { const m = /^([+-]?)(\d{0,15})(?:\.(\d{0,12}))?$/.exec(x); if (!m || !(m[2] || m[3])) return null; const f = m[3] ?? ""; return q(BigInt(`${m[2]}${f}`) * (m[1] === "-" ? -1n : 1n), 10n ** BigInt(f.length)); };
  const [a, b, c] = t.split("/");
  const n = part(a.trim());
  if (b === undefined || !n) return b === undefined ? n : null;
  const d = part(b.trim());
  return c === undefined && d && d[0] ? qdiv(n, d) : null;
}

// --- Graphs ---
export const cleanFn = (s: string) => s.trim().replace(/^(y|[a-z]\(x\))\s*=\s*/i, "");
export const graphY = (expr: string, x: number, deg = false) =>
  evaluate(expr.replace(/exp/gi, "§").replace(/x/gi, `(${x})`).replace(/§/g, "exp"), deg);
// Real zeros of f on [a, b]: sign changes by bisection, plus touching roots found as minima of |f|.
export function zeros(f: (x: number) => number, a: number, b: number, n = 800): number[] {
  const out: number[] = [], h = (b - a) / n, eps = (b - a) * 1e-6;
  const add = (x: number) => { const r = Math.abs(x) < (b - a) * 1e-11 ? 0 : x; if (!out.some((o) => Math.abs(o - r) < eps * 10)) out.push(r); };
  const xs = Array.from({ length: n + 1 }, (_, i) => a + i * h), ys = xs.map(f);
  if (ys.filter((y) => y === 0).length > n / 2) return []; // the same curve twice
  for (let i = 0; i < n; i++) {
    const y0 = ys[i], y1 = ys[i + 1];
    if (y0 === 0) { add(xs[i]); continue; }
    if (y0 * y1 < 0) {
      let lo = xs[i], hi = xs[i + 1], yl = y0;
      for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2, y = f(m); if (y === 0) { lo = hi = m; break; } if (yl * y < 0) hi = m; else { lo = m; yl = y; } }
      const r = (lo + hi) / 2;
      if (Math.abs(f(r)) <= Math.max(Math.abs(y0), Math.abs(y1)) * 1e-3) add(r); // a pole flips sign too, but |f| blows up there
    } else if (i > 0 && Math.abs(y0) < Math.abs(ys[i - 1]) && Math.abs(y0) <= Math.abs(y1)) {
      let lo = xs[i - 1], hi = xs[i + 1];
      for (let k = 0; k < 100; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; if (Math.abs(f(m1)) < Math.abs(f(m2))) hi = m2; else lo = m1; }
      const r = (lo + hi) / 2, v = Math.abs(f(r));
      if (v <= 1e-9 * Math.max(1, Math.abs(ys[i - 1]), Math.abs(y1))) add(Math.abs(r - Math.round(r * 1e6) / 1e6) < 1e-6 ? Math.round(r * 1e6) / 1e6 : r);
    }
  }
  if (ys[n] === 0) add(xs[n]);
  return out.sort((p, r) => p - r);
}

// --- Quadratic ---
export type Quad = { kind: "none" | "all" | "linear" | "two" | "one" | "complex"; abc: [bigint, bigint, bigint]; D: bigint; s: bigint; r: bigint; exact: string[]; approx: string[]; vertex?: [Q, Q] };
export function squarePart(n: bigint): [bigint, bigint] { // n = s² · r
  let s = 1n, r = n;
  for (let p = 2n; p < 20000n && p * p <= r; p++) while (r % (p * p) === 0n) { s *= p; r /= p * p; }
  const root = isqrt(r); if (root * root === r) return [s * root, 1n];
  return [s, r];
}
export function isqrt(n: bigint): bigint { if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x; }
export function quadratic(A: Q, B: Q, C: Q): Quad {
  const l = [A, B, C].reduce((m, x) => (m / bgcd(m, x[1])) * x[1], 1n);
  let [a, b, c] = [A, B, C].map((x) => (x[0] * l) / x[1]);
  const g = bgcd(bgcd(a, b), c) || 1n, sg = a < 0n ? -1n : 1n;
  a /= g * sg; b /= g * sg; c /= g * sg;
  const base = { abc: [a, b, c] as [bigint, bigint, bigint], D: 0n, s: 0n, r: 0n };
  if (!a) {
    if (!b) return { ...base, kind: c ? "none" : "all", exact: [], approx: [] };
    const x = q(-c, b); return { ...base, kind: "linear", exact: [qstr(x)], approx: [nice(qnum(x))] };
  }
  const D = b * b - 4n * a * c, [s, r] = D ? squarePart(babs(D)) : [0n, 1n];
  const vx = q(-b, 2n * a), vertex: [Q, Q] = [qdiv(q(-B[0], B[1]), qmul([2n, 1n], A)), qsub(C, qdiv(qmul(B, B), qmul([4n, 1n], A)))];
  const o = { abc: base.abc, D, s, r, vertex };
  if (!D) return { ...o, kind: "one", exact: [qstr(vx)], approx: [nice(qnum(vx))] };
  if (D > 0n && r === 1n) { const xs = [q(-b - s, 2n * a), q(-b + s, 2n * a)]; return { ...o, kind: "two", exact: xs.map(qstr), approx: xs.map((x) => nice(qnum(x))) }; }
  // (−b ± s√r) / 2a with the common factor taken out
  const k = bgcd(bgcd(b, s), 2n * a), p = -b / k, t = s / k, d = (2n * a) / k, i = D < 0n ? "i" : "";
  const rad = `${t === 1n && (i || r !== 1n) ? "" : t}${i}${r === 1n ? "" : `√${r}`}`;
  const surd = (sign: string) => { const top = p ? `${p} ${sign} ${rad}` : `${sign === "−" ? "−" : ""}${rad}`; return (d === 1n ? top : p ? `(${top})/${d}` : `${top}/${d}`).replace(/^(\(?)-/, "$1−"); };
  const h = Number(s) * Math.sqrt(Number(r)) / Number(2n * a), re = qnum(vx);
  if (D < 0n) return { ...o, kind: "complex", exact: ["−", "+"].map(surd), approx: ["−", "+"].map((x) => `${p ? `${nice(re)} ${x} ` : x === "−" ? "−" : ""}${nice(h)}i`) };
  const big = re >= 0 ? re + h : re - h, small = Number(c) / Number(a) / big; // avoids cancellation
  return { ...o, kind: "two", exact: ["−", "+"].map(surd), approx: (re >= 0 ? [small, big] : [big, small]).map((x) => nice(x)) };
}

// --- Triangle: sides a b c opposite angles A B C (degrees) ---
export type Tri = { a: number; b: number; c: number; A: number; B: number; C: number };
const RAD = Math.PI / 180;
const acosd = (x: number) => Math.acos(Math.max(-1, Math.min(1, x))) / RAD;
export type TriMode = "SSS" | "SAS" | "ASA" | "AAS" | "SSA";
export const TRI_IN: Record<TriMode, (keyof Tri)[]> = { SSS: ["a", "b", "c"], SAS: ["a", "C", "b"], ASA: ["A", "c", "B"], AAS: ["A", "B", "a"], SSA: ["a", "b", "A"] };
export function triangle(mode: TriMode, v: Partial<Tri>): Tri[] | string {
  const { a = NaN, b = NaN, c = NaN, A = NaN, B = NaN, C = NaN } = v;
  for (const k of TRI_IN[mode]) { const x = v[k]; if (!Number.isFinite(x) || !(x! > 0)) return "Enter a positive number in every box."; if (k < "a" && x! >= 180) return "Each angle must be less than 180°."; if (k >= "a" && x! > 1e9) return "Use sides up to 1,000,000,000."; }
  const sss = (a: number, b: number, c: number): Tri => ({ a, b, c, A: acosd((b * b + c * c - a * a) / (2 * b * c)), B: acosd((a * a + c * c - b * b) / (2 * a * c)), C: acosd((a * a + b * b - c * c) / (2 * a * b)) });
  if (mode === "SSS") return a + b > c && a + c > b && b + c > a ? [sss(a, b, c)] : "No triangle: the two shorter sides together must be longer than the longest side.";
  if (mode === "SAS") return [sss(a, b, Math.sqrt((a - b) ** 2 + 4 * a * b * Math.sin((C * RAD) / 2) ** 2))];
  if (mode === "ASA" || mode === "AAS") {
    const G = 180 - A - B; if (G <= 1e-9) return "No triangle: the two angles must add up to less than 180°.";
    const k = mode === "ASA" ? c / Math.sin(G * RAD) : a / Math.sin(A * RAD);
    return [{ a: mode === "AAS" ? a : k * Math.sin(A * RAD), b: k * Math.sin(B * RAD), c: mode === "ASA" ? c : k * Math.sin(G * RAD), A, B, C: G }];
  }
  const s = (b * Math.sin(A * RAD)) / a;
  if (s > 1 + 1e-9) return `No triangle: side a must be at least ${nice(b * Math.sin(A * RAD), 4)} to reach side c.`;
  const B1 = s > 1 - 1e-9 ? 90 : Math.asin(s) / RAD;
  const out = (B1 === 90 ? [90] : [B1, 180 - B1]).filter((x) => A + x < 180 - 1e-7).map((x) => { const G = 180 - A - x; return { a, b, c: (a * Math.sin(G * RAD)) / Math.sin(A * RAD), A, B: x, C: G }; });
  return out.length ? out : "No triangle: with an angle this wide, side a must be longer than side b.";
}
export const triArea = (t: Tri) => 0.5 * t.a * t.b * Math.sin(t.C * RAD);

// --- Circle ---
export const radiusFrom = (kind: "r" | "d" | "c" | "a", v: number) => (kind === "r" ? v : kind === "d" ? v / 2 : kind === "c" ? v / (2 * Math.PI) : Math.sqrt(v / Math.PI));
export const sector = (r: number, deg: number) => { const t = deg * RAD; return { arc: r * t, area: (r * r * t) / 2, chord: 2 * r * Math.sin(t / 2), segment: (r * r * (t - Math.sin(t))) / 2 }; };

// --- Solids: volume and surface area ---
export const SOLIDS = {
  cube: { name: "Cube", dims: ["Side"], v: ([s]: number[]) => s ** 3, a: ([s]: number[]) => 6 * s * s, vf: "V = s³", af: "A = 6s²" },
  box: { name: "Box", dims: ["Length", "Width", "Height"], v: ([l, w, h]: number[]) => l * w * h, a: ([l, w, h]: number[]) => 2 * (l * w + l * h + w * h), vf: "V = l × w × h", af: "A = 2(lw + lh + wh)" },
  cylinder: { name: "Cylinder", dims: ["Radius", "Height"], v: ([r, h]: number[]) => Math.PI * r * r * h, a: ([r, h]: number[]) => 2 * Math.PI * r * (r + h), vf: "V = πr²h", af: "A = 2πr(r + h)" },
  cone: { name: "Cone", dims: ["Radius", "Height"], v: ([r, h]: number[]) => (Math.PI * r * r * h) / 3, a: ([r, h]: number[]) => Math.PI * r * (r + Math.hypot(r, h)), vf: "V = πr²h ÷ 3", af: "A = πr(r + √(r² + h²))" },
  sphere: { name: "Sphere", dims: ["Radius"], v: ([r]: number[]) => (4 / 3) * Math.PI * r ** 3, a: ([r]: number[]) => 4 * Math.PI * r * r, vf: "V = 4/3 × πr³", af: "A = 4πr²" },
  pyramid: { name: "Pyramid", dims: ["Base length", "Base width", "Height"], v: ([l, w, h]: number[]) => (l * w * h) / 3, a: ([l, w, h]: number[]) => l * w + l * Math.hypot(w / 2, h) + w * Math.hypot(l / 2, h), vf: "V = l × w × h ÷ 3", af: "A = lw + l√((w/2)² + h²) + w√((l/2)² + h²)" },
} as const;
export type Solid = keyof typeof SOLIDS;
export const LEN_CM: Record<string, number> = { mm: 0.1, cm: 1, m: 100, in: 2.54, ft: 30.48, yd: 91.44 };

// --- Whole numbers ---
const mulmod = (a: bigint, b: bigint, m: bigint) => (a * b) % m;
function powmod(b: bigint, e: bigint, m: bigint) { let r = 1n; b %= m; while (e) { if (e & 1n) r = mulmod(r, b, m); b = mulmod(b, b, m); e >>= 1n; } return r; }
const WIT = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]; // these bases decide every n below 3.3e24
export function isPrime(n: number): boolean {
  if (n < 2) return false;
  for (const p of WIT) { const k = Number(p); if (n === k) return true; if (n % k === 0) return false; }
  if (n < 1369) return true;
  const N = BigInt(n); let d = N - 1n, s = 0; while (!(d & 1n)) { d >>= 1n; s++; }
  next: for (const a of WIT) { let x = powmod(a, d, N); if (x === 1n || x === N - 1n) continue; for (let i = 1; i < s; i++) { x = mulmod(x, x, N); if (x === N - 1n) continue next; } return false; }
  return true;
}
function rho(n: number): number { // one factor of an odd composite
  const N = BigInt(n);
  for (let c = 1n; ; c++) {
    let x = 2n, y = 2n, d = 1n;
    while (d === 1n) { x = (x * x + c) % N; y = (y * y + c) % N; y = (y * y + c) % N; d = bgcd(x - y, N); }
    if (d !== N) return Number(d);
  }
}
export const MAX_INT = Number.MAX_SAFE_INTEGER;
export function primeFactors(n: number): [number, number][] {
  const m = new Map<number, number>(), add = (p: number) => m.set(p, (m.get(p) ?? 0) + 1);
  for (let p = 2; p < 1000 && p * p <= n; p += p === 2 ? 1 : 2) while (n % p === 0) { add(p); n /= p; }
  const split = (k: number) => { if (k === 1) return; if (isPrime(k)) { add(k); return; } const d = rho(k); split(d); split(k / d); };
  split(n);
  return [...m].sort((a, b) => a[0] - b[0]);
}
export const showFactors = (f: [number, number][]) => f.map(([p, e]) => (e > 1 ? `${p}${sup(e)}` : `${p}`)).join(" × ") || "1";
export const divisors = (f: [number, number][]) => f.reduce((d, [p, e]) => d.flatMap((x) => Array.from({ length: e + 1 }, (_, k) => x * p ** k)), [1]).sort((a, b) => a - b);
export function nextPrime(n: number, dir: 1 | -1): number | null { for (let k = n + dir; k > 1 && k <= MAX_INT; k += dir) if (isPrime(k)) return k; return null; }
export const parseInts = (s: string) => s.split(/[\s,;]+/).filter(Boolean);
export const wholeNumber = (s: string) => { const t = s.trim().replace(/,/g, ""); return /^\d{1,16}$/.test(t) && +t <= MAX_INT ? +t : NaN; };
export function euclid(a: number, b: number) { const s: [number, number, number, number][] = []; if (a < b) [a, b] = [b, a]; while (b) { s.push([a, b, Math.floor(a / b), a % b]); [a, b] = [b, a % b]; } return { gcd: a, steps: s }; }
export const lcmAll = (ns: number[]) => ns.map(BigInt).reduce((l, n) => (l / bgcd(l, n)) * n, 1n);

// --- Ratio ---
export function simplifyRatio(parts: Q[]): bigint[] | null {
  if (parts.length < 2 || parts.some((p) => p[0] < 0n) || parts.every((p) => !p[0])) return null;
  const l = parts.reduce((m, p) => (m / bgcd(m, p[1])) * p[1], 1n), ns = parts.map((p) => (p[0] * l) / p[1]), g = ns.reduce(bgcd, 0n);
  return ns.map((n) => n / g);
}
// a : b = c : d with exactly one gap (null)
export function solveProportion(v: (Q | null)[]): { at: number; x: Q; work: string } | null {
  const at = v.indexOf(null); if (at < 0 || v.indexOf(null, at + 1) >= 0) return null;
  const [i, j, k] = ([[1, 2, 3], [0, 3, 2], [0, 3, 1], [1, 2, 0]] as const)[at]; // x = v[i] · v[j] / v[k]
  const [p, r, d] = [v[i]!, v[j]!, v[k]!]; if (!d[0]) return null;
  return { at, x: qdiv(qmul(p, r), d), work: `${qstr(p)} × ${qstr(r)} ÷ ${qstr(d)}` };
}

// --- Matrices of exact fractions ---
export type M = Q[][];
export const transpose = (a: M): M => a[0].map((_, j) => a.map((r) => r[j]));
export const madd = (a: M, b: M, sub = false): M => a.map((r, i) => r.map((x, j) => (sub ? qsub : qadd)(x, b[i][j])));
export const mmul = (a: M, b: M): M => a.map((r) => b[0].map((_, j) => r.reduce<Q>((s, x, k) => qadd(s, qmul(x, b[k][j])), [0n, 1n])));
// Gauss-Jordan on the first `cols` columns; also gives rank, determinant and the row steps.
export function reduce(m: M, cols = m[0].length) {
  const a = m.map((r) => r.slice()), steps: string[] = []; let row = 0, det: Q = [1n, 1n];
  for (let c = 0; c < cols && row < a.length; c++) {
    const p = a.findIndex((r, i) => i >= row && r[c][0] !== 0n); if (p < 0) continue;
    if (p !== row) { [a[p], a[row]] = [a[row], a[p]]; det = qmul(det, [-1n, 1n]); steps.push(`Swap R${row + 1} and R${p + 1}`); }
    const pv = a[row][c]; det = qmul(det, pv);
    if (qstr(pv) !== "1") { a[row] = a[row].map((x) => qdiv(x, pv)); steps.push(`R${row + 1} ÷ ${pv[0] < 0n || pv[1] > 1n ? `(${qstr(pv)})` : qstr(pv)}`); }
    a.forEach((r, i) => { const f = r[c]; if (i === row || !f[0]) return; a[i] = r.map((x, j) => qsub(x, qmul(f, a[row][j]))); const m = qstr([babs(f[0]), f[1]]); steps.push(`R${i + 1} ${f[0] < 0n ? "+" : "−"} ${m === "1" ? "" : `${m} × `}R${row + 1}`); });
    row++;
  }
  return { rref: a, rank: row, det: row === a.length ? det : ([0n, 1n] as Q), steps };
}
export function inverse(m: M) {
  const n = m.length, r = reduce(m.map((x, i) => [...x, ...x.map((_, j): Q => [i === j ? 1n : 0n, 1n])]), n);
  return { ...r, inv: r.rank === n ? r.rref.map((x) => x.slice(n)) : null };
}

// --- Counting ---
export const perm = (n: number, r: number) => { let p = 1n; for (let i = 0; i < r; i++) p *= BigInt(n - i); return r > n ? 0n : p; };
export const comb = (n: number, r: number) => { if (r > n) return 0n; r = Math.min(r, n - r); let c = 1n; for (let i = 1; i <= r; i++) c = (c * BigInt(n - r + i)) / BigInt(i); return c; };
export const permRep = (n: number, r: number) => BigInt(n) ** BigInt(r);
export const combRep = (n: number, r: number) => (n === 0 ? (r ? 0n : 1n) : comb(n + r - 1, r));
export function listChoices(n: number, r: number, order: boolean, rep: boolean, max = 60) {
  const out: string[] = [];
  const go = (s: number[]) => { if (out.length >= max) return; if (s.length === r) { out.push(s.map((i) => String.fromCharCode(65 + i)).join("")); return; } for (let i = order || !s.length ? 0 : s[s.length - 1] + (rep ? 0 : 1); i < n; i++) if (rep || !s.includes(i)) go([...s, i]); };
  go([]); return out;
}

// --- Long division ---
export type DivStep = { at: number; from: number; digit: number; part: bigint; product: bigint; rest: bigint };
// at = index of the digit just brought down; digits past intLen are decimals of the dividend or added zeros
export function longDivision(dividend: string, divisor: string, places: number) {
  const N = parseQ(dividend), D = parseQ(divisor);
  if (!N || !D || /\/| /.test(dividend.trim() + divisor.trim())) return "Enter plain numbers such as 1234 or 12.5.";
  if (!D[0]) return "Dividing by zero has no answer.";
  if (N[0] < 0n || D[0] < 0n) return "Use positive numbers. Work out the sign separately: one minus sign makes the answer negative.";
  let shift = 0, d = D; while (d[1] !== 1n) { d = qmul(d, [10n, 1n]); shift++; }
  const n = qmul(N, [10n ** BigInt(shift), 1n]);
  let dec = 0, m = n; while (m[1] !== 1n) { m = qmul(m, [10n, 1n]); dec++; }
  let digits = m[0].toString().padStart(dec + 1, "0"); const intLen = digits.length - dec, given = digits.length;
  if (given > 15 || d[0] > 99999999n) return "Keep the dividend to 15 digits and the divisor to 8 digits.";
  const steps: DivStep[] = [], quot: string[] = []; let rest = 0n, started = false; const by = d[0];
  for (let i = 0; i < given || (rest && i < intLen + places); i++) {
    if (i >= given) digits += "0";
    const part = rest * 10n + BigInt(digits[i]), dg = part / by; rest = part - dg * by;
    if (dg && !started) started = true;
    quot.push(started || i >= intLen - 1 ? String(dg) : "");
    if (dg || (i === given - 1 && !steps.length)) steps.push({ at: i, from: i - part.toString().length + 1, digit: Number(dg), part, product: dg * by, rest });
  }
  const whole = n[0] / n[1] / by, exact = q(n[0], n[1] * by);
  return { digits, intLen, given, by, shift, dividend: digits.slice(0, intLen) + (dec ? "." + digits.slice(intLen, given) : ""), steps, quot, whole, remainder: qsub(n, [whole * by, 1n]), exact, last: rest, decimal: repeating(exact) };
}
// Exact decimal of a fraction: the digits before the cycle and the cycle itself (cycle null when longer than max digits).
export function repeating([n, d]: Q, max = 2000) {
  const seen = new Map<bigint, number>(); let r = n % d, s = "";
  while (r && !seen.has(r) && s.length < max) { seen.set(r, s.length); r *= 10n; s += r / d; r %= d; }
  const at = r ? seen.get(r) : undefined;
  return { whole: n / d, head: at === undefined ? s : s.slice(0, at), cycle: at === undefined ? (r ? null : "") : s.slice(at) };
}

// --- Significant figures and scientific notation ---
export type Sig = { neg: boolean; c: bigint; e: number; sig: number; raw: string }; // value = c × 10^e, c carries every significant digit
export function parseSig(s: string): Sig | null {
  const t = s.trim().replace(/[,_]/g, "").replace(/−/g, "-").replace(/\s*(?:[x×*·])\s*10\s*(?:\^|\*\*)?\s*\(?([+\-⁻⁺]?[\d⁰¹²³⁴-⁹]+)\)?$/i, (_, p: string) => "e" + p.replace(/[⁻⁰¹²³⁴-⁹⁺]/g, (ch) => (ch === "⁺" ? "+" : Object.keys(SUP).find((k) => SUP[k] === ch)!)));
  const m = /^([+-]?)(\d{0,60})(\.(\d{0,60}))?(?:e([+-]?\d{1,4}))?$/i.exec(t);
  if (!m || !(m[2] || m[4])) return null;
  const frac = m[4] ?? "", ex = +(m[5] ?? 0); let digits = (m[2] + frac).replace(/^0+/, ""), e = ex - frac.length;
  if (!digits) return { neg: false, c: 0n, e: 0, sig: 0, raw: t };
  if (m[3] === undefined && m[5] === undefined) { const z = /0*$/.exec(digits)![0].length; digits = digits.slice(0, digits.length - z); e += z; } // 4500: end zeros only hold the place
  return { neg: m[1] === "-", c: BigInt(digits), e, sig: digits.length, raw: t };
}
const topExp = (x: Sig) => x.c.toString().length - 1 + x.e;
export function roundSig(x: Sig, n: number): Sig {
  const len = x.c.toString().length; if (!x.c) return x;
  if (n >= len) return { ...x, c: x.c * 10n ** BigInt(n - len), e: x.e - (n - len), sig: n };
  const cut = 10n ** BigInt(len - n); let c = (x.c + cut / 2n) / cut, e = x.e + len - n; // half goes away from zero
  if (c.toString().length > n) { c /= 10n; e++; }
  return { ...x, c, e, sig: n };
}
const mant = (d: string, k = 1) => (d.length > k ? `${d.slice(0, k)}.${d.slice(k)}` : d.padEnd(k, "0"));
const PRE: Record<number, string> = { 30: "quetta", 27: "ronna", 24: "yotta", 21: "zetta", 18: "exa", 15: "peta", 12: "tera", 9: "giga", 6: "mega", 3: "kilo", 0: "", [-3]: "milli", [-6]: "micro", [-9]: "nano", [-12]: "pico", [-15]: "femto", [-18]: "atto", [-21]: "zepto", [-24]: "yocto", [-27]: "ronto", [-30]: "quecto" };
export function notations(x: Sig) {
  if (!x.c) return { sci: "0", e: "0", eng: "0", plain: "0", exp: 0, prefix: "" };
  const d = x.c.toString(), t = topExp(x), eg = Math.floor(t / 3) * 3, s = x.neg ? "−" : "";
  let plain: string;
  if (Math.abs(t) > 60) plain = ""; else if (x.e >= 0) plain = group(BigInt(d + "0".repeat(x.e))); else if (-x.e >= d.length) plain = "0." + d.padStart(-x.e, "0"); else plain = group(BigInt(d.slice(0, x.e))) + "." + d.slice(x.e);
  return { sci: `${s}${mant(d)} × 10${sup(t)}`, e: `${x.neg ? "-" : ""}${mant(d)}e${t}`, eng: `${s}${mant(d, t - eg + 1)} × 10${sup(eg)}`, plain: plain && s + plain, exp: t, prefix: PRE[eg] ?? "" };
}
export function sigOp(a: Sig, op: "+" | "−" | "×" | "÷", b: Sig): { full: Sig; rounded: Sig; rule: string } | null {
  const sa = a.neg ? -a.c : a.c, sb = b.neg ? -b.c : b.c;
  const mk = (n: bigint, e: number): Sig => { let c = babs(n); while (c && c % 10n === 0n) { c /= 10n; e++; } return { neg: n < 0n, c, e: c ? e : 0, sig: c.toString().length, raw: "" }; };
  if (Math.abs(a.e - b.e) > 400) return null;
  if (op === "×" || op === "÷") {
    if (op === "÷" && !sb) return null;
    const n = Math.min(a.sig || 99, b.sig || 99), full = op === "×" ? mk(sa * sb, a.e + b.e) : mk((sa * 10n ** 80n) / sb, a.e - b.e - 80);
    return { full, rounded: full.c ? roundSig(full, n) : full, rule: `Multiplying or dividing keeps the fewest significant figures: ${n}.` };
  }
  const e = Math.min(a.e, b.e), last = Math.max(a.c ? a.e : -999, b.c ? b.e : -999), up = (v: bigint, x: Sig) => v * 10n ** BigInt(x.c ? x.e - e : 0), full = mk(up(sa, a) + (op === "+" ? 1n : -1n) * up(sb, b), e);
  if (!full.c) return { full, rounded: full, rule: "The two values cancel out." };
  const keep = topExp(full) - last + 1, place = last === 0 ? "ones" : last < 0 ? `${-last}${["st", "nd", "rd"][-last - 1] ?? "th"} decimal` : `10${sup(last)}`;
  if (keep < 1) return { full, rounded: { ...full, c: 0n, e: 0, sig: 0 }, rule: `The result is smaller than the last known place (${place}).` };
  return { full, rounded: roundSig(full, keep), rule: `Adding or subtracting keeps the last place both numbers share: the ${place} place.` };
}
// One entry per character of the number as typed.
export function sigMarks(s: string): { ch: string; sig: boolean | null; why: string }[] | null {
  const p = parseSig(s); if (!p) return null;
  const body = p.raw.split(/e/i)[0], hasE = /e/i.test(p.raw), dot = body.includes("."), first = body.search(/[1-9]/), last = body.search(/[1-9][0.]*$/);
  return [...body].map((ch, i) => {
    if (!/\d/.test(ch)) return { ch, sig: null, why: "" };
    if (ch !== "0") return { ch, sig: true, why: "Every digit from 1 to 9 counts" };
    if (first < 0 || i < first) return { ch, sig: false, why: "Zeros in front only place the decimal point" };
    if (i < last) return { ch, sig: true, why: "Zeros between other digits count" };
    return dot || hasE ? { ch, sig: true, why: "End zeros count when a decimal point is written" } : { ch, sig: false, why: "End zeros without a decimal point are not counted" };
  });
}

// --- Chemistry: formula to atom counts. Throws a plain message on bad input. ---
export function parseFormula(src: string, known: (sym: string) => boolean): Map<string, number> {
  const s = src.replace(/\s+/g, "").replace(/[₀-₉]/g, (c) => String(c.charCodeAt(0) - 0x2080)).replace(/[·•*∙⋅]/g, ".").replace(/([A-Za-z)\]}]0)\.(?=\d)/g, "$1,"), out = new Map<string, number>();
  if (!s) throw new Error("Type a formula such as H2O.");
  if (s.length > 200) throw new Error("That formula is too long.");
  const CLOSE: Record<string, string> = { "(": ")", "[": "]", "{": "}" };
  // A dot starts a new part (hydrate: CuSO4.5H2O), except after a lone 0, where it is a decimal (Fe0.95O, held as a comma above).
  for (const part of s.split(/\.(?=\d*[A-Z([{])/)) {
    if (!part) throw new Error("There is nothing next to one of the dots.");
    let i = 0;
    const count = () => { const m = /^\d+([.,]\d+)?/.exec(part.slice(i)); if (!m) return 1; i += m[0].length; const n = +m[0].replace(",", "."); if (!(n > 0) || n > 1e6) throw new Error(`The number ${n} is not usable here.`); return n; };
    const lead = count();
    const go = (end: string): Map<string, number> => {
      const m = new Map<string, number>(), add = (k: string, n: number) => m.set(k, (m.get(k) ?? 0) + n);
      while (i < part.length) {
        const c = part[i];
        if (CLOSE[c]) { i++; const inner = go(CLOSE[c]), n = count(); inner.forEach((v, k) => add(k, v * n)); continue; }
        if (c === end) { i++; if (!m.size) throw new Error("There is an empty pair of brackets."); return m; }
        const el = /^[A-Z][a-z]?/.exec(part.slice(i))?.[0];
        if (!el) throw new Error(/[a-z]/.test(c) ? `Element symbols start with a capital letter. Check “${part.slice(i, i + 2)}”.` : /[)\]}]/.test(c) ? "There is a closing bracket with no matching opening bracket." : `“${c}” cannot be read at this place.`);
        if (!known(el)) throw new Error(`There is no element with the symbol “${el}”.`);
        i += el.length; add(el, count());
      }
      if (end) throw new Error(`A closing “${end}” is missing.`);
      return m;
    };
    const m = go(""); if (!m.size) throw new Error("There is a number without an element.");
    m.forEach((v, k) => out.set(k, (out.get(k) ?? 0) + v * lead));
  }
  return out;
}
export const hill = (m: Map<string, number>) => [...m].sort(([a], [b]) => (m.has("C") ? +(b === "C") - +(a === "C") || +(b === "H") - +(a === "H") : 0) || a.localeCompare(b));

// --- Pregnancy: everything as a day number (UTC), counted from the first day of the last period ---
export const DAY = 864e5;
export const dayOf = (iso: string) => { const t = Date.parse(`${iso}T00:00Z`); return Number.isNaN(t) ? NaN : t / DAY; };
export type PregMode = "lmp" | "conception" | "ivf" | "due";
export const lmpDay = (mode: PregMode, day: number, extra: number) => day + (mode === "lmp" ? extra - 28 : mode === "conception" ? -14 : mode === "ivf" ? -14 - extra : -280);
export const trimester = (ga: number) => (ga < 98 ? 1 : ga < 196 ? 2 : 3);
export const MILESTONES: [number, number, string, string][] = [ // from day, to day, name, note
  [28, 28, "Period due", "A home test is usually reliable from about this day."],
  [42, 56, "Heartbeat may show on a scan", "Often visible on a vaginal ultrasound from around week 6."],
  [70, 97, "First trimester screening", "Nuchal scan window: 11 weeks to 13 weeks 6 days. Cell-free DNA test from week 10."],
  [98, 98, "Second trimester starts", "14 weeks."],
  [126, 154, "Anatomy scan", "Usually offered between weeks 18 and 22."],
  [140, 140, "Halfway", "20 weeks. Many people feel movement between weeks 16 and 24."],
  [168, 196, "Glucose screening", "The usual window is weeks 24 to 28."],
  [196, 196, "Third trimester starts", "28 weeks."],
  [252, 265, "Group B strep test", "Offered in weeks 36 and 37 in the US; practice differs by country."],
  [259, 259, "Early term", "37 weeks."],
  [273, 273, "Full term", "39 weeks to 40 weeks 6 days."],
  [280, 280, "Estimated due date", "40 weeks."],
  [294, 294, "Post-term", "42 weeks. Your care team will plan ahead of this date."],
];

// --- Steps ---
export const strideCm = (heightCm: number, sex: "f" | "m") => heightCm * (sex === "f" ? 0.413 : 0.415);
export const PACES = [["slow", "Slow, 2 mph", 2, 2.8], ["easy", "Easy, 2.5 mph", 2.5, 3], ["normal", "Normal, 3 mph", 3, 3.5], ["brisk", "Brisk, 3.5 mph", 3.5, 4.3], ["fast", "Very brisk, 4 mph", 4, 5]] as const; // name, mph, MET (2011 Compendium of Physical Activities)
export const walk = (steps: number, stride: number, kg: number, mph: number, met: number) => { const km = (steps * stride) / 1e5, h = km / 1.609344 / mph; return { km, miles: km / 1.609344, minutes: h * 60, kcal: met * kg * h }; };

// --- Cooking ---
export const VOL_ML: Record<string, number> = { tsp: 4.92892159375, tbsp: 14.78676478125, "fl oz": 29.5735295625, cup: 236.5882365, "metric cup": 250, pint: 473.176473, quart: 946.352946, ml: 1, l: 1000 };
export const MASS_G: Record<string, number> = { g: 1, kg: 1000, oz: 28.349523125, lb: 453.59237 };
export const FOODS: [string, number][] = [ // grams per US cup, spooned and leveled where it applies
  ["Water", 237], ["Milk", 244], ["All-purpose flour", 120], ["Bread flour", 120], ["Whole wheat flour", 113], ["Almond flour", 96], ["Granulated sugar", 198], ["Brown sugar, packed", 213], ["Powdered sugar", 113], ["Butter", 227], ["Vegetable oil", 198], ["Honey", 336], ["Maple syrup", 312], ["Cocoa powder", 84], ["Cornstarch", 112], ["Rolled oats", 89], ["White rice, uncooked", 198], ["Chocolate chips", 170], ["Peanut butter", 270], ["Yogurt", 227], ["Table salt", 288], ["Baking soda", 288], ["Baking powder", 192],
];
export function cook(v: number, from: string, to: string, gPerCup: number) {
  const dens = gPerCup / VOL_ML.cup, ml = from in VOL_ML ? v * VOL_ML[from] : (v * MASS_G[from]) / dens;
  return to in VOL_ML ? ml / VOL_ML[to] : (ml * dens) / MASS_G[to];
}
const KF: [number, string][] = [[0, ""], [1 / 8, "1/8"], [1 / 4, "1/4"], [1 / 3, "1/3"], [3 / 8, "3/8"], [1 / 2, "1/2"], [5 / 8, "5/8"], [2 / 3, "2/3"], [3 / 4, "3/4"], [7 / 8, "7/8"], [1, ""]];
// Nearest measuring-spoon fraction when it is within 4%, else a decimal.
export function kitchen(v: number): string {
  const w = Math.floor(v), f = v - w, b = KF.reduce((a, x) => (Math.abs(x[0] - f) < Math.abs(a[0] - f) ? x : a)), near = w + b[0];
  if (near && Math.abs(near - v) <= v * 0.04 && v < 20) return b[0] === 1 ? String(w + 1) : [w || "", b[1]].filter(Boolean).join(" ");
  return nice(+v.toPrecision(v >= 100 ? 4 : 3));
}
const VF: Record<string, string> = { "½": "1/2", "⅓": "1/3", "⅔": "2/3", "¼": "1/4", "¾": "3/4", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8" };
export const amount = (s: string) => { const p = parseQ(s.replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, (c) => ` ${VF[c]}`).replace(/\s+/g, " ")); return p ? qnum(p) : NaN; };
// Scales the amount (or range) at the start of a recipe line; metric amounts stay decimal.
export function scaleLine(line: string, k: number): string {
  const A = "(?:\\d+\\s+\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?(?:\\s*[½⅓⅔¼¾⅛⅜⅝⅞])?|[½⅓⅔¼¾⅛⅜⅝⅞])";
  const m = new RegExp(`^(\\s*(?:[-*•]\\s*)?)(${A})(?:(\\s*(?:-|–|to)\\s*)(${A}))?(.*)$`).exec(line); if (!m) return line;
  const metric = /^\s*(g|kg|ml|l|grams?|liters?|litres?)\b/i.test(m[5]), f = (s: string) => { const v = amount(s) * k; return Number.isFinite(v) ? (metric ? nice(v >= 10 ? Math.round(v) : +v.toPrecision(2)) : kitchen(v)) : s; };
  const a = f(m[2]), b = m[4] ? f(m[4]) : "";
  return m[1] + a + (b ? (/ /.test(a + b) ? " to " : m[3]) + b : "") + m[5]; // "3 to 4 1/2", since "3-4 1/2" misreads
}
export const c2f = (c: number) => (c * 9) / 5 + 32;
export const f2c = (f: number) => ((f - 32) * 5) / 9;
export const OVEN: [string, number, number, string][] = [["Very slow", 250, 120, "1/2"], ["Slow", 275, 140, "1"], ["Slow", 300, 150, "2"], ["Moderately slow", 325, 160, "3"], ["Moderate", 350, 180, "4"], ["Moderately hot", 375, 190, "5"], ["Hot", 400, 200, "6"], ["Hot", 425, 220, "7"], ["Very hot", 450, 230, "8"], ["Very hot", 475, 240, "9"]];

// --- Shoes: Nike size chart for adults and kids, read in December 2026. [US, UK, EU, foot length in inches] ---
export type Shoe = { us: string; other: string; uk: string; eu: string; cm: number };
const F16 = (n: number) => (n * 2.54) / 16;
const mk = (rows: string) => rows.trim().split("\n").map((r) => r.trim().split(" ")).map(([us, other, uk, eu, i, s]): Shoe => ({ us, other, uk, eu, cm: F16(+i * 16 + +s) }));
export const SHOES: Record<"men" | "women" | "kids", Shoe[]> = {
  men: mk(`6 7.5 5.5 38.5 9 5
    6.5 8 6 39 9 8
    7 8.5 6 40 9 11
    7.5 9 6.5 40.5 9 13
    8 9.5 7 41 10 0
    8.5 10 7.5 42 10 3
    9 10.5 8 42.5 10 5
    9.5 11 8.5 43 10 8
    10 11.5 9 44 10 11
    10.5 12 9.5 44.5 10 13
    11 12.5 10 45 11 0
    11.5 13 10.5 45.5 11 3
    12 13.5 11 46 11 5
    12.5 14 11.5 47 11 8
    13 14.5 12 47.5 11 11
    14 15.5 13 48.5 12 0
    15 16.5 14 49.5 12 5
    16 17.5 15 50.5 12 11`),
  women: mk(`5 3.5 2.5 35.5 8 11
    5.5 4 3 36 8 13
    6 4.5 3.5 36.5 9 0
    6.5 5 4 37.5 9 3
    7 5.5 4.5 38 9 5
    7.5 6 5 38.5 9 8
    8 6.5 5.5 39 9 11
    8.5 7 6 40 9 13
    9 7.5 6.5 40.5 10 0
    9.5 8 7 41 10 3
    10 8.5 7.5 42 10 5
    10.5 9 8 42.5 10 8
    11 9.5 8.5 43 10 11
    11.5 10 9 44 10 13
    12 10.5 9.5 44.5 11 0`),
  kids: mk(`1C 3m 0.5 16 3 9
    2C 6m 1.5 17 3 15
    3C 9m 2.5 18.5 4 4
    4C 12m 3.5 19.5 4 9
    5C 18m 4.5 21 4 15
    6C 24m 5.5 22 5 4
    7C 36m 6.5 23.5 5 9
    8C - 7.5 25 5 15
    9C - 8.5 26 6 4
    10C - 9.5 27 6 9
    10.5C - 10 27.5 6 12
    11C - 10.5 28 6 15
    11.5C - 11 28.5 7 1
    12C - 11.5 29.5 7 4
    12.5C - 12 30 7 7
    13C - 12.5 31 7 9
    13.5C - 13 31.5 7 12
    1Y - 13.5 32 7 15
    1.5Y - 1 33 8 1
    2Y - 1.5 33.5 8 4
    2.5Y - 2 34 8 7
    3Y - 2.5 35 8 9
    3.5Y - 3 35.5 8 12
    4Y - 3.5 36 8 13
    4.5Y - 4 36.5 8 15
    5Y - 4.5 37.5 9 2
    5.5Y - 5 38 9 4
    6Y - 5.5 38.5 9 6
    6.5Y - 6 39 9 9
    7Y - 6 40 9 11`),
};
// Smallest size whose foot length covers the measured foot (2 mm of measuring slack).
export const shoeFor = (rows: Shoe[], cm: number) => (cm < rows[0].cm - 1 ? null : rows.find((r) => r.cm + 0.2 >= cm) ?? null);
