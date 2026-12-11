// Self-check for src/lib/worksheet.ts: answers correct, ranges respected, no-regroup honoured, seeds reproducible.
import assert from "node:assert/strict";
import { generate } from "../src/lib/worksheet.ts";

const ops = ["add", "sub", "mul", "div", "mix"];
for (const op of ops) for (const max of [10, 20, 100, 1000]) for (const noRegroup of [false, true]) {
  const o = { op, max, count: 50, noRegroup };
  const ps = generate(o, 12345);
  assert.equal(ps.length, 50);
  assert.deepEqual(ps, generate(o, 12345));
  for (const { a, b, op: p, answer } of ps) {
    const real = { add: a + b, sub: a - b, mul: a * b, div: a / b }[p];
    assert.equal(answer, real, `${a}${p}${b}`);
    assert.ok(Number.isInteger(answer) && answer >= 0);
    if (p === "add") assert.ok(answer <= max);
    if (p === "sub" || p === "add") assert.ok(a <= max);
    if (noRegroup && p === "add") for (let x = a, y = b; x || y; x = Math.floor(x / 10), y = Math.floor(y / 10)) assert.ok(x % 10 + y % 10 <= 9, `${a}+${b}`);
    if (noRegroup && p === "sub") for (let x = a, y = b; x || y; x = Math.floor(x / 10), y = Math.floor(y / 10)) assert.ok(x % 10 >= y % 10, `${a}-${b}`);
  }
}
console.log("worksheet generator ok");
