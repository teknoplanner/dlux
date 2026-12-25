// Self-check for src/lib/tools/x3.ts and tools-x3.ts. Run: node --experimental-strip-types --no-warnings scripts/check-tools-x3.mjs
import assert from "node:assert/strict";
import * as x from "../src/lib/tools/x3.ts";
import { toolsX3 } from "../src/data/tools-x3.ts";
import { tools } from "../src/data/tools.ts";
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);

assert.equal(x.problem([["Price", "", 0, 10], ["Tax", "5", 0, 100]]), "");
assert.match(x.problem([["Price", "", 0.01, 10]]), /enter a number/);
assert.match(x.problem([["Price", "-1", 0, 10]]), /negative/);
assert.match(x.problem([["Price", "0", 0.01, 10]]), /more than 0/);
assert.match(x.problem([["Price", "11", 0, 10]]), /at most 10/);
assert.deepEqual(x.ticks(0, 100), [0, 25, 50, 75, 100]);
assert.deepEqual(x.ticks(-40, 90), [-50, 0, 50, 100]);

// retirement: 10,000 at 7% for 10 years = 19,671.51; spending the safe amount empties the pot at the end age and not before
const R = { age: 30, retire: 40, until: 41, savings: 10000, add: 0, raise: false, pre: 7, post: 7, inflation: 0, spend: 0, income: 0 };
near(x.retirement(R).atRetire, 19671.51);
near(x.retirement({ ...R, inflation: 3 }).real, 19671.51 / 1.03 ** 10);
const P = { age: 35, retire: 65, until: 90, savings: 50000, add: 800, raise: true, pre: 6, post: 4, inflation: 2.5, spend: 0, income: 500 };
const safe = x.retirement(P).safe;
near(x.retirement({ ...P, spend: safe }).runsOutAge, 90, 0.1);
assert.ok(x.retirement({ ...P, spend: safe * 1.02 }).runsOutAge < 90);
near(x.retirement({ ...P, pre: 2.5, post: 2.5, add: 0 }).safe, 50000 / 300 + 500, 1e-6); // return equals inflation: nothing gained
assert.equal(x.retirement({ ...P, spend: 0 }).rows.length, 56);

// investment: 100 a month at 6% for 10 years = 16,387.93
near(x.futureValue(0, 100, 6, 120), 16387.93);
near(x.futureValue(1000, 0, 12, 12), 1126.83);
assert.equal(x.solveMonths(0, 100, 6, 16387.93), 120);
assert.equal(x.solveMonths(0, 100, 0, 1000), 10);
assert.ok(Number.isNaN(x.solveMonths(0, 0, 6, 1000)));
near(x.solveRate(0, 100, 120, 16387.93), 6, 0.001);
near(x.solveRate(1000, 0, 12, 1000), 0, 1e-6);

near(x.inflate(100, 3, 10), 134.39);
near(x.inflate(100, 3, -10), 74.41);
near(x.impliedRate(100, 134.39, 10), 3, 0.001);

const car = x.autoLoan({ price: 30000, trade: 5000, owed: 0, down: 2000, taxPct: 6, fees: 500, taxAfterTrade: true });
assert.deepEqual([car.tax, car.loan], [1500, 25000]);
near(x.loanCost(25000, 6, 60).pay, 483.32);

// 200,000 at 6% over 30 years: 1,199.10 a month, 231,676.38 interest
const am = x.amortize(200000, 6, 360);
near(am.pay, 1199.1); near(am.interest, 231676.38); assert.equal(am.rows.length, 360); assert.equal(am.rows.at(-1).balance, 0);
near(am.rows[0].interest, 1000); near(am.rows[0].principal, 199.1);
const am2 = x.amortize(200000, 6, 360, 200);
assert.equal(am2.rows.length, 252); assert.ok(am2.interest < am.interest);
assert.equal(x.amortize(1200, 0, 12).rows.length, 12);
near(x.amortize(200000, 6, 360, 0, 50000, 12).rows[11].extra, 50000);

// rent or buy with everything at zero: cash buyer of 100,000 against 500 rent. After n years the buyer has 100,000 + 6,000n, the renter 100,000
const Z = { price: 100000, downPct: 100, rate: 0, term: 30, taxPct: 0, maintPct: 0, other: 0, buyPct: 0, sellPct: 0, homePct: 0, rent: 500, rentPct: 0, returnPct: 0 };
const rb = x.rentVsBuy(Z, 10);
near(rb.rows[10].buy, 160000); near(rb.rows[10].rent, 100000); assert.equal(rb.breakEven, 1);
assert.equal(x.rentVsBuy({ ...Z, buyPct: 5, sellPct: 6 }, 10).breakEven, 2); // 11,000 of costs, 6,000 a year saved
near(x.rentVsBuy({ ...Z, downPct: 20, rate: 6 }, 30).monthOne.buy, 479.64);
near(x.rentVsBuy({ ...Z, rent: 0, returnPct: 7 }, 10).rows[10].rent, 100000 * 1.07 ** 10);

const D = [{ balance: 1000, apr: 10, min: 50 }, { balance: 3000, apr: 25, min: 90 }];
const sn = x.debtPlan(D, 100, "snowball"), av = x.debtPlan(D, 100, "avalanche");
assert.deepEqual([sn.order, av.order], [[0, 1], [1, 0]]);
assert.ok(av.interest < sn.interest && sn.cleared[0] < av.cleared[0]);
near(x.debtPlan([{ balance: 1200, apr: 0, min: 100 }], 0, "snowball").months, 12, 0);
assert.equal(x.debtPlan([{ balance: 1000, apr: 24, min: 10 }], 0, "snowball").months, Infinity);
assert.equal(x.debtPlan([{ balance: 5000, apr: 22, min: 200 }], 0, "avalanche").months, x.minimumsOnly([{ balance: 5000, apr: 22, min: 200 }]).months);

const ro = x.roi(10000, 0, 15000, 0, 5);
near(ro.total, 50); near(ro.annual, 8.4472, 0.001);
assert.equal(x.roi(100, 0, 0, 0, 2).annual, -100);

assert.deepEqual(x.breakEven(5000, 25, 15, 1000), { contribution: 10, units: 500, revenue: 12500, targetUnits: 600 });
assert.equal(x.breakEven(5000, 10, 10).units, Infinity);

const T = [{ from: 0, rate: 5 }, { from: 10000, rate: 7 }, { from: 25000, rate: 10 }];
assert.equal(x.commission(30000, T, "slice").total, 500 + 1050 + 500);
assert.equal(x.commission(30000, T, "whole").total, 3000);
assert.equal(x.commission(10000, T, "whole").total, 500);

const fr = x.freelance({ income: 60000, costs: 10000, taxPct: 25, bufferPct: 0, hours: 40, billablePct: 60, weeksOff: 7 });
near(fr.hours, 1080); near(fr.rate, 90000 / 1080);

assert.deepEqual(x.splitCents(100, 3), [34, 33, 33]); assert.deepEqual(x.splitCents(100, 3, 1), [33, 34, 33]);
const b = x.balances(3, [{ cents: 9000, by: 0, for: [0, 1, 2] }, { cents: 2400, by: 1, for: [0, 1, 2] }, { cents: 3600, by: 0, for: [1, 2] }]);
assert.deepEqual(b.net, [8800, -3200, -5600]);
assert.equal(x.settle(b.net).length, 2);
assert.equal(x.settle([500, 300, -300, -500]).length, 2);
assert.equal(x.settle([400, 600, -700, -300, 500, -500]).length, 4); // greedy matching needs the two groups to get here
assert.equal(x.settle([0, 0]).length, 0);
for (let k = 0; k < 200; k++) { // payments must always clear every balance, with at most people - 1 of them
  const n = Array.from({ length: 2 + (k % 9) }, () => Math.round(Math.random() * 2000 - 1000)); n[0] -= n.reduce((p, c) => p + c, 0);
  const pays = x.settle(n), left = [...n]; pays.forEach((p) => { assert.ok(p.cents > 0); left[p.from] += p.cents; left[p.to] -= p.cents; });
  assert.ok(left.every((v) => v === 0) && pays.length < n.length);
}

// 10 x 10 ft slab, 4 in thick: 1.23 cubic yards, 56 bags of 80 lb
const slab = x.boxVolume(10 * x.FT, 10 * x.FT, x.FT / 3);
near(slab / x.YD3, 1.2346, 0.0001); assert.equal(x.bagsFor(slab, x.BAGS[2][1]), 56); assert.equal(x.bagsFor(slab, x.BAGS[1][1]), 75);
near(x.columnVolume(0.3, 3), 0.21206, 0.00001);
assert.deepEqual(x.paintArea(4, 3, 2.5, 5, true), { walls: 35, net: 42 });
assert.deepEqual(x.gallonsQuarts(1.6), { gallons: 2, quarts: 0 }); assert.deepEqual(x.gallonsQuarts(2.1), { gallons: 2, quarts: 1 });
const ti = x.tiles(300, 200, 30, 20, 0, 10);
near(ti.exact, 100, 1e-9); assert.deepEqual([ti.order, ti.cols, ti.rows, ti.cutCol], [110, 10, 10, 0]);
near(x.tiles(305, 200, 30, 20, 0, 0).cutCol, 5, 1e-9);
near(x.shapeArea("circle", 10, 0), 78.54); assert.equal(x.shapeArea("tri", 10, 6), 30); assert.equal(x.shapeArea("l", 10, 8, 4, 3), 68);
console.log("x3 logic ok");

assert.equal(toolsX3.length, 20);
for (const t of toolsX3) {
  assert.ok(t.title.length <= 60, `${t.slug} title ${t.title.length}`);
  assert.ok(t.description.length >= 120 && t.description.length <= 165, `${t.slug} description ${t.description.length}`);
  assert.ok(t.steps.length === 3 && t.about.body.length === 2 && t.faq.length >= 3, t.slug);
  assert.ok(!/[–—]|seamless|ultimate|powerful|effortless/i.test(JSON.stringify(t)), `${t.slug} wording`);
  for (const k of ["slug", "title", "description", "name"]) assert.equal(tools.filter((o) => o[k] === t[k]).length, 1, `${t.slug} duplicate ${k}`);
}
console.log("x3 texts ok");
