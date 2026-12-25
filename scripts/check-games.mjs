// Self-check for the games section (run: node --experimental-strip-types scripts/check-games.mjs)
import assert from "node:assert/strict";
import fs from "node:fs";
import * as L from "../src/lib/games/logic.ts";

for (const g of [44, 30]) { const { puzzle, sol } = L.sudokuMake(g); assert.equal(L.sudokuSolve(puzzle).n, 1); assert.deepEqual(L.sudokuSolve(puzzle).sol, sol); }
for (const n of [4, 6, 9]) assert.ok(L.latinOk(L.latin(n), n));
assert.equal(L.visible([2, 1, 4, 3]), 2);
assert.deepEqual(L.runs([1, 1, 0, 1]), [2, 1]); assert.deepEqual(L.runs([0, 0]), [0]);
for (const n of [6, 8, 10]) { const b = L.binaryMake(n); assert.equal(L.binaryCount(b.puzzle, n).n, 1); assert.equal(L.binaryBad(b.sol, n).length, 0); }
for (const n of [6, 7, 8, 9]) { const q = L.queensMake(n); assert.equal(L.queensCount(q.reg, n), 1, `queens ${n}`); }
for (let i = 0; i < 20; i++) {
  const t = L.tentsMake(8); assert.ok(L.tentsOk(8, t.trees, t.tents, t.rows, t.cols));
  const l = L.loopMake(7); assert.ok(L.loopOk(7, l.clue, l.edges)); l.edges.delete([...l.edges][0]); assert.ok(!L.loopOk(7, l.clue, l.edges));
  const b = L.bridgesMake(9, 12); assert.ok(L.bridgesOk(b.need, b.sol));
  const f = L.flowMake(6, 5); assert.equal(new Set(f.flat()).size, 36);
  const k = L.kakuroMake(7); for (const r of k.runs) assert.equal(new Set(r.c.map((c) => k.sol[c])).size, r.c.length); assert.ok(k.given.size < k.sol.filter(Boolean).length / 2);
  const c = L.cagesMake(5); for (const x of c.cages) assert.equal(L.cageValue(x.cells.map((j) => c.sol[j]), x.op), x.target);
  const r = L.boxesMake(8, 8, 3); assert.ok(r.boxes.some((x) => !r.goals.includes(x)));
}
const u = L.unblockMake(6, 10); assert.ok(u.moves > 2); assert.equal(L.unblockSolve(u.blocks), u.moves);
const z = L.mazeMake(10, 10); assert.equal(z.reduce((a, v) => a + [1, 2, 4, 8].filter((b) => v & b).length, 0) / 2, 99);
assert.ok(L.make24([3, 3, 8, 8])); assert.equal(L.make24([1, 1, 1, 1]), null);
assert.equal(L.diceScore([1, 2, 3, 4, 6], 9), 30); assert.equal(L.diceScore([2, 3, 4, 5, 6], 10), 40); assert.equal(L.diceScore([2, 2, 3, 3, 3], 8), 25); assert.equal(L.diceScore([2, 2, 2, 2, 3], 6), 11); assert.equal(L.diceScore([5, 5, 1, 2, 5], 4), 15);

assert.deepEqual(L.bowlScore(Array(12).fill(10)).at(-1), 300); assert.equal(L.bowlScore(Array(21).fill(5)).at(-1), 150); assert.equal(L.bowlScore(Array(10).fill([9, 0]).flat()).at(-1), 90); assert.equal(L.bowlScore([10, 3]).length, 0); assert.equal(L.bowlScore(Array(7).fill(10), 5).at(-1), 150);
assert.equal(L.dartAt(0, -103).pts, 60); assert.equal(L.dartAt(0, -166).pts, 40); assert.equal(L.dartAt(130, 0).pts, 6); assert.equal(L.dartAt(-130, 0).pts, 11); assert.equal(L.dartAt(0, 130).pts, 3); assert.equal(L.dartAt(3, 3).pts, 50); assert.equal(L.dartAt(0, 175).pts, 0);
for (const [n, k] of [[3, 8], [4, 15], [5, 26]]) for (let i = 0; i < 40; i++) { const o = L.oneLineMake(n, k); assert.equal(new Set(o.edges.map(([a, b]) => `${Math.min(a, b)}-${Math.max(a, b)}`)).size, k); assert.ok([0, 2].includes(L.oddDots(o.edges).length)); assert.ok(o.edges.every((e, j) => !j || o.edges[j - 1][1] === e[0])); }

// Chess move generator against published perft counts.
const perft = (s, d) => (d ? L.chessMoves(s).reduce((a, m) => a + perft(L.chessPlay(s, m), d - 1), 0) : 1);
assert.equal(perft(L.chessStart(), 3), 8902);
const kiwi = { b: [..."r...k..r" + "p.ppqpb." + "bn..pnp." + "...PN..." + ".p..P..." + "..N..Q.p" + "PPPBBPPP" + "R...K..R"], w: true, castle: "KQkq", ep: -1 };
assert.equal(perft(kiwi, 1), 48); assert.equal(perft(kiwi, 2), 2039); assert.equal(perft(kiwi, 3), 97862);
const mate = { b: [..."......k." + ".....ppp" + "........".repeat(5) + "R.....K."], w: true, castle: "", ep: -1 };
assert.equal(L.chessBest(mate, 2, 0).t, 0);

// Every listed game has code, a real cover and complete, search-ready text.
const { games } = await import("../src/data/games.ts");
const { readFileSync, statSync } = await import("node:fs");
const coded = [...readFileSync("src/lib/games/index.ts", "utf8").matchAll(/packs\/(\w+)"\), "([^"]+)"/g)].flatMap((m) => {
  const src = readFileSync(`src/lib/games/packs/${m[1]}.ts`, "utf8"), listed = src.slice(src.lastIndexOf("export const games"));
  return m[2].split(" ").map((s) => (assert.ok(new RegExp(`[{,\\s]"?${s}"?\\s*[,:}(]`).test(listed), `${s} is not in ${m[1]}.ts`), s));
});
assert.equal(games.length, 100);
assert.deepEqual(games.map((g) => g.slug).sort(), coded.sort());
for (const k of ["slug", "title", "description"]) assert.equal(new Set(games.map((g) => g[k])).size, 100, `duplicate ${k}`);
for (const g of games) {
  assert.ok(g.title.length <= 62 && g.short.length <= 60 && g.description.length >= 110 && g.description.length <= 170 && g.faq.length >= 2, `${g.slug} text lengths`);
  assert.ok(!/[\u2013\u2014]/.test(JSON.stringify(g)), `${g.slug} long dash`);
  assert.ok(statSync(`public/games/thumbs/${g.slug}.webp`).size < 40000, `${g.slug} cover`);
}
console.log("games ok");
