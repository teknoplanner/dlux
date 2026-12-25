// Money and home improvement maths behind the x3 tools. No DOM, so scripts/check-tools-x3.mjs can test it.
import { loanPayment } from "./calc.ts";
import { payoff } from "./calc3.ts";

export const num = (s: string) => (s.trim() === "" ? 0 : Number(s));
export const MAX = 1e13; // room for large amounts in rupiah, dong or won

export type Rule = [label: string, value: string, min: number, max: number];
/** First thing wrong with the inputs, as a sentence, or "". A min above 0 makes the field required. */
export function problem(rules: Rule[]) {
  for (const [label, s, min, max] of rules) {
    const n = num(s);
    if (min > 0 && s.trim() === "") return `${label}: enter a number.`;
    if (!Number.isFinite(n) || n < min || n > max) return n < 0 && min >= 0 ? `${label} cannot be negative.` : n === 0 ? `${label} must be more than 0.` : n > max ? `${label} can be at most ${max.toLocaleString("en")}.` : `${label} must be at least ${min.toLocaleString("en")}.`;
  }
  return "";
}

/** 3 to 6 round axis values that cover min..max. */
export function ticks(min: number, max: number) {
  const span = max - min || 1, raw = span / 4, p = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * p).find((s) => s >= raw * 0.999)!;
  const a = Math.floor(min / step), b = Math.ceil(max / step - 1e-9), out: number[] = [];
  for (let i = a; i <= Math.max(b, a + 1); i++) out.push(i * step);
  return out;
}

const monthly = (yearPct: number) => (1 + yearPct / 100) ** (1 / 12) - 1; // same growth per year, split over 12 months

// --- retirement ---
export interface Retire { age: number; retire: number; until: number; savings: number; add: number; raise: boolean; pre: number; post: number; inflation: number; spend: number; income: number }
export function retirement(i: Retire) {
  const g = monthly(i.pre), h = monthly(i.post), f = monthly(i.inflation), start = Math.round((i.retire - i.age) * 12), end = Math.round((i.until - i.age) * 12);
  let bal = i.savings, atRetire = start === 0 ? bal : 0, out: number | null = null;
  const rows = [{ age: i.age, balance: bal, real: bal }];
  for (let m = 0; m < Math.max(end, (120 - i.age) * 12); m++) {
    const idx = (1 + f) ** m;
    if (m < start) {
      bal = bal * (1 + g) + i.add * (i.raise ? idx : 1);
      if (m + 1 === start) atRetire = bal;
    } else if (out === null) {
      const need = Math.max(0, i.spend - i.income) * idx;
      if (bal < need - 1e-6 * need) { out = i.age + m / 12; bal = 0; } else bal = (bal - need) * (1 + h);
    }
    if ((m + 1) % 12 === 0 && m < end) rows.push({ age: i.age + (m + 1) / 12, balance: bal, real: bal / (1 + f) ** (m + 1) });
  }
  const real = atRetire / (1 + f) ** start, n = end - start, v = (1 + f) / (1 + h);
  // Level monthly spending, in today's money, that uses up the savings exactly at the end age.
  const safe = n > 0 ? (Math.abs(v - 1) < 1e-12 ? real / n : (real * (1 - v)) / (1 - v ** n)) + i.income : NaN;
  return { atRetire, real, runsOutAge: out, rows, safe };
}

// --- investment: monthly compounding, deposits at the end of each month (same convention as the savings goal tool) ---
export function futureValue(start: number, add: number, yearPct: number, months: number) {
  const r = yearPct / 1200, k = (1 + r) ** months;
  return start * k + (r ? (add * (k - 1)) / r : add * months);
}
export function solveMonths(start: number, add: number, yearPct: number, target: number) {
  if (start >= target) return 0;
  const r = yearPct / 1200, n = r ? Math.log((target * r + add) / (start * r + add)) / Math.log(1 + r) : (target - start) / add;
  return Number.isFinite(n) && n > 0 ? Math.ceil(n - 1e-9) : NaN;
}
export function solveRate(start: number, add: number, months: number, target: number) {
  let lo = -99, hi = 1000;
  if (!(futureValue(start, add, lo, months) <= target && futureValue(start, add, hi, months) >= target)) return NaN;
  for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (futureValue(start, add, m, months) < target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

// --- inflation ---
export const inflate = (amount: number, pct: number, years: number) => amount * (1 + pct / 100) ** years;
export const impliedRate = (from: number, to: number, years: number) => ((to / from) ** (1 / years) - 1) * 100;

// --- car loan ---
export interface Auto { price: number; trade: number; owed: number; down: number; taxPct: number; fees: number; taxAfterTrade: boolean }
export function autoLoan(i: Auto) {
  const tax = (Math.max(0, i.price - (i.taxAfterTrade ? i.trade : 0)) * i.taxPct) / 100;
  return { tax, loan: i.price + tax + i.fees + i.owed - i.trade - i.down };
}
export const loanCost = (loan: number, rate: number, months: number) => { const pay = loanPayment(loan, rate, months); return { months, pay, interest: pay * months - loan }; };

// --- amortization ---
export type AmRow = { n: number; interest: number; principal: number; extra: number; balance: number };
export function amortize(loan: number, rate: number, months: number, extra = 0, once = 0, onceAt = 1) {
  const pay = loanPayment(loan, rate, months), rows: AmRow[] = [];
  let bal = loan;
  for (let n = 1; n <= months && bal > 0.005; n++) {
    const interest = (bal * rate) / 1200, principal = n === months ? bal : Math.min(bal, pay - interest);
    const more = Math.min(bal - principal, extra + (n === onceAt ? once : 0));
    bal = Math.max(0, bal - principal - more);
    rows.push({ n, interest, principal, extra: more, balance: bal });
  }
  return { pay, rows, interest: rows.reduce((s, r) => s + r.interest, 0) };
}

// --- rent or buy ---
export interface RentBuy { price: number; downPct: number; rate: number; term: number; taxPct: number; maintPct: number; other: number; buyPct: number; sellPct: number; homePct: number; rent: number; rentPct: number; returnPct: number }
/** Both homes cost the same cash each month: whoever pays less invests the difference. Compares what each side owns at each year end. */
export function rentVsBuy(i: RentBuy, years = 30) {
  const down = (i.price * i.downPct) / 100, loan0 = i.price - down, pay = loan0 > 0 ? loanPayment(loan0, i.rate, i.term * 12) : 0, g = monthly(i.returnPct);
  let loan = loan0, buyer = 0, renter = down + (i.price * i.buyPct) / 100;
  const value = (y: number) => i.price * (1 + i.homePct / 100) ** y, own = (y: number) => value(y) * (1 - i.sellPct / 100) - loan + buyer;
  const monthOne = { buy: pay + (i.price * (i.taxPct + i.maintPct)) / 1200 + i.other / 12, rent: i.rent };
  const rows = [{ year: 0, buy: own(0), rent: renter }];
  for (let m = 0; m < years * 12; m++) {
    const y = Math.floor(m / 12), p = m < i.term * 12 ? pay : 0;
    const cost = p + (value(y) * (i.taxPct + i.maintPct)) / 1200 + (i.other / 12) * (1 + i.homePct / 100) ** y, diff = cost - i.rent * (1 + i.rentPct / 100) ** y;
    if (p) loan = Math.max(0, loan - (pay - (loan * i.rate) / 1200));
    renter = renter * (1 + g) + Math.max(0, diff); buyer = buyer * (1 + g) + Math.max(0, -diff);
    if (m % 12 === 11) rows.push({ year: y + 1, buy: own(y + 1), rent: renter });
  }
  return { rows, monthOne, breakEven: rows.find((r) => r.year > 0 && r.buy >= r.rent)?.year ?? null };
}

// --- several debts ---
export type Debt = { balance: number; apr: number; min: number };
export function debtPlan(debts: Debt[], extra: number, method: "snowball" | "avalanche") {
  const order = debts.map((_, i) => i).sort((a, b) => (method === "snowball" ? debts[a].balance - debts[b].balance || debts[b].apr - debts[a].apr : debts[b].apr - debts[a].apr || debts[a].balance - debts[b].balance));
  const bal = debts.map((d) => d.balance), cleared = debts.map(() => 0), budget = extra + debts.reduce((s, d) => s + d.min, 0), balances = [bal.reduce((a, b) => a + b, 0)];
  let interest = 0, m = 0;
  while (bal.some((b) => b > 0.005)) {
    if (++m > 1200) return { months: Infinity, interest: Infinity, order, cleared, balances: [] as number[] };
    let left = budget;
    const pay = (i: number, max: number) => { const p = Math.min(bal[i], max, left); bal[i] -= p; left -= p; if (p && bal[i] <= 0.005) { bal[i] = 0; cleared[i] = m; } };
    bal.forEach((b, i) => { const x = (b * debts[i].apr) / 1200; interest += x; bal[i] += x; });
    debts.forEach((d, i) => pay(i, d.min));
    order.forEach((i) => pay(i, left));
    balances.push(bal.reduce((a, b) => a + b, 0));
  }
  return { months: m, interest, order, cleared, balances };
}
/** Only the minimums, kept level, and nothing moved to the next debt. */
export function minimumsOnly(debts: Debt[]) {
  const r = debts.filter((d) => d.balance > 0).map((d) => payoff(d.balance, d.apr, d.min));
  return { months: Math.max(0, ...r.map((x) => (x.months >= 1200 ? Infinity : x.months))), interest: r.reduce((s, x) => s + x.interest, 0) };
}

// --- return on investment ---
export function roi(cost: number, extra: number, final: number, income: number, years: number) {
  const put = cost + extra, gain = final + income - put, total = (gain / put) * 100;
  return { gain, total, annual: years > 0 && total >= -100 ? ((1 + total / 100) ** (1 / years) - 1) * 100 : NaN };
}

// --- break-even ---
export function breakEven(fixed: number, price: number, variable: number, target = 0) {
  const c = price - variable, up = (x: number) => (c > 0 ? Math.ceil(x / c - 1e-9) : Infinity);
  return { contribution: c, units: up(fixed), revenue: up(fixed) * price, targetUnits: up(fixed + target) };
}

// --- commission ---
export type Tier = { from: number; rate: number };
export function commission(sales: number, tiers: Tier[], mode: "slice" | "whole") {
  const t = [...tiers].sort((a, b) => a.from - b.from), top = t.filter((x) => sales > x.from).pop();
  const parts = mode === "whole" ? (top ? [{ from: 0, to: sales, rate: top.rate, amount: sales }] : [])
    : t.map((x, i) => { const to = Math.min(sales, t[i + 1]?.from ?? Infinity); return { from: x.from, to, rate: x.rate, amount: Math.max(0, to - x.from) }; }).filter((x) => x.amount > 0);
  return { parts, total: parts.reduce((s, p) => s + (p.amount * p.rate) / 100, 0) };
}

// --- freelance rate ---
export function freelance(i: { income: number; costs: number; taxPct: number; bufferPct: number; hours: number; billablePct: number; weeksOff: number }) {
  const weeks = 52 - i.weeksOff, hours = weeks * i.hours * (i.billablePct / 100), beforeTax = i.income / (1 - i.taxPct / 100), base = beforeTax + i.costs, revenue = base * (1 + i.bufferPct / 100);
  return { weeks, hours, tax: beforeTax - i.income, buffer: revenue - base, revenue, rate: revenue / hours };
}

// --- shared expenses, in whole cents ---
export function splitCents(total: number, n: number, shift = 0) {
  const base = Math.floor(total / n), rest = total - base * n;
  return Array.from({ length: n }, (_, i) => base + ((i - (shift % n) + n) % n < rest ? 1 : 0));
}
export type Expense = { cents: number; by: number; for: number[] };
export function balances(people: number, items: Expense[]) {
  const paid = Array(people).fill(0) as number[], share = Array(people).fill(0) as number[];
  items.forEach((x, k) => { if (!x.for.length) return; paid[x.by] += x.cents; splitCents(x.cents, x.for.length, k).forEach((c, i) => { share[x.for[i]] += c; }); });
  return { paid, share, net: paid.map((p, i) => p - share[i]) };
}
/** Fewest possible transfers: split people into as many groups that sum to zero as we can; a group of k needs k-1 payments. Fine up to about 16 people. */
export function settle(net: number[]) {
  const who = net.map((_, i) => i).filter((i) => net[i] !== 0), n = who.length, full = (1 << n) - 1;
  const sum = new Float64Array(full + 1), best = new Int8Array(full + 1), prev = new Int8Array(full + 1);
  for (let m = 1; m <= full; m++) {
    const low = 31 - Math.clz32(m & -m); sum[m] = sum[m & (m - 1)] + net[who[low]]; best[m] = -1;
    for (let i = 0; i < n; i++) if (m & (1 << i) && best[m ^ (1 << i)] > best[m]) { best[m] = best[m ^ (1 << i)]; prev[m] = i; }
    if (sum[m] === 0) best[m]++;
  }
  const out: { from: number; to: number; cents: number }[] = [];
  let group: number[] = [];
  for (let m = full; m; ) {
    group.push(who[prev[m]]); m ^= 1 << prev[m];
    if (sum[m] !== 0) continue;
    const g = group.map((i) => ({ i, v: net[i] })); group = [];
    for (;;) {
      g.sort((a, b) => a.v - b.v);
      const a = g[0], b = g[g.length - 1]; if (a.v === 0) break;
      const cents = Math.min(-a.v, b.v); a.v += cents; b.v -= cents; out.push({ from: a.i, to: b.i, cents });
    }
  }
  return out;
}

// --- home ---
export const FT = 0.3048, YD3 = 0.764554857984, FT3 = 0.028316846592, GAL = 3.785411784, FT2 = 0.09290304;
/** Usual yields printed for ready-mix bags. Cubic meters of mixed concrete per bag. */
export const BAGS: [string, number][] = [["40 lb bag", 0.3 * FT3], ["60 lb bag", 0.45 * FT3], ["80 lb bag", 0.6 * FT3], ["20 kg bag", 0.009], ["25 kg bag", 0.0115]];
export const boxVolume = (l: number, w: number, d: number) => l * w * d;
export const columnVolume = (diameter: number, h: number) => (Math.PI * diameter ** 2 * h) / 4;
export const bagsFor = (m3: number, yieldM3: number) => Math.ceil(m3 / yieldM3 - 1e-9);

export function paintArea(l: number, w: number, h: number, openings: number, ceiling: boolean) {
  const walls = 2 * (l + w) * h;
  return { walls, net: Math.max(0, walls - openings) + (ceiling ? l * w : 0) };
}
/** Gallons and quarts to buy; three quarts become a gallon because that usually costs less. */
export function gallonsQuarts(gal: number) { const q = Math.ceil(gal * 4 - 1e-9), g = Math.floor(q / 4), r = q % 4; return r === 3 ? { gallons: g + 1, quarts: 0 } : { gallons: g, quarts: r }; }

/** Everything in the same length unit. The last tile in a row needs no gap after it. */
export function tiles(l: number, w: number, tl: number, tw: number, gap: number, wastePct: number) {
  const exact = (l * w) / ((tl + gap) * (tw + gap)), across = (l + gap) / (tl + gap), down = (w + gap) / (tw + gap);
  const cut = (n: number, t: number) => { const f = n - Math.floor(n + 1e-9); return f < 1e-9 ? 0 : Math.max(0, f * (t + gap) - gap); };
  const order = Math.ceil(exact * (1 + wastePct / 100) - 1e-9);
  return { exact, order, cols: Math.ceil(across - 1e-9), rows: Math.ceil(down - 1e-9), cutCol: cut(across, tl), cutRow: cut(down, tw) };
}

export type Shape = "rect" | "tri" | "circle" | "l";
/** a, b, c, d: length, width, cut-out length, cut-out width (L shape); base, height (triangle); diameter (circle). */
export function shapeArea(s: Shape, a: number, b: number, c = 0, d = 0) {
  return s === "rect" ? a * b : s === "tri" ? (a * b) / 2 : s === "circle" ? (Math.PI * a * a) / 4 : a * b - c * d;
}
