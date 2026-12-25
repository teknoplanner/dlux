// Self-check for src/lib/tools/x4.ts (run: node --experimental-strip-types --no-warnings scripts/check-tools-x4.mjs)
import assert from "node:assert/strict";
import * as t from "../src/lib/tools/x4.ts";
import { ELEMENTS, BY_SYMBOL } from "../src/lib/tools/x4-elements.ts";

const eq = assert.deepEqual, near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} != ${b}`);
const Q = t.parseQ, nears = (a, b, e = 1e-6) => { assert.equal(a.length, b.length, `${a} vs ${b}`); a.forEach((x, i) => near(x, b[i], e)); };

// numbers
eq(Q("-0.25"), [-1n, 4n]); eq(Q("1 1/2"), [3n, 2n]); eq(Q("6/8"), [3n, 4n]); eq(Q("1/0"), null); eq(Q("abc"), null); eq(Q(""), null); eq(Q("."), null);
eq(t.nice(1234.5), "1,234.5"); eq(t.nice(1.5e20), "1.5 × 10²⁰"); eq(t.nice(-0.5), "−0.5"); eq(t.nice(0), "0");

// graphs
const f = (s) => (x) => t.graphY(s, x);
nears(t.zeros(f("x^2-4"), -10, 10), [-2, 2]); nears(t.zeros(f("x^2"), -10.3, 10), [0]); nears(t.zeros(f("sin(x)"), -4, 4), [-Math.PI, 0, Math.PI]);
nears(t.zeros(f("1/x"), -5.03, 5), []); nears(t.zeros(f("tan(x)"), -2, 2), [0]); nears(t.zeros(f("exp(x)-1"), -3, 3.1), [0]); nears(t.zeros(f("x^2+1"), -5, 5), []);
nears(t.zeros((x) => t.graphY("x^2", x) - t.graphY("2x+3", x), -10, 10.01), [-1, 3]); nears(t.zeros(f("(x-1)^2"), -10, 10.07), [1]);
eq(t.cleanFn("y = 2x"), "2x"); eq(t.cleanFn("f(x)=x"), "x"); assert.ok(Number.isNaN(t.graphY("foo", 1)));

// quadratic
const quad = (...a) => t.quadratic(...a.map(Q));
eq(quad("1", "-3", "2").exact, ["1", "2"]); eq(quad("1", "2", "1").exact, ["−1"]); eq(quad("1", "-2", "-1").exact, ["1 − √2", "1 + √2"]);
eq(quad("1", "2", "5").exact, ["−1 − 2i", "−1 + 2i"]); eq(quad("2", "2", "-1").exact, ["(−1 − √3)/2", "(−1 + √3)/2"]); eq(quad("1", "0", "1").exact, ["−i", "i"]);
eq(quad("0", "2", "-3").exact, ["3/2"]); eq(quad("0", "0", "3").kind, "none"); eq(quad("0", "0", "0").kind, "all"); eq(quad("-1", "0", "8").exact, ["−2√2", "2√2"]);
eq(quad("1", "1", "1").exact, ["(−1 − √3i)/2".replace("√3i", "i√3"), "(−1 + i√3)/2"]); eq(quad("0.5", "-1.5", "1").exact, ["1", "2"]); eq(quad("-2", "4", "1").vertex.map(t.qstr), ["1", "3"]);
eq(quad("1", "100000000", "1").approx[1], "−1 × 10⁻⁸"); eq(t.squarePart(72n), [6n, 2n]);

// triangle
const tri = (m, v) => t.triangle(m, v);
let [r] = tri("SSS", { a: 3, b: 4, c: 5 }); near(r.C, 90); near(r.A, 36.87); near(t.triArea(r), 6);
[r] = tri("SAS", { a: 5, C: 60, b: 5 }); near(r.c, 5); near(r.A, 60);
[r] = tri("ASA", { A: 30, c: 10, B: 60 }); near(r.a, 5); near(r.b, 8.66);
[r] = tri("AAS", { A: 30, B: 60, a: 5 }); near(r.c, 10);
let two = tri("SSA", { a: 6, b: 8, A: 40 }); eq(two.length, 2); near(two[0].B, 58.99, 0.02); near(two[1].B, 121.01, 0.02); near(two[0].c, 9.22, 0.01); near(two[1].c, 3.04, 0.01);
eq(tri("SSA", { a: 4, b: 8, A: 30 }).length, 1); eq(tri("SSA", { a: 9, b: 8, A: 40 }).length, 1); eq(typeof tri("SSA", { a: 3, b: 8, A: 30 }), "string"); eq(tri("SSA", { a: 8, b: 8, A: 40 }).length, 1);
eq(typeof tri("SSS", { a: 1, b: 2, c: 3 }), "string"); eq(typeof tri("ASA", { A: 100, c: 1, B: 90 }), "string"); eq(typeof tri("SSS", { a: 1, b: 2 }), "string"); eq(typeof tri("SSA", { a: 5, b: 8, A: 120 }), "string");

// circle and solids
near(t.radiusFrom("a", Math.PI * 25), 5); near(t.radiusFrom("c", 10 * Math.PI), 5); const s = t.sector(10, 90); near(s.arc, 15.708); near(s.area, 78.54); near(s.chord, 14.142); near(s.segment, 28.54);
const S = t.SOLIDS; near(S.sphere.v([3]), 113.097); near(S.sphere.a([3]), 113.097); near(S.cone.v([3, 4]), 37.699); near(S.cone.a([3, 4]), 75.398); near(S.cylinder.v([2, 5]), 62.832); near(S.cylinder.a([2, 5]), 87.965);
near(S.pyramid.v([6, 6, 4]), 48); near(S.pyramid.a([6, 6, 4]), 96); near(S.box.a([2, 3, 4]), 52); near(S.cube.a([2]), 24);

// primes
eq(t.primeFactors(360), [[2, 3], [3, 2], [5, 1]]); eq(t.primeFactors(1), []); eq(t.primeFactors(97), [[97, 1]]);
eq(t.primeFactors(9007199254740991), [[6361, 1], [69431, 1], [20394401, 1]]); eq(t.primeFactors(9007195909437503 - 0), t.primeFactors(9007195909437503));
const sq = 94906249; eq(t.primeFactors(sq * sq).reduce((x, [p, e]) => x * p ** e, 1), sq * sq); eq(t.primeFactors(94906247 * 94906249 > t.MAX_INT ? 4 : 4), [[2, 2]]);
const t0 = Date.now(); for (let i = 0; i < 60; i++) { const n = t.MAX_INT - i * 7; eq(t.primeFactors(n).reduce((x, [p, e]) => x * BigInt(p) ** BigInt(e), 1n), BigInt(n)); } assert.ok(Date.now() - t0 < 6000, "slow factoring");
let c = 0; for (let i = 0; i < 100000; i++) if (t.isPrime(i)) c++; eq(c, 9592); for (const n of [2047, 3215031751, 341550071728321]) assert.ok(!t.isPrime(n)); assert.ok(t.isPrime(9007199254740881));
eq(t.divisors(t.primeFactors(28)), [1, 2, 4, 7, 14, 28]); eq(t.nextPrime(28, 1), 29); eq(t.nextPrime(28, -1), 23); eq(t.nextPrime(2, -1), null); eq(t.nextPrime(t.MAX_INT, 1), null);
const e = t.euclid(48, 180); eq(e.gcd, 12); eq(e.steps[0], [180, 48, 3, 36]); eq(t.lcmAll([4, 6, 10]), 60n);

// ratio
eq(t.simplifyRatio(["0.5", "1.5", "2"].map(Q)), [1n, 3n, 4n]); eq(t.simplifyRatio(["1/2", "1/3"].map(Q)), [3n, 2n]); eq(t.simplifyRatio([Q("0"), Q("0")]), null);
eq(t.qstr(t.solveProportion([Q("3"), Q("4"), Q("9"), null]).x), "12"); eq(t.qstr(t.solveProportion([null, Q("4"), Q("9"), Q("12")]).x), "3"); eq(t.qstr(t.solveProportion([Q("3"), null, Q("9"), Q("12")]).x), "4"); eq(t.qstr(t.solveProportion([Q("3"), Q("4"), null, Q("12")]).x), "9"); eq(t.solveProportion([Q("0"), Q("4"), Q("9"), null]), null);

// matrices
const m = (rows) => rows.map((x) => x.map((y) => Q(String(y)))), str = (x) => x.map((y) => y.map(t.qstr));
const A = m([[2, 1, -1], [-3, -1, 2], [-2, 1, 2]]); eq(t.qstr(t.reduce(A).det), "−1"); eq(str(t.mmul(A, t.inverse(A).inv)), str(m([[1, 0, 0], [0, 1, 0], [0, 0, 1]])));
eq(str(t.inverse(m([[1, 2], [3, 4]])).inv), [["−2", "1"], ["3/2", "−1/2"]]); eq(t.reduce(m([[1, 2], [2, 4]])).rank, 1); eq(t.inverse(m([[1, 2], [2, 4]])).inv, null); eq(t.qstr(t.reduce(m([[0, 1], [1, 0]])).det), "−1"); eq(t.qstr(t.reduce(m([[1, 2], [2, 4]])).det), "0");
eq(str(t.mmul(m([[1, 2], [3, 4]]), m([[5, 6], [7, 8]]))), [["19", "22"], ["43", "50"]]); eq(str(t.transpose(m([[1, 2, 3]]))), [["1"], ["2"], ["3"]]);

// counting
eq(t.perm(10, 3), 720n); eq(t.comb(49, 6), 13983816n); eq(t.permRep(10, 4), 10000n); eq(t.combRep(5, 3), 35n); eq(t.comb(3, 5), 0n); eq(t.perm(3, 5), 0n); eq(t.comb(5, 0), 1n);
eq(t.listChoices(4, 2, false, false), ["AB", "AC", "AD", "BC", "BD", "CD"]); eq(t.listChoices(3, 2, true, true).length, 9); eq(t.listChoices(3, 2, false, true).length, 6); eq(t.listChoices(4, 2, true, false).length, 12);

// long division
let d = t.longDivision("1234", "7", 0); eq(d.whole, 176n); eq(t.qstr(d.remainder), "2"); eq(d.steps.map((x) => x.digit), [1, 7, 6]); eq(d.decimal.cycle, "285714");
d = t.longDivision("12.5", "0.5", 0); eq(d.whole, 25n); eq(d.remainder[0], 0n); d = t.longDivision("1", "8", 6); eq(d.quot.join(""), "0125"); eq(d.last, 0n); eq(d.decimal, { whole: 0n, head: "125", cycle: "" });
d = t.longDivision("5", "6", 3); eq(d.decimal, { whole: 0n, head: "8", cycle: "3" }); eq(typeof t.longDivision("5", "0", 1), "string"); eq(typeof t.longDivision("x", "2", 1), "string"); eq(t.longDivision("3", "7", 0).steps.length, 1);
eq(t.repeating([1n, 97n]).cycle.length, 96);

// significant figures
const sf = (x) => t.parseSig(x).sig; eq(sf("0.00450"), 3); eq(sf("4500"), 2); eq(sf("4500."), 4); eq(sf("1.0020"), 5); eq(sf("6.022e23"), 4); eq(sf("4.50 x 10^3"), 3); eq(sf("3×10⁻⁵"), 1); eq(t.parseSig("1.2.3"), null); eq(t.parseSig(""), null);
eq(t.notations(t.parseSig("0.00450")).sci, "4.50 × 10⁻³"); eq(t.notations(t.parseSig("6.022e23")).eng, "602.2 × 10²¹"); eq(t.notations(t.parseSig("-1,230,000")).plain, "−1,230,000"); eq(t.notations(t.parseSig("5e-7")).eng, "500 × 10⁻⁹"); eq(t.notations(t.parseSig("1.5e4")).plain, "15,000"); eq(t.notations(t.parseSig("3×10⁻⁵")).plain, "0.00003");
const rs = (x, n) => t.notations(t.roundSig(t.parseSig(x), n)); eq(rs("123456", 3).plain, "123,000"); eq(rs("0.0045678", 2).plain, "0.0046"); eq(rs("9.996", 3).plain, "10.0"); eq(rs("2.5", 4).plain, "2.500"); eq(rs("99.99", 1).sci, "1 × 10²");
const op = (a, o, b) => t.notations(t.sigOp(t.parseSig(a), o, t.parseSig(b)).rounded); eq(op("4.56", "×", "1.4").plain, "6.4"); eq(op("12.11", "+", "18.0").plain, "30.1"); eq(op("6.0e3", "÷", "2.0e-2").sci, "3.0 × 10⁵"); eq(op("1.00", "−", "1.00").plain, "0"); eq(t.sigOp(t.parseSig("1"), "÷", t.parseSig("0")), null); eq(op("1.0e3", "+", "5.0e1").sci, "1.1 × 10³"); eq(op("1", "÷", "3.00").plain, "0.3");
eq(t.sigMarks("0.0450").map((x) => x.sig), [false, null, false, true, true, true]); eq(t.sigMarks("1050").map((x) => x.sig), [true, true, true, false]);

// elements and formulas
eq(ELEMENTS.length, 118); eq(new Set(ELEMENTS.map((x) => x.sym)).size, 118); eq([BY_SYMBOL.Fe.group, BY_SYMBOL.Og.z, BY_SYMBOL.He.group, BY_SYMBOL.B.group, BY_SYMBOL.U.group], [8, 118, 18, 13, null]);
const known = (x) => x in BY_SYMBOL, mass = (x) => [...t.parseFormula(x, known)].reduce((a, [k, n]) => a + BY_SYMBOL[k].mass * n, 0);
near(mass("H2O"), 18.015); near(mass("CuSO4·5H2O"), 249.68, 0.02); near(mass("Ca(OH)2"), 74.092); near(mass("C6H12O6"), 180.156); near(mass("K4[Fe(CN)6].3H2O"), 422.39, 0.03); near(mass("NaCl"), 58.44); near(mass("(NH4)2SO4"), 132.13, 0.02); near(mass("H₂SO₄"), 98.07, 0.02); near(mass("Fe0.95O"), 69.05);
for (const bad of ["", "h2o", "Xx", "Ca(OH", "OH)2", "()", "2", "H2O.", "C0", "H-2"]) assert.throws(() => t.parseFormula(bad, known), Error, bad);
eq(t.hill(t.parseFormula("H6C2O", known)).map((x) => x[0]), ["C", "H", "O"]);

// pregnancy: LMP 1 Jan 2026 is due 8 Oct 2026; a 5-day transfer is due 261 days later
const iso = (n) => new Date(n * t.DAY).toISOString().slice(0, 10), due = (mode, day, x) => iso(t.lmpDay(mode, t.dayOf(day), x) + 280);
eq(due("lmp", "2026-01-01", 28), "2026-10-08"); eq(due("lmp", "2026-01-01", 32), "2026-10-12"); eq(due("conception", "2026-01-15", 0), "2026-10-08"); eq(due("ivf", "2026-01-20", 5), "2026-10-08"); eq(due("due", "2026-10-08", 0), "2026-10-08"); eq([97, 98, 195, 196].map(t.trimester), [1, 2, 2, 3]);

// steps, kitchen, shoes
const w = t.walk(10000, t.strideCm(170, "f"), 70, 3, 3.5); near(w.miles, 4.363); near(w.minutes, 87.25, 0.1); near(w.kcal, 356.3, 0.5);
near(t.cook(1, "cup", "g", 120), 120); near(t.cook(1, "cup", "ml", 120), 236.59); near(t.cook(100, "g", "cup", 198), 0.505); near(t.cook(3, "tsp", "tbsp", 1), 1, 1e-9); near(t.cook(1, "lb", "oz", 1), 16, 1e-9);
eq(t.kitchen(1.5), "1 1/2"); eq(t.kitchen(0.333), "1/3"); eq(t.kitchen(2.99), "3"); near(t.amount("1½"), 1.5); near(t.amount("2 1/4"), 2.25);
eq(t.scaleLine("1 1/2 cups flour", 2), "3 cups flour"); eq(t.scaleLine("250 g butter", 1.5), "375 g butter"); eq(t.scaleLine("2-3 eggs", 2), "4-6 eggs"); eq(t.scaleLine("½ tsp salt", 0.5), "1/4 tsp salt"); eq(t.scaleLine("2-3 eggs", 1.5), "3 to 4 1/2 eggs"); eq(t.scaleLine("Salt to taste", 3), "Salt to taste"); eq(t.scaleLine("1 to 2 tbsp oil", 0.5), "1/2 to 1 tbsp oil"); eq(t.scaleLine("- 1 cup milk", 3), "- 3 cup milk");
near(t.c2f(180), 356); near(t.f2c(350), 176.67);
eq(t.shoeFor(t.SHOES.men, 26.2).us, "9"); eq(t.shoeFor(t.SHOES.women, 24.5).us, "8"); eq(t.shoeFor(t.SHOES.men, 40), null); eq(t.shoeFor(t.SHOES.men, 10), null); eq(t.SHOES.men.find((x) => x.us === "9").eu, "42.5");
for (const k of Object.keys(t.SHOES)) t.SHOES[k].forEach((x, i, a) => assert.ok(!i || x.cm > a[i - 1].cm, k + x.us));
console.log("tools x4 ok");
