// Self-check for src/lib/tools/calc.ts (run: node --experimental-strip-types scripts/check-tools.mjs)
import assert from "node:assert/strict";
import * as c from "../src/lib/tools/calc.ts";

const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} != ${b}`);
const s = c.textStats("Hello world. This is a test!\n\nSecond paragraph here.");
assert.equal(s.words, 9); assert.equal(s.sentences, 3); assert.equal(s.paragraphs, 2);
assert.equal(c.textStats("").words, 0);
assert.equal(c.convertCase("the lord of the rings", "title"), "The Lord of the Rings");
assert.equal(c.convertCase("hello WORLD. bye now", "sentence"), "Hello world. Bye now");
assert.equal(c.convertCase("Hello big World", "snake"), "hello_big_world");
assert.equal(c.convertCase("hello big world", "camel"), "helloBigWorld");
near(c.pctOf(15, 200), 30); near(c.whatPct(30, 200), 15); near(c.pctChange(50, 75), 50);
const a = c.ageOn(new Date(2000, 1, 29), new Date(2026, 11, 11));
assert.deepEqual([a.years, a.months, a.days], [26, 9, 12]);
assert.equal(c.daysBetween(new Date(2026, 0, 1), new Date(2026, 11, 31)), 364);
assert.equal(c.daysBetween(new Date(2026, 0, 1), new Date(2026, 11, 31), true), 365);
assert.equal(c.businessDays(new Date(2026, 11, 7), new Date(2026, 11, 13)), 5);
near(c.bmi(70, 1.75), 22.86); assert.equal(c.bmiClass(22.86), "Healthy weight");
near(c.loanPayment(200000, 6, 360), 1199.10);
near(c.loanPayment(1200, 0, 12), 100);
near(c.compound(1000, 5, 10, 1).at(-1).balance, 1628.89);
near(c.compound(1000, 5, 10, 12).at(-1).balance, 1647.01);
near(c.compound(1000, 12, 1, 4).at(-1).balance, 1125.51);
near(c.compound(1000, 5, 10, 365).at(-1).balance, 1648.66);
near(c.compound(0, 0, 2, 12, 100).at(-1).balance, 2400);
assert.deepEqual(c.hexToRgb("#0f0"), [0, 255, 0]); assert.equal(c.rgbToHex(16, 185, 129), "#10b981");
assert.deepEqual(c.rgbToHsl(255, 0, 0), [0, 100, 50]);
near(c.contrast([0, 0, 0], [255, 255, 255]), 21);
near(c.convertUnit(1, "Length", "Mile", "Kilometer"), 1.609344, 1e-6);
near(c.convertUnit(100, "Temperature", "Celsius", "Fahrenheit"), 212);
near(c.convertUnit(1, "Data", "Gibibyte", "Megabyte"), 1073.741824, 1e-6);
for (let i = 0; i < 2000; i++) { const r = c.randInt(3, 7); assert.ok(r >= 3 && r <= 7 && Number.isInteger(r)); }
const pw = c.password(16, { lower: true, upper: true, digits: true, symbols: true }, true);
assert.equal(pw.length, 16); assert.ok(/[a-z]/.test(pw) && /[A-Z]/.test(pw) && /\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw)); assert.ok(!/[lIO01]/.test(pw));
const ff = c.ffSensitivity({ ramGb: 4, hz: 60, screenIn: 6.5, style: "balanced", fingers: 3, scaleMax: 100 });
for (const v of Object.values(ff)) assert.ok(v >= 0 && v <= 100);
assert.ok(ff.general >= ff.scope4x && ff.scope4x >= ff.sniper);
const ff2 = c.ffSensitivity({ ramGb: 4, hz: 60, screenIn: 6.5, style: "balanced", fingers: 3, scaleMax: 200 });
assert.equal(ff2.general, ff.general * 2);
near(c.typingResult("hello world", "hello world", 60000 * 11 / 5 / 60).wpm, 60, 0.5);
near(c.gpa([{ grade: "A", credits: 3 }, { grade: "B", credits: 3 }]), 3.5);
assert.equal(c.toRoman(1994), "MCMXCIV"); assert.equal(c.fromRoman("MCMXCIV"), 1994); assert.ok(Number.isNaN(c.fromRoman("IIII")));
console.log("tools calc ok");

// Registry: every tool has a widget, unique slug, sane metadata, no em dashes.
import fs from "node:fs";
const { tools } = await import("../src/data/tools.ts");
const widgets = fs.readFileSync(new URL("../src/components/tools/ToolWidget.tsx", import.meta.url), "utf8");
const seen = new Set();
for (const t of tools) {
  assert.ok(!seen.has(t.slug), `duplicate ${t.slug}`); seen.add(t.slug);
  assert.ok(widgets.includes(`"${t.slug}"`) || widgets.includes(`  ${t.slug}:`), `no widget for ${t.slug}`);
  assert.ok(t.title.length <= 62, `title too long: ${t.slug} (${t.title.length})`);
  assert.ok(t.description.length >= 110 && t.description.length <= 170, `description length ${t.slug}: ${t.description.length}`);
  assert.ok(t.faq.length >= 3, `faq ${t.slug}`);
  assert.ok(!JSON.stringify(t).includes("—"), `em dash in ${t.slug}`);
}
console.log(`tool registry ok (${tools.length} tools)`);
