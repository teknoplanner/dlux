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
const widgets = ["ToolWidget.tsx", ...[1, 2, 3, 4, 5].map((n) => `x${n}/index.ts`)].map((f) => fs.readFileSync(new URL(`../src/components/tools/${f}`, import.meta.url), "utf8")).join("\n");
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

// Batch 2 maths
const c2 = await import("../src/lib/tools/calc2.ts");
near(c2.bmr("male", 80, 180, 30), 1780); near(c2.bmr("female", 60, 165, 25), 1345.25);
near(c2.discount(80, 25).final, 60); near(c2.discount(100, 20, 10).final, 72); near(c2.discount(100, 20, 10).effectivePct, 28);
near(c2.addTax(100, 11).gross, 111); near(c2.removeTax(111, 11).net, 100);
near(c2.payFromHourly(20, 40).year, 41600); near(c2.hourlyFromYear(41600, 40), 20);
assert.deepEqual(c2.parseNumbers("1, 2.5; 3\n-4 1,5"), [1, 2.5, 3, -4, 1.5]);
const st = c2.stats([2, 4, 4, 4, 5, 5, 7, 9]);
near(st.mean, 5); near(st.median, 4.5); assert.deepEqual(st.mode, [4]); near(st.sd, 2); near(st.sampleSd, 2.138, 0.001);
assert.equal(c2.stats([]), null); assert.deepEqual(c2.stats([1, 2, 3]).mode, []);
assert.deepEqual(c2.fracOp([1, 2], "+", [1, 3]), [5, 6]); assert.deepEqual(c2.fracOp([3, 4], "÷", [3, 8]), [2, 1]);
assert.deepEqual(c2.fracOp([1, 2], "-", [3, 4]), [-1, 4]); assert.equal(c2.fracOp([1, 2], "÷", [0, 3]), null);
assert.deepEqual(c2.ratioOf(1920, 1080), [16, 9]);
near(c2.weightedAverage([{ score: 90, weight: 30 }, { score: 80, weight: 70 }]).avg, 83);
near(c2.finalNeeded(85, 90, 40), 97.5);
assert.equal(c2.parseDuration("1:02:03"), 3723); assert.equal(c2.fmtDuration(3723), "1:02:03"); assert.equal(c2.fmtDuration(305), "5:05");
assert.equal(c2.convertBase("ff", 16), 255n); assert.equal(c2.convertBase("0b1010", 2), 10n); assert.equal(c2.convertBase("12", 2), null);
assert.equal(c2.slugify("Héllo, World & Friends!"), "hello-world-and-friends");
const dd = c2.dedupeLines("b\na\nB\n\na", { ignoreCase: true, trim: true, removeEmpty: true, sort: "az" });
assert.equal(dd.text, "a\nb"); assert.equal(dd.removed, 3);
assert.equal(c2.lorem("words", 5).split(" ").length, 5); assert.ok(c2.lorem("paragraphs", 3).startsWith("Lorem ipsum dolor sit amet"));
assert.equal(c2.lorem("paragraphs", 3).split("\n\n").length, 3);
const teams = c2.splitTeams([1, 2, 3, 4, 5], 2, (a) => a); assert.deepEqual(teams, [[1, 3, 5], [2, 4]]);
assert.equal(c2.shiftMinutes("09:00", "17:30", 30), 480); assert.equal(c2.shiftMinutes("22:00", "06:00"), 480); assert.ok(Number.isNaN(c2.shiftMinutes("25:00", "06:00")));
console.log("tools calc2 ok");

// Batch 3 maths
const c3 = await import("../src/lib/tools/calc3.ts");
near(c3.evaluate("2+3*4"), 14); near(c3.evaluate("(2+3)*4"), 20); near(c3.evaluate("2^3^2"), 512); near(c3.evaluate("-2^2"), -4);
near(c3.evaluate("sin(30)"), 0.5); near(c3.evaluate("sin(pi/6)", false), 0.5); near(c3.evaluate("sqrt(16)+5!"), 124);
near(c3.evaluate("50%"), 0.5); near(c3.evaluate("10%3"), 1); near(c3.evaluate("2pi"), 2 * Math.PI); near(c3.evaluate("log(1000)"), 3);
near(c3.evaluate("3(4)"), 12); near(c3.evaluate("1.5e3"), 1500); near(c3.evaluate("12×3÷4"), 9);
assert.ok(Number.isNaN(c3.evaluate("2+"))); assert.ok(Number.isNaN(c3.evaluate("alert(1)"))); assert.ok(Number.isNaN(c3.evaluate("(1+2")));
near(c3.bodyFatNavy("male", 178, 38, 86), 17.2, 0.05); near(c3.bodyFatNavy("female", 165, 33, 76, 98), 28.93, 0.05);
assert.equal(c3.bodyFatClass("male", 17.2), "Fitness");
near(c3.waterIntakeMl(70, 60, false), 2950);
const bt = c3.bedtimes(new Date(2026, 0, 2, 7, 0), 15); assert.equal(bt[0].at.getHours() * 60 + bt[0].at.getMinutes(), 21 * 60 + 45);
const dd3 = c3.dueDate(new Date(2026, 0, 1)); assert.deepEqual([dd3.getFullYear(), dd3.getMonth(), dd3.getDate()], [2026, 9, 8]);
near(c3.savingsMonthly(1200, 0, 0, 12), 100); near(c3.savingsMonthly(10000, 0, 5, 24), 397.05, 0.05);
const mg = c3.margin(60, 100); near(mg.marginPct, 40); near(mg.markupPct, 66.667, 0.01); near(c3.priceForMargin(60, 40), 100);
near(c3.simpleInterest(1000, 5, 3), 150);
assert.equal(c3.payoff(1000, 20, 10).months, Infinity); const po = c3.payoff(1000, 0, 100); assert.equal(po.months, 10);
const wf = c3.wordFrequency("The cat and the hat. Cat!", true); assert.deepEqual(wf[0], ["cat", 2]);
const df = c3.diffLines("a\nb\nc", "a\nc\nd"); assert.deepEqual(df.map((x) => x.k), ["same", "del", "same", "add"]);
assert.equal(c3.htmlEncode('<a href="x">é</a>'), "&lt;a href=&quot;x&quot;&gt;é&lt;/a&gt;"); assert.equal(c3.htmlEncode("é", true), "&#233;");
near(c3.convertSens(1, "CS2 / CS:GO", "Valorant"), 0.3143, 0.001); near(c3.cmPer360(1, "CS2 / CS:GO", 800), 51.95, 0.05);
console.log("tools calc3 ok");

// Batch 4 maths
const c4 = await import("../src/lib/tools/calc4.ts");
assert.equal(c4.militaryToCivil("1430"), "2:30 PM"); assert.equal(c4.militaryToCivil("00:05"), "12:05 AM"); assert.equal(c4.militaryToCivil("2400"), "12:00 AM"); assert.equal(c4.militaryToCivil("2460"), null);
assert.equal(c4.to24(12, 0, false), 0); assert.equal(c4.to24(12, 30, true), 750);
assert.equal(c4.sumTimes([{ sign: 1, h: 1, m: 30, s: 0 }, { sign: -1, h: 0, m: 45, s: 0 }]), 2700); assert.deepEqual(c4.hms(-3725), { neg: true, h: 1, m: 2, s: 5 });
assert.deepEqual(c4.isoWeek(new Date(2026, 0, 1)), { year: 2026, week: 1 }); assert.deepEqual(c4.isoWeek(new Date(2027, 0, 1)), { year: 2026, week: 53 });
assert.deepEqual(c4.isoWeek(new Date(2024, 11, 30)), { year: 2025, week: 1 }); assert.equal(c4.weeksInYear(2026), 53); assert.equal(c4.weeksInYear(2025), 52);
near(c4.electricityCost(1000, 2, 0.15).day, 0.3); near(c4.electricityCost(100, 24, 0.2).year, 175.2);
near(c4.fuelCost(500, 8, "l100", 1.5).cost, 60); near(c4.fuelCost(300, 30, "mpg", 3.5).cost, 35); near(c4.fuelCost(120, 12, "kml", 10000).fuel, 10);
const ov = c4.ovulation(new Date(2026, 0, 1), 28); assert.equal(ov.ovulation.getDate(), 15); assert.equal(ov.fertileStart.getDate(), 10); assert.equal(ov.nextPeriod.getDate(), 29);
const mc = c4.macros(2000, 70, 1.6, 30); near(mc.protein, 112); near(mc.fat, 66.667, 0.01); near(mc.carbs, 238);
const iw = c4.idealWeight("male", 177.8); near(iw.devine, 73, 0.01); near(iw.robinson, 71, 0.01);
near(c4.oneRepMax(100, 5).epley, 116.667, 0.01); near(c4.oneRepMax(100, 5).brzycki, 112.5); near(c4.oneRepMax(100, 1).epley, 100);
const hz = c4.hrZones(30, 60); assert.equal(hz.max, 190); assert.deepEqual(hz.zones[0], [125, 138]);
assert.equal(c4.textToBinary("Hi"), "01001000 01101001"); assert.equal(c4.binaryToText("01001000 01101001"), "Hi"); assert.equal(c4.binaryToText(c4.textToBinary("é😀")), "é😀"); assert.equal(c4.binaryToText("0101"), null);
assert.equal(c4.numberToWords("1234567"), "one million two hundred and thirty-four thousand five hundred and sixty-seven");
assert.equal(c4.numberToWords("-15"), "minus fifteen"); assert.equal(c4.numberToWords("1000000"), "one million"); assert.equal(c4.numberToWords("1.5"), null);
assert.equal(c4.checkWords("1,250.5"), "One thousand two hundred and fifty and 50/100");
assert.deepEqual(c4.parseCsv('a,b\n"x, y","he said ""hi"""\r\n1,\n'), [["a", "b"], ["x, y", 'he said "hi"'], ["1", ""]]);
assert.deepEqual(c4.csvToJson("name,age,zip\nAna,31,02134\nBo,,x"), [{ name: "Ana", age: 31, zip: "02134" }, { name: "Bo", age: null, zip: "x" }]);
const jw = c4.decodeJwt("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c");
assert.equal(jw.header.alg, "HS256"); assert.equal(jw.payload.name, "John Doe"); assert.equal(c4.decodeJwt("nope"), null);
assert.equal(c4.fancy("Ab1", "Bold"), "𝐀𝐛𝟏"); assert.equal(c4.fancy("hi", "Italic"), "ℎ𝑖"); assert.equal(c4.fancy("abc", "Circled"), "ⓐⓑⓒ"); assert.equal(c4.fancy("hey!", "Upside down"), "¡ʎǝɥ");
assert.equal(c4.fancy("Rex", "Double-struck"), "ℝ𝕖𝕩"); assert.equal(c4.fancy("go", "Small caps"), "ɢᴏ");
console.log("tools calc4 ok");

const lv = await import("../src/lib/tools/live.ts");
assert.deepEqual(lv.wmo(0), ["Clear sky", "clear"]);
assert.equal(lv.wmo(63)[1], "rain");
assert.equal(lv.wmo(96)[1], "storm");
assert.equal(lv.aqiBand(50).label, "Good");
assert.equal(lv.aqiBand(51).label, "Moderate");
assert.equal(lv.aqiBand(420).label, "Hazardous");
assert.equal(lv.convert(100, "USD", "IDR", { USD: 1, IDR: 16000 }), 1600000);
assert.equal(lv.convert(32000, "IDR", "EUR", { USD: 1, IDR: 16000, EUR: 0.9 }), 1.8);
assert.ok(Number.isNaN(lv.convert(1, "USD", "XXX", { USD: 1 })));
assert.equal(lv.timeAgo(0, 90_000), "2 min ago");
assert.equal(Math.round(lv.distanceKm(-6.2088, 106.8456, -6.9175, 107.6191)), 116); // Jakarta to Bandung
console.log("tools live ok");

const pdf = await import("../src/lib/tools/pdf.ts");
assert.deepEqual(pdf.parseRanges("1-3, 5, 8-", 9), [0, 1, 2, 4, 7, 8]);
assert.deepEqual(pdf.parseRanges("3-1 2", 5), [0, 1, 2]);
assert.throws(() => pdf.parseRanges("12", 10), /10 pages/);
assert.throws(() => pdf.parseRanges("a", 10), /not a page/);
assert.equal(pdf.formatRanges([0, 1, 2, 4, 7, 8]), "1-3, 5, 8-9");
const box = pdf.fitImage(1000, 500, "a4", 20); // landscape image goes on a landscape A4
assert.ok(Math.abs(box.pw - 841.89) < 0.01 && Math.abs(box.dw - 801.89) < 0.01 && box.dh <= box.ph - 40);
assert.deepEqual(pdf.fitImage(100, 50, "fit", 0), { pw: 100, ph: 50, x: 0, y: 0, dw: 100, dh: 50 });
console.log("tools pdf ok");
assert.equal(pdf.pageLabel("n", 0, 10), "1");
assert.equal(pdf.pageLabel("page-n-of", 4, 10), "Page 5 of 10");
assert.equal(pdf.pageLabel("n-of", 0, 10, 3), "3 / 12");
const cr = pdf.centeredRotated(300, 400, 200, 0, 0);
assert.equal(cr.x, 200); assert.equal(cr.y, 400);
const r90 = pdf.centeredRotated(300, 400, 200, 0, 90);
assert.ok(Math.abs(r90.x - 300) < 1e-9 && Math.abs(r90.y - 300) < 1e-9);
assert.deepEqual(pdf.cornerXY("br", 600, 800, 40, 12), { x: 532, y: 28 });
assert.deepEqual(pdf.cornerXY("tc", 600, 800, 40, 12), { x: 280, y: 760 });
console.log("tools pdf2 ok");
assert.deepEqual(pdf.parseQr("https://dluckyx.cloud/en/tools/"), { kind: "url", url: "https://dluckyx.cloud/en/tools/", host: "dluckyx.cloud" });
assert.deepEqual(pdf.parseQr(String.raw`WIFI:T:WPA;S:Kopi Kita;P:pass\;123;;`), { kind: "wifi", ssid: "Kopi Kita", pass: "pass;123", type: "WPA" });
assert.equal(pdf.parseQr("hello").kind, "text");
console.log("tools qr ok");
assert.deepEqual(pdf.invoiceTotals([{ desc: "a", qty: 2, price: 150000 }, { desc: "b", qty: 1, price: 50000 }], 11, 50000), { subtotal: 350000, disc: 50000, tax: 33000, total: 333000 });
assert.deepEqual(pdf.invoiceTotals([{ desc: "a", qty: 3, price: 19.99 }], 0, 100), { subtotal: 59.97, disc: 59.97, tax: 0, total: 0 });
console.log("tools invoice ok");
