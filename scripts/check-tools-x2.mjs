// Self-check for src/lib/tools/x2.ts (run: node --experimental-strip-types --no-warnings scripts/check-tools-x2.mjs)
import assert from "node:assert/strict";
import fs from "node:fs";
import * as x from "../src/lib/tools/x2.ts";
import { distanceKm } from "../src/lib/tools/live.ts";
const near = (a, b, e, msg = "") => assert.ok(Math.abs(a - b) <= e, `${msg} ${a} != ${b}`);
const eq = assert.equal;

// Words
const list = fs.readFileSync(new URL("../public/tools/words.txt", import.meta.url), "utf8").split("\n");
assert.ok(list.length > 172000 && list.every((w) => /^[a-z]+$/.test(w) && x.cleanWord(w)));
for (const w of ["crackerjack", "homonym", "coonskin", "jewel", "spice", "gypsum", "niggle"]) assert.ok(x.cleanWord(w), w);
const made = x.unscramble(list, "listen").filter((r) => r.word.length === 6).map((r) => r.word);
assert.deepEqual(made, ["elints", "enlist", "inlets", "listen", "silent", "tinsel"]);
assert.deepEqual(x.unscramble(["zebra", "quiz", "aa"], "?uiz"), [{ word: "quiz", blanks: [0] }]);
assert.deepEqual(x.unscramble(["art", "rat", "tar", "at"], "tra", { starts: "t" }).map((r) => r.word), ["tar"]);
eq(x.unscramble(list, "").length, 0);
eq(x.crossPattern("C_T.s 9"), "c?t?s?");

// Syllables: a spread of rule and exception words
const SY = "cat:1 the:1 fire:1 walked:1 wanted:2 table:2 little:2 people:2 business:2 something:2 every:2 family:3 beautiful:3 banana:3 area:3 idea:3 science:2 create:2 created:3 reaction:3 quiet:2 being:2 lion:2 rhythm:2 prism:2 chocolate:3 horses:2 boxes:2 watches:2 makes:1 settled:2 called:1 people's:2 queue:1 technique:2 basement:2 homework:2 useless:2 lonely:2 agreement:3 society:4 radio:3 million:2 previous:3 delicious:3 spontaneous:4 education:4 university:5 organization:5 encyclopedia:6 responsibility:6 refrigerator:5 constructor:3 café:2 naïve:2 well-known:2 don't:1 played:1 player:2 fluid:2 poem:2";
for (const p of SY.split(" ")) { const [w, n] = p.split(":"); eq(x.syllables(w), +n, w); }
eq(x.syllables("123"), 0);

// Readability, worked by hand: 2 sentences, 9 words, 10 syllables
const r = x.readability("The cat sat on the mat. Dogs run quickly.");
eq(r.words, 9); eq(r.sentences.length, 2); eq(r.syllables, 10);
near(r.ease, 206.835 - 1.015 * 4.5 - 84.6 * (10 / 9), 1e-9); near(r.grade, 0.39 * 4.5 + 11.8 * (10 / 9) - 15.59, 1e-9);
eq(x.sentencesOf("Dr. Smith paid $3.50 to Mr. Lee. He left at 5 p.m. on Friday! Why?").length, 3);
eq(x.readability("  "), null); eq(x.easeBand(65)[0], "Plain English");

// Citations
const base = { kind: "journal", authors: [], title: "", site: "", url: "", y: "", m: 0, d: "", accessed: "", publisher: "", edition: "", journal: "", volume: "", issue: "", pages: "", doi: "" };
const run = (c, s) => { const k = x.cite({ ...base, ...c }, s, x.styledTitle(c.title, s)); return [x.segHtml(k.full), x.segText(k.short)]; };
const J = { kind: "journal", authors: [{ first: "Jane A.", last: "Doe" }, { first: "Jean-Paul", last: "Roe" }], title: "Sleep and memory in adults", journal: "Journal of Sleep", volume: "12", issue: "3", pages: "854-858", y: "2020", doi: "https://doi.org/10.1000/xyz123" };
assert.deepEqual(run(J, "apa"), ["Doe, J. A., &amp; Roe, J.-P. (2020). Sleep and memory in adults. <i>Journal of Sleep, 12</i>(3), 854–858. https://doi.org/10.1000/xyz123", "(Doe & Roe, 2020)"]);
eq(run(J, "mla")[0], "Doe, Jane A., and Jean-Paul Roe. “Sleep and Memory in Adults.” <i>Journal of Sleep</i>, vol. 12, no. 3, 2020, pp. 854–58, https://doi.org/10.1000/xyz123.");
assert.deepEqual(run(J, "chicago"), ["Doe, Jane A., and Jean-Paul Roe. “Sleep and Memory in Adults.” <i>Journal of Sleep</i> 12, no. 3 (2020): 854–858. https://doi.org/10.1000/xyz123.", "1. Jane A. Doe and Jean-Paul Roe, “Sleep and Memory in Adults,” Journal of Sleep 12, no. 3 (2020): 854–858, https://doi.org/10.1000/xyz123."]);
const B = { kind: "book", authors: [{ first: "Stephen", last: "Hawking" }], title: "A Brief History of Time", publisher: "Bantam Books", y: "1998", edition: "2" };
assert.deepEqual(run(B, "apa"), ["Hawking, S. (1998). <i>A brief history of time</i> (2nd ed.). Bantam Books.", "(Hawking, 1998)"]);
eq(run(B, "mla")[0], "Hawking, Stephen. <i>A Brief History of Time</i>. 2nd ed., Bantam Books, 1998.");
eq(run(B, "chicago")[0], "Hawking, Stephen. <i>A Brief History of Time</i>. 2nd ed. Bantam Books, 1998.");
eq(run(B, "chicago")[1], "1. Stephen Hawking, A Brief History of Time, 2nd ed. (Bantam Books, 1998), page.");
const W = { kind: "website", authors: [{ first: "", last: "World Health Organization" }], title: "Physical activity", site: "World Health Organization", url: "https://www.who.int/x", y: "2024", m: 6, d: "26", accessed: "2026-12-25" };
assert.deepEqual(run(W, "apa"), ["World Health Organization. (2024, June 26). <i>Physical activity</i>. https://www.who.int/x", "(World Health Organization, 2024)"]);
eq(run(W, "mla")[0], "“Physical Activity.” <i>World Health Organization</i>, 26 June 2024, www.who.int/x. Accessed 25 Dec. 2026.");
eq(run(W, "chicago")[0], "World Health Organization. “Physical Activity.” June 26, 2024. https://www.who.int/x.");
assert.deepEqual(run({ kind: "website", title: "What is DNA?", site: "Gene Site", url: "https://g.org" }, "apa"), ["<i>What is DNA?</i> (n.d.). Gene Site. https://g.org", "(What is DNA?, n.d.)"]);
const many = Array.from({ length: 22 }, (_, i) => ({ first: "A", last: `L${i + 1}` }));
assert.ok(run({ ...B, authors: many }, "apa")[0].includes("L19, A., . . . L22, A. (1998)"));
assert.ok(run({ ...B, authors: many }, "mla")[0].startsWith("L1, A, et al. <i>")); assert.ok(run({ ...B, authors: many }, "chicago")[0].startsWith("L1, A, A L2, A L3, et al. <i>"));
eq(x.sentenceCase("NASA And The iPhone: A New Story"), "NASA and the iPhone: A new story"); eq(x.titleCase("the lord of the rings: a study"), "The Lord of the Rings: A Study");
eq(x.mlaPages("103-104"), "103–04"); eq(x.mlaPages("395-401"), "395–401"); eq(x.mlaPages("12-18"), "12–18"); eq(x.mlaPages("1608-1774"), "1608–774");
assert.deepEqual(x.splitName("Ludwig van Beethoven"), { first: "Ludwig", last: "van Beethoven" }); assert.deepEqual(x.splitName("Doe, Jane"), { first: "Jane", last: "Doe" });
assert.ok(x.validIsbn("978-0-14-032872-1") && x.validIsbn("0140328726") && x.validIsbn("080442957X") && !x.validIsbn("9780140328722"));

// Links
for (const u of ["dQw4w9WgXcQ", "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=4s", "https://m.youtube.com/watch?app=desktop&v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?si=abc", "https://youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0", "https://www.youtube.com/live/dQw4w9WgXcQ", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ", "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg", "https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=x"]) eq(x.youtubeId(u), "dQw4w9WgXcQ", u);
for (const u of ["", "hello", "https://youtube.com/@channel", "https://youtube.com/watch?v=short", "https://example.com/abcdefghijk"]) eq(x.youtubeId(u), null, u);
eq(x.waNumber("+62 812-3456-7890").digits, "6281234567890"); eq(x.waNumber("0044 (0)20 7946 0958").digits, "442079460958"); assert.ok(x.waNumber("0812345678").error && x.waNumber("12").error && x.waNumber("abc").error);
eq(x.waLink("62812", "Hi & bye?\nok"), "https://wa.me/62812?text=Hi%20%26%20bye%3F%0Aok");

// Places: published qibla directions and city distances
near(x.bearing(-6.2088, 106.8456, 21.4225, 39.8262), 295.15, 0.1); near(x.bearing(40.7128, -74.006, 21.4225, 39.8262), 58.48, 0.1); near(x.bearing(51.5074, -0.1278, 21.4225, 39.8262), 118.99, 0.1);
near(distanceKm(51.5074, -0.1278, 40.7128, -74.006), 5570, 5); eq(x.compassPoint(295), "west-northwest"); eq(x.compassPoint(359), "north");
const mid = x.arc(0, 0, 0, 90, 2)[1]; near(mid[1], 45, 1e-9);
eq(x.dms(40.446111, "lat"), "40°26'46.0\"N"); eq(x.dms(-79.99999999, "lon"), "80°00'00.0\"W");
for (const [t, la, lo] of [["40.4461, -79.9489", 40.4461, -79.9489], ["40°26'46\"N 79°56'56\"W", 40.44611, -79.94889], ["N 40 26.766 W 79 56.933", 40.4461, -79.94888], ["79°56′56″W 40°26′46″N", 40.44611, -79.94889], ["-6.2 106.8", -6.2, 106.8], ["-0 30 0, 10 15 0", -0.5, 10.25], ["Lat: 12.5 Long: 7", 12.5, 7]]) { const p = x.parseCoords(t); near(p.lat, la, 1e-4, t); near(p.lon, lo, 1e-4, t); }
for (const t of ["", "hello", "95, 10", "10, 190", "10 75 0 N 5 0 0 E", "12"]) eq(typeof x.parseCoords(t), "string", t);
eq(x.POSTAL.gb.fix("sw1a 1aa"), "SW1A"); eq(x.POSTAL.gb.fix("M1 1AE"), "M1"); eq(x.POSTAL.gb.fix("EC1A"), "EC1A"); eq(x.POSTAL.jp.fix("1000001"), "100-0001"); eq(x.POSTAL.ca.fix("m5v 3l9"), "M5V");

// Sun: London solstice, timeanddate.com: rise 04:43, set 21:21 BST
const hm = (t, tz) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(t);
const mins = (s) => +s.slice(0, 2) * 60 + +s.slice(3);
const sunCheck = (d, la, lo, tz, rise, set) => { const s = x.sunDay(d, la, lo, tz); near(mins(hm(s.day[0], tz)), mins(rise), 1, d + tz); near(mins(hm(s.day[1], tz)), mins(set), 1, d + tz); eq(x.localDay(s.day[0], tz), d); };
sunCheck("2026-06-21", 51.5074, -0.1278, "Europe/London", "04:43", "21:21");
sunCheck("2026-12-21", 40.7128, -74.006, "America/New_York", "07:16", "16:32");
eq(x.localDay(x.sunDay("2026-03-10", 1.87, -157.4, "Pacific/Kiritimati").noon, "Pacific/Kiritimati"), "2026-03-10");
eq(x.sunDay("2026-06-21", 69.65, 18.96, "Europe/Oslo").hours, 24); eq(x.sunDay("2026-12-21", 69.65, 18.96, "Europe/Oslo").hours, 0); near(x.sunDay("2026-03-20", 0, 0, "UTC").hours, 12.12, 0.03);

// Moon: phase times published by the US Naval Observatory (UTC)
for (const [t, q] of [["2026-01-03T10:03", 2], ["2026-01-18T19:52", 0], ["2026-02-17T12:01", 0], ["2026-03-03T11:38", 2], ["2026-08-12T17:37", 0], ["2026-08-28T04:18", 2], ["2024-04-08T18:21", 0], ["2025-01-13T22:27", 2]]) {
  const at = Date.parse(t + "Z"), p = x.phasesBetween(at - 864e5, at + 864e5).find((v) => v.q === q); assert.ok(p, t); near((p.t - at) / 60000, 0, 3, t);
}
near(x.moonAt(Date.parse("2026-03-03T11:38Z")).lit, 1, 0.01); near(x.moonAt(Date.parse("2026-08-12T17:37Z")).lit, 0, 0.01); near(x.moonAt(Date.parse("1992-04-12T00:00Z")).lit, 0.6786, 0.004);
eq(x.moonAt(Date.parse("2026-03-03T11:38Z")).name, "Full moon");

// Find and replace
const o = { regex: false, matchCase: false, whole: false };
eq(x.findReplace("a.b A.B", "a.b", "$&", o).out, "$& $&"); eq(x.findReplace("cat concat cat's", "cat", "dog", { ...o, whole: true }).out, "dog concat dog's");
eq(x.findReplace("2026-12-25", "(\\d+)-(\\d+)-(\\d+)", "$3/$2/$1$$", { ...o, regex: true }).out, "25/12/2026$"); eq(x.findReplace("a\nb", "^", "> ", { ...o, regex: true }).out, "> a\n> b");
eq(x.findReplace("Aa", "a", "x", { ...o, matchCase: true }).out, "Ax"); assert.throws(() => x.findReplace("a", "(", "", { ...o, regex: true })); eq(x.findReplace("éa", "a", "b", { ...o, whole: true }).out, "éa");

// Reverse
const rv = Object.fromEntries(x.REVERSERS.map(([k, , f]) => [k, f]));
eq(rv.letters("Hi 👨‍👩‍👧 cafe\u0301 🇮🇩"), "🇮🇩 e\u0301fac 👨‍👩‍👧 iH"); eq(rv.words("one two\nthree four"), "two one\nfour three"); eq(rv.each("abc de"), "cba ed"); eq(rv.lines("a\nb"), "b\na"); eq(rv.flip("abc"), "ɔqɐ"); eq(rv.mirror("bd"), "bd");
console.log("tools x2 ok");
