// Self-check for src/lib/tools/x1.ts (run: node --experimental-strip-types scripts/check-tools-x1.mjs)
import assert from "node:assert/strict";
import * as x from "../src/lib/tools/x1.ts";
import { distanceKm } from "../src/lib/tools/live.ts";

const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} != ${b}`);

assert.equal(x.fromIso("2026-02-30"), null); assert.equal(x.isoDay(x.fromIso("2024-02-29")), "2024-02-29");
assert.equal(x.countdown(((86400 * 2 + 3 * 3600 + 4 * 60 + 5) * 1000)), "2 d 03:04:05"); assert.equal(x.countdown(-5), "00:00:00");
assert.equal(x.daysUntil(new Date(2026, 11, 31, 1), new Date(2026, 11, 25, 23)), 6);

const day = (d) => ({ timings: { Fajr: `${d}T04:14:00+07:00`, Sunrise: `${d}T05:38:00+07:00`, Dhuhr: `${d}T11:53:00+07:00`, Asr: `${d}T15:19:00+07:00`, Maghrib: `${d}T18:07:00+07:00`, Isha: `${d}T19:22:00+07:00` } });
const days = [day("2026-12-25"), day("2026-12-26")];
assert.equal(x.nextPrayer(days, Date.parse("2026-12-25T05:00:00+07:00")).name, "Dhuhr");
assert.deepEqual(x.nextPrayer(days, Date.parse("2026-12-25T20:00:00+07:00")), { name: "Fajr", at: Date.parse("2026-12-26T04:14:00+07:00") });

// Official Umm al-Qura dates
for (const [g, h] of [["2024-07-07", [1446, 1, 1]], ["2024-04-10", [1445, 10, 1]], ["2026-02-18", [1447, 9, 1]], ["2025-06-06", [1446, 12, 10]]]) {
  const t = x.toHijri(x.fromIso(g)); assert.deepEqual([t.y, t.m, t.d], h);
  assert.equal(x.isoDay(x.fromHijri({ y: h[0], m: h[1], d: h[2] })), g);
}
for (let i = 0; i < 60000; i += 37) { const d = new Date(1900, 0, 1 + i); assert.equal(x.isoDay(x.fromHijri(x.toHijri(d))), x.isoDay(d)); }
assert.equal(x.fromHijri({ y: 1700, m: 1, d: 1 }), null); assert.equal(x.fromHijri({ y: 1447, m: 13, d: 1 }), null);

near(x.metalValue(3110.34768, 10, "g", 0.75), 750, 1e-6); near(x.metalValue(3000, 1, "ozt", 1), 3000, 1e-6); near(x.metalValue(3000, 20, "dwt", 1), 3000, 1e-6);
assert.deepEqual(x.seriesStats([2, 4, 3]), { low: 2, high: 4, avg: 3, first: 2, last: 3, changePct: 50 }); assert.equal(x.seriesStats([]), null);
assert.deepEqual(x.ticks(0, 9), [0, 2.5, 5, 7.5, 10]); assert.ok(x.ticks(5, 5).length > 1);

for (const [v, c] of [["1M8GDM9AXKP042788", "X"], ["11111111111111111", "1"], ["1HGCM82633A004352", "3"]]) assert.deepEqual(x.vinCheck(v), { error: "", expected: c, actual: c, ok: true });
assert.equal(x.vinCheck("1HGCM82643A004352").ok, false); assert.match(x.vinCheck("1HGCM8263OA004352").error, /never used/); assert.match(x.vinCheck("123").error, /17/);

assert.equal(x.hostOf("https://www.Example.com/a?b=1"), "www.example.com"); assert.equal(x.hostOf("me@mail.example.org"), "mail.example.org");
assert.equal(x.hostOf("münchen.de"), "xn--mnchen-3ya.de"); for (const b of ["", "hello", "a b.com", "1.2.3.4", "http://"]) assert.equal(x.hostOf(b), null, b);
assert.equal(x.registrable("www.bbc.co.uk"), "bbc.co.uk"); assert.equal(x.registrable("docs.google.com"), "google.com"); assert.equal(x.registrable("co.uk"), "co.uk");
const rd = x.readRdap({ events: [{ eventAction: "registration", eventDate: "1997-09-15T04:00:00Z" }], entities: [{ roles: ["registrar"], vcardArray: ["vcard", [["fn", {}, "text", "MarkMonitor Inc."]]] }], nameservers: [{ ldhName: "NS1.GOOGLE.COM" }] });
assert.equal(rd.registrar, "MarkMonitor Inc."); assert.equal(rd.created.getUTCFullYear(), 1997); assert.equal(rd.expires, null); assert.deepEqual(rd.ns, ["ns1.google.com"]);
assert.deepEqual(x.ageYmd(new Date("2000-01-31T00:00Z"), new Date("2001-03-01T00:00Z")), { y: 1, m: 1, d: 1 });
assert.equal(x.cleanTxt('"v=spf1 " "-all"'), "v=spf1 -all"); assert.equal(x.ttlText(300), "5 min");

assert.equal(x.leakCount("0018A45C4D1DEF81644B54AB7F969B88D65:21\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:9\r\n", "1e4c9b93f3f0682250b6cf8331b7ee68fd8"), 9); assert.equal(x.leakCount("", "A"), 0);

// ISS: predicted positions against wheretheiss.at (SGP4) for the same times
const real = [[1798173000, 3.10757, -84.02762, 421.5], [1798173005, 3.36193, -83.84771, 421.5], [1798174000, 47.04038, -32.99575, 422.3], [1798175000, 34.92644, 51.70325, 415.3], [1798177000, -51.19927, 154.85516, 434.9], [1798179000, 24.44436, -90.92175, 420.7], [1798184000, -4.07427, -136.28172, 422.6], [1798194000, -50.42127, 112.33563, 436.0]];
const at = x.orbit({ t: real[0][0], lat: real[0][1], lon: real[0][2] }, { t: real[1][0], lat: real[1][1], lon: real[1][2] }, real[1][3]);
for (const [t, lat, lon] of real) { const p = at(t), km = distanceKm(p.lat, p.lon, lat, lon); console.log(`  iss +${Math.round((t - real[1][0]) / 60)} min: off by ${Math.round(km)} km`); assert.ok(km < 150 + (t - real[1][0]) * 0.05, `${km}`); }
near(x.reachKm(420, 0), 2255, 25); assert.ok(x.reachKm(420, 10) < 1500); assert.equal(x.wrapLon(190), -170);

for (const [lat, lon, m] of [[64.84, -147.7, 65.1], [69.65, 18.96, 67.2], [64.15, -21.94, 64.1], [55.95, -3.19, 53], [44.98, -93.27, 54.1], [51.5, -0.1, 47.4], [-42.88, 147.3, -53.6]]) near(x.magLat(lat, lon), m, 1.1); // traced IGRF-14 values
near(x.magLat(-6.2, 106.8), -16, 3);
near(x.ovalEdge(5), 56.3, 0.1); assert.equal(x.auroraChance(66, 5).level, 3); assert.equal(x.auroraChance(16, 9).level, 0); assert.equal(x.kpNeeded(16), null); assert.equal(x.kpNeeded(66), 0);
assert.equal(x.kpLabel(5), "Minor storm (G1)");

assert.equal(x.barcodeError("3017620422003"), ""); assert.equal(x.barcodeError("036000291452"), ""); assert.match(x.barcodeError("3017620422004"), /last digit/); assert.match(x.barcodeError("123"), /3/);
assert.equal(x.asIsbn("978-0-441-17271-9"), "9780441172719"); assert.equal(x.asIsbn("dune"), null);
near(x.inflate(100, new Map([[2021, 10], [2022, 5]]), 2020, 2022), 115.5); assert.equal(x.inflate(100, new Map([[2022, 5]]), 2020, 2022), null);
near(x.terminatorLat(0, 23.44, 0), -66.56, 0.01); near(x.terminatorLat(90, 23.44, 0), 0, 0.01);
assert.equal(x.foodLevel("sugars", 56.3), "High"); assert.equal(x.foodLevel("salt", 0.107), "Low"); assert.equal(x.foodLevel("fat", 17.5), "Medium"); assert.equal(x.foodLevel("fiber", 5), null); assert.equal(x.foodLevel("sugars", 12, true), "High"); assert.equal(x.foodLevel("sugars", 12), "Medium"); assert.equal(x.foodLevel("salt", 0.3, true), "Low");
console.log("tools x1 ok");
