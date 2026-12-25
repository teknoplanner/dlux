// Self-check for src/lib/tools/x5.ts. Run: node --experimental-strip-types --no-warnings scripts/check-tools-x5.mjs
import assert from "node:assert/strict";
import * as x from "../src/lib/tools/x5.ts";
import { contrast, hexToRgb } from "../src/lib/tools/calc.ts";
import { parseCsv } from "../src/lib/tools/calc4.ts";
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) <= e, `${a} vs ${b}`);
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// crop
assert.deepEqual(x.fitCrop(400, 300, 1), { x: 50, y: 0, w: 300, h: 300 });
assert.deepEqual(x.dragCrop({ x: 0, y: 0, w: 100, h: 100 }, "move", 900, -5, 400, 300), { x: 300, y: 0, w: 100, h: 100 });
for (const ratio of [0, 1, 0.8, 16 / 9, 35 / 45]) for (const g of ["n", "s", "e", "w", "ne", "nw", "se", "sw", "move"]) for (let i = 0; i < 300; i++) {
  if (ratio && g.length === 1) continue;
  const c = x.dragCrop(x.fitCrop(400, 300, ratio), g, rand() * 900 - 450, rand() * 900 - 450, 400, 300, ratio), e = 1e-6;
  assert.ok(c.x >= -e && c.y >= -e && c.x + c.w <= 400 + e && c.y + c.h <= 300 + e && c.w >= 11 && c.h >= 9, JSON.stringify([ratio, g, c]));
  if (ratio) near(c.w / c.h, ratio);
}
assert.deepEqual(x.cover(200, 100, 50, 50), { x: 50, y: 0, w: 100, h: 100 });
for (const [n, ls] of Object.entries(x.LAYOUTS)) for (const l of ls) { assert.equal(l.length, +n); near(l.reduce((s, c) => s + c[2] * c[3], 0), 1); }
assert.deepEqual(x.cellRect([0.5, 0, 0.5, 1], 210, 110, 10), { x: 110, y: 10, w: 90, h: 90 });
assert.deepEqual(x.wrapText("one two three\nabcdefghijkl", 7, (s) => s.length), ["one two", "three", "abcdefg", "hijkl"]);

// colors
const px = [...Array(70).fill([255, 0, 0, 255]), ...Array(30).fill([0, 0, 255, 255]), ...Array(50).fill([0, 255, 0, 0])].flat();
assert.deepEqual(x.palette(px, 5), [{ hex: "#ff0000", share: 0.7 }, { hex: "#0000ff", share: 0.3 }]);
assert.equal(x.hslToHex(158, 64, 52), "#36d399"); assert.equal(x.hslToHex(0, 100, 50), "#ff0000"); assert.equal(x.hslToHex(-120, 100, 50), "#0000ff");
assert.equal(x.harmony("#ff0000", "Triadic")[1], "#00ff00"); assert.equal(x.harmony("#ff0000", "Complementary")[3], "#00ffff");
assert.equal(Object.fromEntries(x.shades("#10b981"))[500], "#10b981");
near(contrast([0, 0, 0], [255, 255, 255]), 21); near(contrast(hexToRgb("#777777"), [255, 255, 255]), 4.48, 0.005); // the well-known near miss
assert.deepEqual(x.nearestPassing(hexToRgb("#777777"), [255, 255, 255], 4.5), hexToRgb("#767676"));
assert.equal(x.nearestPassing([128, 128, 128], [119, 119, 119], 7), null);
assert.equal(x.gradientCss("linear", 90, [{ color: "#fff", pos: 100 }, { color: "#000", pos: 0 }]), "linear-gradient(90deg, #000 0%, #fff 100%)");

// svg
assert.deepEqual(x.svgSize('<?xml version="1.0"?><!-- <svg width="9"> --><svg viewBox="0 0 24 12" width="48">'), { w: 48, h: 24 });
assert.deepEqual(x.svgSize('<svg width="1in" height="2.54cm"/>'), { w: 96, h: 96 }); assert.deepEqual(x.svgSize('<svg width="100%" viewBox="0 0 10 20"/>'), { w: 10, h: 20 });
assert.equal(x.svgSize("hello"), null);
assert.equal(x.sizedSvg('<svg width="10" height="20" stroke-width="2"><g/></svg>', 100, 200), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 20" width="100" height="200" stroke-width="2"><g/></svg>');

// containers
assert.equal(x.crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
const ico = x.buildIco([{ size: 16, data: new Uint8Array([1, 2]) }, { size: 256, data: new Uint8Array([3]) }]);
assert.deepEqual([...ico.slice(0, 22)], [0, 0, 1, 0, 2, 0, 16, 16, 0, 0, 1, 0, 32, 0, 2, 0, 0, 0, 38, 0, 0, 0]); assert.deepEqual([...ico.slice(-3)], [1, 2, 3]); assert.equal(ico[22], 0);

// barcodes
assert.equal(x.C128.length, 107); assert.equal(new Set(x.C128).size, 107);
x.C128.slice(0, 106).forEach((w) => { assert.equal([...w].reduce((a, b) => a + +b, 0), 11, w); assert.equal((+w[0] + +w[2] + +w[4]) % 2, 0, w); });
assert.equal(x.code128Values("PJJ123C").at(-2), 55); // start B; 54 with start A in the published example
assert.deepEqual(x.code128Values("12345678"), [105, 12, 34, 56, 78, (105 + 12 + 68 + 168 + 312) % 103, 106]);
assert.deepEqual(x.code128Values("AB123456").slice(0, 7), [104, 33, 34, 99, 12, 34, 56]);
assert.equal(x.barcode("code128", "A").bits, "11010010000" + "10100011000" + "10001011000" + "1100011101011");
assert.equal(x.eanCheck("590123412345"), 7); assert.equal(x.eanCheck("400638133393"), 1); assert.equal(x.eanCheck("03600029145"), 2);
assert.equal(x.barcode("ean13", "5901234123457").bits, "10100010110100111011001100100110111101001110101010110011011011001000010101110010011101000100101"); // Wikipedia example
assert.equal(x.barcode("upca", "036000291452").bits, "10100011010111101010111100011010001101000110101010110110011101001100110101110010011101101100101");
assert.throws(() => x.barcode("ean13", "5901234123450"), /should be 7/); assert.throws(() => x.barcode("upca", "12"), /11 digits/); assert.throws(() => x.barcode("code128", "é"));
assert.equal(x.barcode("code39", "A").bits, "1000101110111010" + "1110101000101110" + "100010111011101"); assert.equal(x.barcode("code39", "CODE39", true).check, "W");
assert.ok(!x.barcodeSvg("code128", x.barcode("code128", "<b>&"), { unit: 2, height: 80, label: true, color: "#000", bg: "#fff" }).includes("<b>"));

// JSON to CSV
const c = x.jsonToCsv('{"users":[{"a":1,"b":{"c":"x, y","d":[1,2]}},{"a":null,"e":"q\\"q"}]}');
assert.equal(c.csv, 'a,b.c,b.d,e\r\n1,"x, y",1; 2,\r\n,,,"q""q"'); assert.equal(c.from, "users");
assert.deepEqual(parseCsv(c.csv)[1], ["1", "x, y", "1; 2", ""]);
assert.equal(x.jsonToCsv('[1,"b"]').csv, "value\r\n1\r\nb"); assert.equal(x.jsonToCsv("[]").csv, ""); assert.throws(() => x.jsonToCsv("{a}"), /not valid JSON/); assert.ok(x.jsonToCsv('[{"id":12345678901234567890}]').bigNumber);

// SQL: the token stream must survive formatting, and formatting twice changes nothing
const SQL = [
  "select u.id, count(*) as n from users u left join orders o on o.user_id=u.id and o.ok where u.age between 18 and 30 and u.name='it''s -- not a comment' or x in (select id from t where a=1) group by u.id, u.name having count(*)>1 order by n desc limit 10;",
  "select a, -- first\n b /* second */ from t; select 1", "with x as (select 1), y as (select 2) select case when a=-1 then 'x' else b end as z from x cross join y union all select 3",
  "insert into t (a,b) values (1,'a'),(2,'b') on conflict (a) do update set b=excluded.b returning *", "update t set a=1, b=- -2 where c is not null", "create table t (id int primary key, n decimal(10,2) default 0, unique(n))",
  "select extract(year from d), row_number() over (partition by a order by b), `odd ``name`, \"q\"\"q\", [my col], x::int, arr[1], $1, :p, @v, j->>'a', E'it\\'s', $$ body; -- $$ from t where a=b--c\nand d>1e-5", "delete from t where id=5 /* a\n  b */ and x", "select 'unterminated", ")(", "end case", "select a from t -- end",
  "select a @> b, c #>> '{a}', d*-1, e-(-1), %s, %(n)s, {{ ref('x') }} from t where exists(select 1) and (a or b)", "alter table t alter column c set not null", "begin update t set a=1; end", "select left(a,2), if(a,b,c) from date where t.select = 1 is distinct from 2",
];
const sig = (s, b) => x.sqlTokens(s, b).filter((t) => t.t !== "ws").map((t) => (t.t === "kw" || t.t === "word" ? t.v.toUpperCase() : t.t === "com" ? t.v.trim() : t.v));
for (const s of SQL) { const f = x.formatSql(s); assert.deepEqual(sig(f), sig(s), f); assert.equal(x.formatSql(f), f, `not stable:\n${f}\n---\n${x.formatSql(f)}`); if (process.argv[2]) console.log(f + "\n=="); }
const bits = "select ,from ,where ,and ,or ,( ,) ,a ,b.c ,'x''y' ,-- c\n,/* d */ ,; ,case ,when ,end ,- ,* ,1 ,, ,join ,on ,between ,union all ,.,= ,\n,values ,set ,update ,with ,[z] ,::".split(/(?<!,),|,(?=, )/);
for (let i = 0; i < 4000; i++) { const s = Array.from({ length: 14 }, () => bits[Math.floor(rand() * bits.length)]).join(" "); const f = x.formatSql(s); assert.deepEqual(sig(f), sig(s), `${s}\n---\n${f}`); }
assert.equal(x.formatSql("select a,b from t where x=1 and y=2"), "SELECT\n  a,\n  b\nFROM t\nWHERE x = 1\n  AND y = 2");
assert.deepEqual(sig("select 'it\\'s' , 1", true), ["SELECT", "'it\\'s'", ",", "1"]);

// Markdown
const md = (s, h) => assert.equal(x.mdToHtml(s), h);
md("# Hi *you* #", "<h1>Hi <em>you</em></h1>"); md("a **b *c*** `<d>`", "<p>a <strong>b <em>c</em></strong> <code>&lt;d&gt;</code></p>"); md("snake_case_name", "<p>snake_case_name</p>"); md("2 * 3 * 4", "<p>2 * 3 * 4</p>");
md("- a\n- b\n  - c\n\nend", "<ul>\n<li>a</li>\n<li>b\n<ul>\n<li>c</li>\n</ul></li>\n</ul>\n<p>end</p>"); md("3. x\n4. y", '<ol start="3">\n<li>x</li>\n<li>y</li>\n</ol>'); md("- [x] t", '<ul>\n<li><input type="checkbox" disabled checked> t</li>\n</ul>');
md("```js\n<b>\n```", '<pre><code class="language-js">&lt;b&gt;</code></pre>'); md("> q\n> r", "<blockquote>\n<p>q\nr</p>\n</blockquote>"); md("---", "<hr>"); md("a  \nb", "<p>a<br>\nb</p>");
md("|a|b|\n|-|-:|\n|1|2|", '<table>\n<thead>\n<tr><th>a</th><th style="text-align:right">b</th></tr>\n</thead>\n<tbody>\n<tr><td>1</td><td style="text-align:right">2</td></tr>\n</tbody>\n</table>');
const A = 'rel="noopener noreferrer nofollow" target="_blank"';
md("[a](https://x.y/z_(1))", `<p><a href="https://x.y/z_(1)" ${A}>a</a></p>`); md("see https://x.y/a?b=1&c.", `<p>see <a href="https://x.y/a?b=1&amp;c" ${A}>https://x.y/a?b=1&amp;c</a>.</p>`); md("<mailto:a@b.c>", `<p><a href="mailto:a@b.c" ${A}>a@b.c</a></p>`);
for (const bad of ["<script>alert(1)</script>", "[x](javascript:alert(1))", "[x](JaVaScRiPt:alert(1))", "[x](data:text/html,1)", "[x](//evil.com)", "![x](javascript:1)", '[x](https://a.b "\\" onclick=alert(1)")', '[x](https://a.b/"onmouseover=alert(1))', '![" onerror="alert(1)](https://a.b)', "<https://a.b/\"onclick=1>", "```\"onx=\n```"]) {
  const h = x.mdToHtml(bad), tags = h.match(/<[^>]*>/g) ?? []; // quotes and brackets in values are escaped, so this split is exact
  assert.ok(!tags.some((t) => /^<script|\son\w+=/i.test(t.replace(/"[^"]*"/g, '""')) || /(?:href|src)="(?!https?:|mailto:)/i.test(t)), h);
}

// timing
const st = x.refreshStats([...Array(120)].map((_, i) => i * (1000 / 144) + (i > 60 ? 1000 / 144 : 0))); near(st.hz, 144, 0.01); assert.equal(st.near, 144); assert.equal(st.missed, 1);
assert.equal(x.refreshStats([...Array(100)].map((_, i) => Math.round((i * 1000) / 60))).near, 60); assert.equal(x.refreshStats([1, 2]), null);
near(x.tapStats([0, 500, 1000, 1500]).bpm, 120); near(x.tapStats([0, 500, 1000]).stability, 100); near(x.tapStats([0, 400, 1000]).stability, 80); assert.equal(x.tapStats([5]), null);

// audio
const wav = x.encodeWav([new Float32Array([0, 1, -1]), new Float32Array([0.5, 0, 2])], 44100), v = new DataView(wav.buffer);
assert.equal(wav.length, 56); assert.equal(v.getUint32(28, true), 176400); assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) => v.getInt16(44 + i * 2, true)), [0, 16384, 32767, 0, -32768, 32767]);
const cut = x.cutAudio([new Float32Array(1000).fill(1)], 100, 2, 6, 1, 1)[0]; assert.equal(cut.length, 400); near(cut[50], 0.5); near(cut[200], 1); near(cut[399], 0); assert.equal(x.peaks(cut, 4).length, 4);
// Noise slope between two octaves, measured with single-bin transforms.
const power = (s, f, r) => { let p = 0; const N = 2048; for (let k = 0; k + N <= s.length; k += N) { let re = 0, im = 0; for (let i = 0; i < N; i++) { const h = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N); re += s[k + i] * h * Math.cos((2 * Math.PI * f * i) / r); im += s[k + i] * h * Math.sin((2 * Math.PI * f * i) / r); } p += re * re + im * im; } return 10 * Math.log10(p); };
for (const [kind, slope] of [["white", 0], ["pink", -3], ["brown", -6]]) { const s = x.noise(kind, 200000, 44100, rand); near((power(s, 4000, 44100) - power(s, 500, 44100)) / 3, slope, 0.6); near(Math.sqrt(s.reduce((a, b) => a + b * b, 0) / s.length), 0.16, 0.01); }
const rain = x.noise("rain", 50000, 44100, rand); assert.ok(rain.every(Number.isFinite)); assert.ok(Math.abs(rain[0] - rain[49999]) < 0.5);
console.log("tools x5 ok");
