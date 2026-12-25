// Pure logic for the images, converters, device and audio tools of batch 5.
import { contrast, hexToRgb, rgbToHex, rgbToHsl } from "./calc.ts";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
type RGB = [number, number, number];

// --- crop box, in image pixels ---
export type Box = { x: number; y: number; w: number; h: number };
export type Grip = "move" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";
/** Largest centered box with this width/height ratio; ratio 0 is free and starts at 80%. */
export function fitCrop(W: number, H: number, ratio: number): Box {
  const w = ratio ? Math.min(W, H * ratio) : W * 0.8, h = ratio ? w / ratio : H * 0.8;
  return { x: (W - w) / 2, y: (H - h) / 2, w, h };
}
export function dragCrop(c: Box, g: Grip, dx: number, dy: number, W: number, H: number, ratio = 0): Box {
  if (g === "move") return { ...c, x: clamp(c.x + dx, 0, W - c.w), y: clamp(c.y + dy, 0, H - c.h) };
  const min = Math.min(16, W, H), west = g.includes("w"), north = g.includes("n");
  let l = c.x, t = c.y, r = c.x + c.w, b = c.y + c.h;
  if (ratio) {
    // Project the pointer move on the box diagonal, so the size never jumps between the two axes.
    const k = ((west ? -dx : dx) * c.w + (north ? -dy : dy) * c.h) / (c.w * c.w + c.h * c.h);
    const max = Math.min(west ? r : W - l, (north ? b : H - t) * ratio);
    const w = clamp(c.w * (1 + k), Math.min(max, Math.max(min, min * ratio)), max), h = w / ratio;
    return { x: west ? r - w : l, y: north ? b - h : t, w, h };
  }
  if (west) l = clamp(l + dx, 0, r - min); else if (g.includes("e")) r = clamp(r + dx, l + min, W);
  if (north) t = clamp(t + dy, 0, b - min); else if (g.includes("s")) b = clamp(b + dy, t + min, H);
  return { x: l, y: t, w: r - l, h: b - t };
}
/** Source rectangle that fills a dw × dh cell without distortion; fx and fy (0 to 1) choose what stays visible. */
export function cover(sw: number, sh: number, dw: number, dh: number, fx = 0.5, fy = 0.5): Box {
  const s = Math.min(sw / dw, sh / dh), w = dw * s, h = dh * s;
  return { x: (sw - w) * fx, y: (sh - h) * fy, w, h };
}

/** Collage cells as fractions of the canvas: x, y, width, height. */
type Cell = [number, number, number, number];
const grid = (cols: number, rows: number): Cell[] => Array.from({ length: cols * rows }, (_, i) => [(i % cols) / cols, Math.floor(i / cols) / rows, 1 / cols, 1 / rows]);
const flip = (l: Cell[]): Cell[] => l.map(([x, y, w, h]) => [y, x, h, w]);
const T = 1 / 3, bigLeft3: Cell[] = [[0, 0, 2 * T, 1], [2 * T, 0, T, 0.5], [2 * T, 0.5, T, 0.5]];
const bigLeft4: Cell[] = [[0, 0, 2 * T, 1], [2 * T, 0, T, T], [2 * T, T, T, T], [2 * T, 2 * T, T, T]];
const five: Cell[] = [[0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5], [0, 0.5, T, 0.5], [T, 0.5, T, 0.5], [2 * T, 0.5, T, 0.5]];
const six: Cell[] = [[0, 0, 2 * T, 2 * T], [2 * T, 0, T, T], [2 * T, T, T, T], [0, 2 * T, T, T], [T, 2 * T, T, T], [2 * T, 2 * T, T, T]];
const rowsOf = (...n: number[]): Cell[] => n.flatMap((c, r) => Array.from({ length: c }, (_, i) => [i / c, r / n.length, 1 / c, 1 / n.length] as Cell));
export const LAYOUTS: Record<number, Cell[][]> = {
  1: [grid(1, 1)],
  2: [grid(2, 1), grid(1, 2), [[0, 0, 2 * T, 1], [2 * T, 0, T, 1]], [[0, 0, 1, 2 * T], [0, 2 * T, 1, T]]],
  3: [bigLeft3, flip(bigLeft3), grid(3, 1), grid(1, 3)],
  4: [grid(2, 2), bigLeft4, flip(bigLeft4), grid(4, 1)],
  5: [five, flip(five), rowsOf(1, 2, 2), [[0, 0, 0.5, 1], [0.5, 0, 0.25, 0.5], [0.75, 0, 0.25, 0.5], [0.5, 0.5, 0.25, 0.5], [0.75, 0.5, 0.25, 0.5]]],
  6: [grid(3, 2), grid(2, 3), six, rowsOf(1, 2, 3)],
  7: [rowsOf(2, 3, 2), rowsOf(1, 3, 3)], 8: [grid(4, 2), grid(2, 4), rowsOf(3, 2, 3)], 9: [grid(3, 3), rowsOf(2, 3, 4)],
};
/** Cell in pixels with an even gap between cells and around the edge. */
export function cellRect([x, y, w, h]: Cell, W: number, H: number, gap: number): Box {
  const iw = W - gap, ih = H - gap;
  return { x: gap + x * iw, y: gap + y * ih, w: w * iw - gap, h: h * ih - gap };
}

// --- text wrapping for canvas ---
export function wrapText(text: string, max: number, measure: (s: string) => number): string[] {
  return text.split("\n").flatMap((p) => {
    const out: string[] = []; let line = "";
    for (const word of p.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (measure(next) <= max) { line = next; continue; }
      if (line) out.push(line);
      line = "";
      for (const ch of word) { if (line && measure(line + ch) > max) { out.push(line); line = ""; } line += ch; }
    }
    return line || !out.length ? [...out, line] : out;
  });
}

// --- colors ---
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/** Main colors of RGBA pixels: a coarse histogram, then the biggest bins that differ clearly. */
export function palette(px: ArrayLike<number>, n: number): { hex: string; share: number }[] {
  const bins = new Map<number, number[]>(); let total = 0;
  for (let i = 0; i + 3 < px.length; i += 4) {
    if (px[i + 3] < 128) continue;
    const k = ((px[i] >> 4) << 8) | ((px[i + 1] >> 4) << 4) | (px[i + 2] >> 4), b = bins.get(k) ?? [0, 0, 0, 0];
    b[0] += px[i]; b[1] += px[i + 1]; b[2] += px[i + 2]; b[3]++; bins.set(k, b); total++;
  }
  const list = [...bins.values()].sort((a, b) => b[3] - a[3]).map(([r, g, b, c]) => ({ rgb: [r / c, g / c, b / c], c }));
  const top: { rgb: number[]; c: number }[] = [];
  for (const b of list) if (top.length < n && b.c > total * 0.002 && top.every((t) => dist(t.rgb, b.rgb) > 45)) top.push({ rgb: b.rgb, c: 0 });
  for (const b of list) top.reduce((a, t) => (dist(t.rgb, b.rgb) < dist(a.rgb, b.rgb) ? t : a)).c += b.c;
  return top.map((t) => ({ hex: rgbToHex(t.rgb[0], t.rgb[1], t.rgb[2]), share: t.c / total })).sort((a, b) => b.share - a.share);
}
export function hslToHex(h: number, s: number, l: number) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
  const f = (n: number) => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); };
  return rgbToHex(f(0), f(8), f(4));
}
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t)) as RGB;
const WHITE: RGB = [255, 255, 255], BLACK: RGB = [0, 0, 0];

// Hue shift and lightness shift of each swatch; the first one is the base color.
export const HARMONIES: Record<string, [number, number][]> = {
  Analogous: [[0, 0], [-30, 0], [30, 0], [-15, 22], [15, -18]],
  Complementary: [[0, 0], [0, 25], [0, -20], [180, 0], [180, 25]],
  Split: [[0, 0], [150, 0], [210, 0], [0, 28], [0, -22]],
  Triadic: [[0, 0], [120, 0], [240, 0], [120, 25], [240, -20]],
  Tetradic: [[0, 0], [90, 0], [180, 0], [270, 0], [0, 32]],
  Monochrome: [[0, 0], [0, 32], [0, 16], [0, -14], [0, -26]],
};
export function harmony(base: string, type: string): string[] {
  const [h, s, l] = rgbToHsl(...hexToRgb(base)!);
  return HARMONIES[type].map(([dh, dl], i) => (i ? hslToHex(h + dh, s, clamp(l + dl, 8, 95)) : base));
}
const STEPS: [number, RGB, number][] = [[50, WHITE, 0.95], [100, WHITE, 0.88], [200, WHITE, 0.72], [300, WHITE, 0.52], [400, WHITE, 0.27], [500, WHITE, 0], [600, BLACK, 0.14], [700, BLACK, 0.3], [800, BLACK, 0.45], [900, BLACK, 0.58], [950, BLACK, 0.74]];
export const shades = (hex: string) => STEPS.map(([n, to, t]) => [n, rgbToHex(...mix(hexToRgb(hex)!, to, t))] as const);
/** Closest color to fg, moved toward black or white, that reaches the ratio on bg. */
export function nearestPassing(fg: RGB, bg: RGB, target: number): RGB | null {
  let best: RGB | null = null;
  for (const to of [BLACK, WHITE]) for (let i = 0; i <= 255; i++) {
    const c = mix(fg, to, i / 255);
    if (contrast(c, bg) >= target) { if (!best || dist(c, fg) < dist(best, fg)) best = c; break; }
  }
  return best;
}
export type Stop = { color: string; pos: number };
export function gradientCss(type: "linear" | "radial" | "conic", angle: number, stops: Stop[], shape = "circle", at = "50% 50%", repeat = false) {
  const list = [...stops].sort((a, b) => a.pos - b.pos).map((s) => `${s.color} ${s.pos}%`).join(", ");
  const head = type === "linear" ? `${angle}deg` : type === "radial" ? `${shape} at ${at}` : `from ${angle}deg at ${at}`;
  return `${repeat ? "repeating-" : ""}${type}-gradient(${head}, ${list})`;
}

// --- SVG root handling ---
const ROOT = /^((?:\s|\uFEFF|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>[]*(?:\[[\s\S]*?\])?[^>]*>)*)(<svg\b(?:"[^"]*"|'[^']*'|[^>"'])*>)/i;
const attr = (tag: string, n: string) => tag.match(new RegExp(`\\s${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`))?.slice(1).find((v) => v !== undefined);
const PX: Record<string, number> = { "": 1, px: 1, pt: 4 / 3, pc: 16, in: 96, cm: 96 / 2.54, mm: 9.6 / 2.54 };
function len(v?: string) { const m = v?.trim().match(/^([\d.]+(?:e[+-]?\d+)?)\s*(px|pt|pc|in|cm|mm)?$/i); return m ? Number(m[1]) * PX[(m[2] ?? "").toLowerCase()] || 0 : 0; }
export function svgSize(svg: string): { w: number; h: number } | null {
  const tag = svg.match(ROOT)?.[2]; if (!tag) return null;
  const vb = attr(tag, "viewBox")?.trim().split(/[\s,]+/).map(Number), ok = vb?.length === 4 && vb[2] > 0 && vb[3] > 0;
  let w = len(attr(tag, "width")), h = len(attr(tag, "height"));
  if (ok) { const r = vb![2] / vb![3]; if (w && !h) h = w / r; else if (h && !w) w = h * r; else if (!w) { w = vb![2]; h = vb![3]; } }
  return { w: w || 300, h: h || 150 };
}
/** Same SVG with a fixed pixel size on the root, so browsers rasterize it sharply at that size. */
export function sizedSvg(svg: string, w: number, h: number) {
  const s = svgSize(svg); if (!s) return svg;
  return svg.replace(ROOT, (_m, pre: string, tag: string) => {
    const bare = tag.replace(/\s(?:width|height)\s*=\s*(?:"[^"]*"|'[^']*')/g, "");
    const add = `${attr(tag, "xmlns") ? "" : ' xmlns="http://www.w3.org/2000/svg"'}${attr(tag, "viewBox") ? "" : ` viewBox="0 0 ${s.w} ${s.h}"`} width="${w}" height="${h}"`;
    return pre + bare.replace(/^<svg/i, (x) => x + add);
  });
}

// --- ICO and ZIP bytes ---
/** ICO container around PNG images (read by Windows Vista and later, and by every browser). */
export function buildIco(pngs: { size: number; data: Uint8Array }[]) {
  const head = 6 + 16 * pngs.length, out = new Uint8Array(head + pngs.reduce((n, p) => n + p.data.length, 0)), v = new DataView(out.buffer);
  v.setUint16(2, 1, true); v.setUint16(4, pngs.length, true);
  let at = head;
  pngs.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    out[e] = out[e + 1] = size % 256; // 0 stands for 256
    v.setUint16(e + 4, 1, true); v.setUint16(e + 6, 32, true); v.setUint32(e + 8, data.length, true); v.setUint32(e + 12, at, true);
    out.set(data, at); at += data.length;
  });
  return out;
}
export function crc32(d: Uint8Array) {
  let c = ~0;
  for (const b of d) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); }
  return ~c >>> 0;
}
/** ZIP without compression: fine for PNG files, which are already compressed. */
export function zipStore(files: { name: string; data: Uint8Array }[]) {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], dir: Uint8Array[] = []; let at = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data);
    const rec = (central: boolean) => {
      const n = central ? 46 : 30, b = new Uint8Array(n + name.length), v = new DataView(b.buffer), o = central ? 2 : 0;
      v.setUint32(0, central ? 0x02014b50 : 0x04034b50, true); if (central) v.setUint16(4, 20, true);
      v.setUint16(4 + o, 20, true); v.setUint16(6 + o, 0x800, true); v.setUint16(12 + o, 0x21, true); // date 1980-01-01
      v.setUint32(14 + o, crc, true); v.setUint32(18 + o, f.data.length, true); v.setUint32(22 + o, f.data.length, true); v.setUint16(26 + o, name.length, true);
      if (central) v.setUint32(42, at, true);
      b.set(name, n); return b;
    };
    const local = rec(false); dir.push(rec(true)); parts.push(local, f.data); at += local.length + f.data.length;
  }
  const size = dir.reduce((n, d) => n + d.length, 0), end = new Uint8Array(22), v = new DataView(end.buffer);
  v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true);
  const all = [...parts, ...dir, end], out = new Uint8Array(at + size + 22); let p = 0;
  for (const x of all) { out.set(x, p); p += x.length; }
  return out;
}

// --- barcodes: every encoder returns modules as a string of 1 (bar) and 0 (space) ---
export const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
const widths = (w: string) => [...w].map((n, i) => (i % 2 ? "0" : "1").repeat(+n)).join("");
export type Barcode = { bits: string; text: string; check?: string };
/** Symbol values with start, check and stop; digit pairs use the compact set C. */
export function code128Values(t: string): number[] {
  const run = (i: number) => t.slice(i).match(/^\d*/)![0].length;
  let c = run(0) >= 4 || (run(0) === t.length && t.length === 2), i = 0; const v = [c ? 105 : 104];
  while (i < t.length) {
    const r = run(i);
    if (c) { if (r >= 2) { v.push(+t.slice(i, i + 2)); i += 2; } else { v.push(100); c = false; } }
    else if (r % 2 === 0 && (r >= 6 || (r >= 4 && i + r === t.length))) { v.push(99); c = true; }
    else v.push(t.charCodeAt(i++) - 32);
  }
  return [...v, v.reduce((s, x, k) => s + x * (k || 1), 0) % 103, 106];
}
function code128(t: string): Barcode {
  if (!/^[\x20-\x7e]+$/.test(t)) throw new Error("Code 128 here takes plain keyboard characters only (no accents, emoji or line breaks).");
  if (t.length > 60) throw new Error("Keep the text to 60 characters or fewer: a longer bar code is too wide for most scanners.");
  const v = code128Values(t);
  return { bits: v.map((x) => widths(C128[x])).join(""), text: t, check: String(v[v.length - 2]) };
}
/** EAN and UPC check digit for the digits before it. */
export const eanCheck = (d: string) => (10 - ([...d].reverse().reduce((s, x, i) => s + +x * (i % 2 ? 1 : 3), 0) % 10)) % 10;
const L = "0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split(" ");
const PARITY = "LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL".split(" ");
const inv = (s: string) => [...s].map((b) => (b === "1" ? "0" : "1")).join(""), rev = (s: string) => [...s].reverse().join("");
function ean(t: string, n: 12 | 13): Barcode {
  const d = t.replace(/[\s-]/g, ""), name = n === 13 ? "EAN-13" : "UPC-A";
  if (!/^\d+$/.test(d) || d.length < n - 1 || d.length > n) throw new Error(`${name} needs ${n - 1} digits (the check digit is added for you) or all ${n} digits.`);
  const body = d.slice(0, n - 1), check = String(eanCheck(body));
  if (d.length === n && d[n - 1] !== check) throw new Error(`The last digit should be ${check}, not ${d[n - 1]}. Check the number for a typo.`);
  const full = (n === 12 ? "0" : "") + body + check, p = PARITY[+full[0]];
  const left = [...full.slice(1, 7)].map((x, i) => (p[i] === "L" ? L[+x] : rev(inv(L[+x])))).join(""), right = [...full.slice(7)].map((x) => inv(L[+x])).join("");
  return { bits: `101${left}01010${right}101`, text: body + check, check };
}
const A39 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%";
const C39 = "000110100 100100001 001100001 101100000 000110001 100110000 001110000 000100101 100100100 001100100 100001001 001001001 101001000 000011001 100011000 001011000 000001101 100001100 001001100 000011100 100000011 001000011 101000010 000010011 100010010 001010010 000000111 100000110 001000110 000010110 110000001 011000001 111000000 010010001 110010000 011010000 010000101 110000100 011000100 010101000 010100010 010001010 000101010".split(" ");
function code39(t: string, withCheck: boolean): Barcode {
  const s = t.toUpperCase();
  if (!s || [...s].some((c) => !A39.includes(c))) throw new Error("Code 39 takes letters A to Z, digits, space and - . $ / + %");
  if (s.length > 40) throw new Error("Keep Code 39 to 40 characters or fewer, or use Code 128, which is much shorter.");
  const check = A39[[...s].reduce((n, c) => n + A39.indexOf(c), 0) % 43], data = s + (withCheck ? check : "");
  const one = (w: string) => widths([...w].map((b) => (b === "1" ? 3 : 1)).join(""));
  return { bits: ["010010100", ...[...data].map((c) => C39[A39.indexOf(c)]), "010010100"].map(one).join("0"), text: data, check: withCheck ? check : undefined };
}
export type Symbology = "code128" | "ean13" | "upca" | "code39";
export function barcode(type: Symbology, text: string, check39 = false): Barcode {
  if (!text.trim()) throw new Error("Type the text or number to encode.");
  return type === "code128" ? code128(text) : type === "code39" ? code39(text.trim(), check39) : ean(text, type === "ean13" ? 13 : 12);
}
export function barcodeSvg(type: Symbology, { bits, text }: Barcode, o: { unit: number; height: number; label: boolean; color: string; bg: string }) {
  const u = o.unit, retail = type === "ean13" || type === "upca", quiet = 11, W = (bits.length + quiet * 2) * u, fs = Math.max(10, 9 * u);
  const pad = 4 * u, H = o.height + pad * 2 + (o.label ? fs * 1.25 : 0);
  // Guard bars of retail codes run down between the digits.
  const tall = (i: number) => retail && o.label && (i < 3 || i > 91 || (i > 44 && i < 50) || (type === "upca" && (i < 10 || i > 84)));
  let d = "";
  for (let i = 0; i < bits.length;) {
    if (bits[i] === "0") { i++; continue; }
    let n = 1; while (bits[i + n] === "1") n++;
    d += `M${(quiet + i) * u} ${pad}h${n * u}v${o.height + (tall(i) ? fs * 0.5 : 0)}h${-n * u}z`; i += n;
  }
  const y = pad + o.height + fs * 1.08, tx = (s: string, x: number, w: number) => `<text x="${x}" y="${y}" text-anchor="middle"${w ? ` textLength="${w}" lengthAdjust="spacing"` : ""}>${xml(s)}</text>`;
  const at = (m: number) => (quiet + m) * u;
  const label = !o.label ? "" : type === "ean13" ? tx(text[0], at(-6), 0) + tx(text.slice(1, 7), at(24), 36 * u) + tx(text.slice(7), at(71), 36 * u)
    : type === "upca" ? tx(text[0], at(-6), 0) + tx(text.slice(1, 6), at(27.5), 30 * u) + tx(text.slice(6, 11), at(67.5), 30 * u) + tx(text[11], at(101), 0) : tx(text, W / 2, 0);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Math.ceil(H)}" viewBox="0 0 ${W} ${Math.ceil(H)}"><rect width="100%" height="100%" fill="${o.bg}"/><path d="${d}" fill="${o.color}" shape-rendering="crispEdges"/><g fill="${o.color}" font-family="Arial, Helvetica, sans-serif" font-size="${fs}">${label}</g></svg>`;
}

// --- JSON to CSV ---
type J = null | string | number | boolean | J[] | { [k: string]: J };
const isObj = (v: J): v is { [k: string]: J } => typeof v === "object" && v !== null && !Array.isArray(v);
export function jsonToCsv(text: string, delim = ",", nested = true) {
  let root: J;
  try { root = JSON.parse(text); } catch (e) { throw new Error(`This is not valid JSON: ${(e as Error).message}`); }
  let from = "";
  if (isObj(root)) { // {"users": [{...}]} is a wrapper around the real rows
    const lists = Object.entries(root).filter(([, v]) => Array.isArray(v) && v.length > 0 && v.every(isObj));
    if (lists.length === 1) { from = lists[0][0]; root = lists[0][1]; }
  }
  const rows = (Array.isArray(root) ? root : [root]).map((item) => {
    const m = new Map<string, J>();
    const walk = (v: J, key: string) => {
      if (nested && isObj(v) && Object.keys(v).length) for (const [k, x] of Object.entries(v)) walk(x, key ? `${key}.${k}` : k);
      else m.set(key || "value", v);
    };
    if (isObj(item)) for (const [k, v] of Object.entries(item)) walk(v, k); else m.set("value", item);
    return m;
  });
  const cols = [...new Set(rows.flatMap((r) => [...r.keys()]))];
  const str = (v: J | undefined) => (v === null || v === undefined ? "" : Array.isArray(v) && v.every((x) => typeof x !== "object") ? v.join("; ") : typeof v === "object" ? JSON.stringify(v) : String(v));
  const q = (s: string) => (s.includes(delim) || /["\r\n]|^\s|\s$/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  const table = rows.map((r) => cols.map((c) => str(r.get(c))));
  return { cols, rows: table, from, csv: cols.length ? [cols, ...table].map((r) => r.map(q).join(delim)).join("\r\n") : "", bigNumber: /[:[,]\s*-?\d{17,}/.test(text) };
}

// --- SQL formatter ---
type Tok = { t: "ws" | "com" | "str" | "word" | "kw" | "num" | "op"; v: string };
const KW = new Set("SELECT DISTINCT ALL FROM WHERE AND OR NOT NULL IS IN LIKE ILIKE BETWEEN EXISTS ANY SOME AS ON USING JOIN INNER LEFT RIGHT FULL OUTER CROSS NATURAL LATERAL APPLY GROUP BY ORDER HAVING LIMIT OFFSET FETCH UNION INTERSECT EXCEPT INSERT INTO VALUES UPDATE SET DELETE CREATE ALTER DROP TABLE VIEW INDEX UNIQUE PRIMARY FOREIGN KEY REFERENCES CONSTRAINT DEFAULT CHECK CASE WHEN THEN ELSE END ASC DESC NULLS WITH RECURSIVE OVER PARTITION WINDOW RETURNING TRUE FALSE CAST COLLATE IF REPLACE TRUNCATE CASCADE QUALIFY TOP".split(" "));
const PHRASES = ["ON DUPLICATE KEY UPDATE", "IS NOT DISTINCT FROM", "IS DISTINCT FROM", "LEFT OUTER JOIN", "RIGHT OUTER JOIN", "FULL OUTER JOIN", "NATURAL LEFT JOIN", "DO UPDATE SET", "LEFT JOIN", "RIGHT JOIN", "FULL JOIN", "INNER JOIN", "CROSS JOIN", "NATURAL JOIN", "CROSS APPLY", "OUTER APPLY", "GROUP BY", "ORDER BY", "PARTITION BY", "UNION ALL", "INSERT INTO", "DELETE FROM", "ON CONFLICT", "ON DELETE", "ON UPDATE", "FOR UPDATE", "SELECT DISTINCT"].map((p) => p.split(" "));
const CLAUSE = new Set(["SELECT", "SELECT DISTINCT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "FETCH", "UNION", "UNION ALL", "INTERSECT", "EXCEPT", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM", "RETURNING", "WINDOW", "QUALIFY", "ON DUPLICATE KEY UPDATE", "ON CONFLICT", "DO UPDATE SET", "WITH"]);

export function sqlTokens(src: string, backslash = false): Tok[] {
  const q = backslash ? "'(?:[^'\\\\]|\\\\[\\s\\S]|'')*(?:'|$)" : "'[^']*(?:''[^']*)*(?:'|$)", dq = backslash ? '"(?:[^"\\\\]|\\\\[\\s\\S]|"")*(?:"|$)' : '"[^"]*(?:""[^"]*)*(?:"|$)';
  const re = new RegExp([
    "(\\s+)", "(--[^\\n]*|#(?=[\\s!])[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$))",
    `([eE]'(?:[^'\\\\]|\\\\[\\s\\S]|'')*(?:'|$)|(?:[nNbBxX]|[uU]&)?${q}|${dq}|\`[^\`]*(?:\`\`[^\`]*)*(?:\`|$)|\\{\\{[\\s\\S]*?\\}\\}|\\$\\{[^}]*\\}|\\$([A-Za-z_]*)\\$[\\s\\S]*?(?:\\$\\4\\$|$))`,
    "(0[xX][\\da-fA-F]+|(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:[eE][+-]?\\d+)?)",
    "((?:[#@]>>?|#-|@@(?!\\w))|[\\p{L}_@#:][\\p{L}\\p{N}_$@#]*|\\$\\d+|%s\\b|%\\(\\w+\\)s)",
    "(::|:=|<=>|<->|<>|<@|<<|>>|!~\\*?|~\\*|!=|<=|>=|\\|\\||->>|->|=>|&&|\\?[|&]|[-+*/%^|&]=|[\\s\\S])",
  ].join("|"), "yu");
  const out: Tok[] = [];
  for (let m = re.exec(src); m && m[0]; m = re.exec(src)) {
    let v = m[0], t: Tok["t"] = m[1] ? "ws" : m[2] ? "com" : m[3] ? "str" : m[5] ? "num" : m[6] ? "word" : "op";
    const last = out[out.length - 1];
    if (v === ":" || (v[0] === ":" && src[m.index + 1] === ":")) { v = src.startsWith("::", m.index) ? "::" : src.startsWith(":=", m.index) ? ":=" : ":"; t = "op"; }
    else if (/^[@#]+(?:>+|-)?$/.test(v)) t = "op";
    else if (v === "[" && !(last && (["word", "kw", "str"].includes(last.t) || last.v === "]" || last.v === ")"))) { // [name] in SQL Server; arr[1] stays an index
      const e = src.indexOf("]", m.index); if (e > 0) { v = src.slice(m.index, e + 1); t = "str"; }
    }
    if (t === "word" && last?.v !== "." && KW.has(v.toUpperCase())) t = "kw";
    re.lastIndex = m.index + v.length; out.push({ t, v });
  }
  return out;
}
export function formatSql(src: string, o: { indent?: string; kw?: "upper" | "lower" | "keep"; backslash?: boolean } = {}) {
  const ind = o.indent ?? "  ", raw = sqlTokens(src, o.backslash), T: (Tok & { up: string; sp: boolean; nl: boolean })[] = [];
  for (let i = 0; i < raw.length; i++) { // drop spaces, join phrases such as GROUP BY
    if (raw[i].t === "ws") continue;
    const prev = raw[i - 1], gap = prev?.t === "ws"; let v = raw[i].v, t = raw[i].t, end = i;
    if (t === "kw" || t === "word") for (const p of PHRASES) {
      if (p.every((w, k) => raw[i + 2 * k]?.v.toUpperCase() === w && (k === 0 || raw[i + 2 * k - 1].t === "ws"))) { v = p.map((_, k) => raw[i + 2 * k].v).join(" "); t = "kw"; end = i + 2 * (p.length - 1); break; }
    }
    if (T.length && T[T.length - 1].v === "." && t === "kw") t = "word";
    T.push({ t, v: t === "kw" && o.kw !== "keep" ? (o.kw === "lower" ? v.toLowerCase() : v.toUpperCase()) : v, up: t === "kw" ? v.toUpperCase() : "", sp: gap, nl: gap && prev.v.includes("\n") });
    i = end;
  }
  type Ctx = { k: "query" | "paren" | "list" | "case"; d: number; cl: string };
  let out = "", pend = -1, cur = 0, blank = false, stmt = "", table = false, between = 0, st: Ctx[] = [{ k: "query", d: 0, cl: "" }];
  const put = (v: string, space: boolean) => {
    if (out && pend >= 0) { out += (blank ? "\n\n" : "\n") + ind.repeat(pend); cur = pend; } else if (space && out) out += " ";
    pend = -1; blank = false; out += v;
  };
  T.forEach((k, i) => {
    const p = T[i - 1], n = T[i + 1], c = st[st.length - 1], u = k.up;
    if (k.t === "com") {
      const keep = pend, line = !k.v.startsWith("/*");
      if (k.nl || !p) { if (p && pend < 0) pend = c.d + (c.k === "query" && c.cl ? 1 : 0); } else pend = -1;
      put(k.v.trimEnd(), true);
      if (line || k.nl || keep >= 0) { pend = keep >= 0 ? keep : c.d + (c.k === "query" && c.cl ? 1 : 0); blank = keep === 0 && p?.v === ";"; }
      return;
    }
    if (!stmt) { stmt = u || k.v.toUpperCase(); }
    if (u === "TABLE" && stmt === "CREATE") table = true;
    if (k.v === ";") { pend = p?.t === "com" && !p.v.startsWith("/*") ? 0 : -1; put(";", false); pend = 0; blank = true; stmt = ""; table = false; between = 0; st = [{ k: "query", d: 0, cl: "" }]; return; }
    if (k.v === ")") {
      while (st.length > 1 && st[st.length - 1].k === "case") st.pop();
      const top = st[st.length - 1];
      if (st.length > 1) { st.pop(); if (top.k !== "paren") pend = top.d - 1; }
      return put(")", !!p && p.t === "com");
    }
    const unary = p && (p.t === "op" && !")]".includes(p.v) || p.t === "kw" && !["NULL", "TRUE", "FALSE", "END"].includes(p.up));
    const p2 = T[i - 2], wasUnary = p && "+-~".includes(p.v) && (!p2 || (p2.t === "op" && !")]".includes(p2.v)) || (p2.t === "kw" && !["NULL", "TRUE", "FALSE", "END"].includes(p2.up)));
    let space = !!p && !["(", "[", ".", "::"].includes(p.v) && ![",", ".", "]", "::", "["].includes(k.v) && !(wasUnary && (k.t !== "op" || k.v === "("));
    if (p?.v === "[" && k.v === "[") space = false;
    if ((k.v === "." && p?.t === "num") || (p?.v === "." && k.t === "num")) space = k.sp; // 1.5 and "1 . 5" are not the same
    if (k.v === "(") {
      const func = p && (p.t === "word" || p.t === "str" || ["LEFT", "RIGHT", "REPLACE", "IF", "CAST"].includes(p.up));
      if (func && !k.sp) space = false;
      put("(", space);
      const sub = n && ["SELECT", "SELECT DISTINCT", "WITH"].includes(n.up), cols = table && st.length === 1;
      if (cols) table = false;
      const d = cur + 1;
      st.push({ k: sub ? "query" : cols ? "list" : "paren", d: sub || cols ? d : c.d, cl: "" });
      if (sub || cols) pend = d;
      return;
    }
    if (k.v === ",") {
      put(",", !!p && p.t === "com");
      if (c.k === "list") pend = c.d;
      else if (c.k === "query" && /^(SELECT|SET|VALUES|WITH|RETURNING|DO UPDATE|ON DUP)/.test(c.cl)) pend = c.d + (c.cl === "WITH" ? 0 : 1);
      return;
    }
    if (u === "CASE") { put(k.v, space); st.push({ k: "case", d: cur, cl: "" }); return; }
    if (c.k === "case") {
      if (u === "WHEN" || u === "ELSE") pend = c.d + 1;
      if (u === "END") { pend = c.d; st.pop(); }
      return put(k.v, space);
    }
    if (u === "BETWEEN") between++;
    if (c.k === "query") {
      const isClause = CLAUSE.has(u) && !(u === "SET" && stmt !== "UPDATE") && !(u === "VALUES" && p?.t === "op" && p.v !== ")") && !(u === "UPDATE" && stmt !== "UPDATE" && c.cl) && !(u === "WITH" && c.cl);
      if (isClause || u.endsWith("JOIN") || u.endsWith(" APPLY")) {
        if (c.cl || out && pend < 0 && ["SELECT", "SELECT DISTINCT", "UNION", "UNION ALL"].includes(u)) pend = c.d;
        put(k.v, space);
        c.cl = isClause ? u : "FROM";
        if (/^SELECT/.test(u) && n && n.up !== "TOP" && n.up !== "DISTINCT") pend = c.d + 1;
        if (u === "SET" || u === "DO UPDATE SET" || u === "VALUES" || u.startsWith("ON DUP") || u === "RETURNING") pend = c.d + 1;
        return;
      }
      if (u === "AND" || u === "OR") { if (u === "AND" && between) between--; else pend = c.d + 1; }
    } else if (u === "AND" && between) between--;
    put(k.v, space || !!unary && p!.t === "kw");
  });
  return out;
}

// --- Markdown: everything is escaped, tags come only from this code ---
const safeUrl = (u: string) => (/^(https?:\/\/|mailto:)[^\s]+$/i.test(u) ? xml(u) : "");
function inline(s: string, link = true, depth = 0): string {
  if (depth > 12) return xml(s);
  const re = /\\([!-/:-@[-`{-~])|(`+)([^`]|[^`][\s\S]*?[^`])\2(?!`)|(!?)\[((?:[^[\]]|\[[^[\]]*\])*)\]\(\s*([^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"([^"]*)")?\s*\)|<((?:https?:\/\/|mailto:)[^\s<>]+)>|(\*\*|__|~~|\*|_)(?=\S)([\s\S]*?\S)\9|(https?:\/\/[^\s<>]+[^\s<>.,;:!?)"'*_~])|( {2,}|\\)\n/g;
  const go = (x: string, l = link) => inline(x, l, depth + 1);
  let out = "", at = 0;
  for (let m = re.exec(s); m; m = re.exec(s)) {
    let h: string | null = null, end = re.lastIndex;
    if (m[1]) h = xml(m[1]);
    else if (m[2]) h = `<code>${xml(m[3].replace(/^ (.*\S.*) $/, "$1"))}</code>`;
    else if (m[6] !== undefined) {
      const u = safeUrl(m[6]), ti = m[7] ? ` title="${xml(m[7])}"` : "";
      if (u && m[4]) h = /^mailto/i.test(m[6]) ? null : `<img src="${u}" alt="${xml(m[5])}"${ti} loading="lazy" referrerpolicy="no-referrer">`;
      else if (u && link) h = `<a href="${u}"${ti} rel="noopener noreferrer nofollow" target="_blank">${go(m[5], false)}</a>`;
    } else if (m[8] || m[11]) { const u = m[8] || m[11]; if (link) h = `<a href="${xml(u)}" rel="noopener noreferrer nofollow" target="_blank">${xml(u.replace(/^mailto:/i, ""))}</a>`; }
    else if (m[9]) {
      const w = m[9], intra = w[0] === "_" && (/[\p{L}\p{N}]/u.test(s[m.index - 1] ?? "") || /[\p{L}\p{N}]/u.test(s[end] ?? ""));
      // "**a *b***": let the closing pair be the last one, so the inner emphasis keeps its own star.
      if (w.length === 2 && s[end] === w[0] && m[10].includes(w[0])) { end++; m[10] += w[0]; }
      const tag = w === "~~" ? "del" : w.length === 2 ? "strong" : "em";
      if (!intra) h = `<${tag}>${go(m[10])}</${tag}>`;
    } else if (m[12]) h = "<br>\n";
    out += xml(s.slice(at, m.index));
    if (h === null) { const n = m[9]?.length ?? 1; out += xml(s.slice(m.index, m.index + n)); at = re.lastIndex = m.index + n; }
    else { out += h; at = re.lastIndex = end; }
  }
  return out + xml(s.slice(at));
}
const RE = {
  fence: /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/, head: /^ {0,3}(#{1,6})(?:\s+(.*))?$/, hr: /^ {0,3}(?:(?:- *){3,}|(?:\* *){3,}|(?:_ *){3,})$/,
  quote: /^ {0,3}> ?/, item: /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/, delim: /^ *\|? *:?-+:? *(?:\| *:?-+:? *)*\|? *$/,
};
function splitRow(l: string) {
  const out = [""]; const s = l.trim().replace(/^\|/, "");
  for (let i = 0; i < s.length; i++) { if (s[i] === "\\" && s[i + 1] === "|") { out[out.length - 1] += "|"; i++; } else if (s[i] === "|") { if (i < s.length - 1) out.push(""); } else out[out.length - 1] += s[i]; }
  return out.map((c) => c.trim());
}
function blocks(ls: string[], depth: number): string {
  if (depth > 12) return `<p>${xml(ls.join("\n"))}</p>`;
  const out: string[] = []; let i = 0, m: RegExpMatchArray | null;
  const isTable = (k: number) => ls[k].includes("|") && ls[k + 1] !== undefined && ls[k + 1].includes("-") && RE.delim.test(ls[k + 1]) && splitRow(ls[k]).length === splitRow(ls[k + 1]).length;
  while (i < ls.length) {
    const l = ls[i];
    if (!l.trim()) { i++; continue; }
    if ((m = l.match(RE.fence))) {
      const f = m[1], body: string[] = []; i++;
      while (i < ls.length && !(ls[i].trim().startsWith(f) && !ls[i].trim().replace(new RegExp(`^\\${f[0]}+`), ""))) body.push(ls[i++]);
      i++; out.push(`<pre><code${m[2] ? ` class="language-${xml(m[2])}"` : ""}>${xml(body.join("\n"))}</code></pre>`);
    } else if ((m = l.match(RE.head))) { const n = m[1].length; out.push(`<h${n}>${inline((m[2] ?? "").trim().replace(/(^|\s)#+$/, "").trim())}</h${n}>`); i++; }
    else if (RE.hr.test(l)) { out.push("<hr>"); i++; }
    else if (RE.quote.test(l)) {
      const b: string[] = []; while (i < ls.length && ls[i].trim() && (RE.quote.test(ls[i]) || !starts(ls, i))) b.push(ls[i++].replace(RE.quote, ""));
      out.push(`<blockquote>\n${blocks(b, depth + 1)}\n</blockquote>`);
    } else if (isTable(i)) {
      const al = splitRow(ls[i + 1]).map((c) => (/^:.*:$/.test(c) ? "center" : c.endsWith(":") ? "right" : "")), row = (r: string, t: string) => { const c = splitRow(r); return `<tr>${al.map((a, k) => `<${t}${a ? ` style="text-align:${a}"` : ""}>${inline(c[k] ?? "")}</${t}>`).join("")}</tr>`; };
      let h = `<table>\n<thead>\n${row(l, "th")}\n</thead>\n<tbody>\n`; i += 2;
      while (i < ls.length && ls[i].includes("|")) h += `${row(ls[i++], "td")}\n`;
      out.push(`${h}</tbody>\n</table>`);
    } else if ((m = l.match(RE.item))) {
      const base = m[1].length, ord = /\d/.test(m[2]), kind = m[2].slice(-1), items: string[][] = []; let loose = false, start = ord ? parseInt(m[2]) : 1, width = 0;
      while (i < ls.length) {
        const x = ls[i], it = x.match(RE.item), pad = x.length - x.trimStart().length;
        if (it && it[1].length <= base + 1 && !RE.hr.test(x)) {
          if (it[2].slice(-1) !== kind) break;
          width = it[1].length + it[2].length + Math.min(4, it[3].length || 1); items.push([it[4]]);
        } else if (!x.trim()) {
          const nx = ls.slice(i).find((y) => y.trim()); if (!nx) break;
          const ni = nx.match(RE.item), np = nx.length - nx.trimStart().length;
          if (np < 2 && !(ni && ni[2].slice(-1) === kind)) break;
          if (np < width) loose = true;
          items[items.length - 1].push("");
        } else if (pad >= Math.min(width, base + 2)) items[items.length - 1].push(x.slice(Math.min(pad, width)));
        else if (!starts(ls, i) && ls[i - 1].trim()) items[items.length - 1].push(x.trimStart());
        else break;
        i++;
      }
      const li = items.map((b) => {
        const task = b[0].match(/^\[([ xX])\]\s+/); if (task) b[0] = b[0].slice(task[0].length);
        let h = blocks(b, depth + 1); if (!loose) h = h.replace(/^<p>([\s\S]*?)<\/p>/, "$1");
        return `<li>${task ? `<input type="checkbox" disabled${task[1] === " " ? "" : " checked"}> ` : ""}${h}</li>`;
      }).join("\n");
      out.push(ord ? `<ol${start !== 1 ? ` start="${start}"` : ""}>\n${li}\n</ol>` : `<ul>\n${li}\n</ul>`);
    } else {
      const b = [l.trimStart()]; i++;
      while (i < ls.length && ls[i].trim() && !starts(ls, i) && !isTable(i)) b.push(ls[i++].trimStart());
      out.push(`<p>${inline(b.join("\n").trimEnd())}</p>`);
    }
  }
  return out.join("\n");
}
const starts = (ls: string[], i: number) => RE.fence.test(ls[i]) || RE.head.test(ls[i]) || RE.hr.test(ls[i]) || RE.quote.test(ls[i]) || RE.item.test(ls[i]);
export const mdToHtml = (src: string) => blocks(src.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"), 0);

// --- timing ---
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
export const COMMON_HZ = [24, 30, 48, 50, 60, 72, 75, 85, 90, 100, 120, 144, 160, 165, 170, 180, 200, 240, 280, 300, 360, 390, 480, 500, 540];
/** Refresh rate from frame timestamps in ms. Long gaps count as missed frames, not as a slower screen. */
export function refreshStats(times: number[]) {
  const gaps = times.slice(1).map((t, i) => t - times[i]).filter((g) => g > 0);
  if (gaps.length < 10) return null;
  const mid = [...gaps].sort((a, b) => a - b)[Math.floor(gaps.length / 2)], good = gaps.filter((g) => g > mid * 0.5 && g < mid * 1.5), ms = mean(good), hz = 1000 / ms;
  const near = COMMON_HZ.reduce((a, b) => (Math.abs(b - hz) < Math.abs(a - hz) ? b : a));
  return { hz, ms, near: Math.abs(near - hz) / near < 0.015 ? near : null, missed: gaps.reduce((s, g) => s + Math.max(0, Math.round(g / ms) - 1), 0), jitter: Math.sqrt(mean(good.map((g) => (g - ms) ** 2))), gaps };
}
export function tapStats(t: number[]) {
  if (t.length < 2) return null;
  const g = t.slice(1).map((x, i) => x - t[i]), ms = mean(g), sd = Math.sqrt(mean(g.map((x) => (x - ms) ** 2)));
  return { bpm: 60000 / ms, ms, sd, stability: clamp(100 - (sd / ms) * 100, 0, 100), each: g.map((x) => 60000 / x) };
}

// --- audio samples ---
export function peaks(ch: Float32Array, n: number) {
  const step = ch.length / n;
  return Array.from({ length: n }, (_, i) => { let m = 0; const e = Math.min(ch.length, Math.ceil((i + 1) * step)), s = Math.floor(i * step), hop = Math.max(1, Math.floor((e - s) / 400)); for (let k = s; k < e; k += hop) m = Math.max(m, Math.abs(ch[k])); return m; });
}
export function cutAudio(chs: Float32Array[], rate: number, start: number, end: number, fadeIn = 0, fadeOut = 0) {
  const a = Math.round(start * rate), b = Math.min(chs[0].length, Math.round(end * rate));
  return chs.map((c) => {
    const o = c.slice(a, b), fi = Math.min(o.length, Math.round(fadeIn * rate)), fo = Math.min(o.length, Math.round(fadeOut * rate));
    for (let i = 0; i < fi; i++) o[i] *= i / fi;
    for (let i = 0; i < fo; i++) o[o.length - 1 - i] *= i / fo;
    return o;
  });
}
/** 16-bit PCM WAV file. */
export function encodeWav(chs: Float32Array[], rate: number) {
  const n = chs[0].length, c = chs.length, size = n * c * 2, out = new Uint8Array(44 + size), v = new DataView(out.buffer);
  const tag = (at: number, s: string) => { for (let i = 0; i < 4; i++) out[at + i] = s.charCodeAt(i); };
  tag(0, "RIFF"); v.setUint32(4, 36 + size, true); tag(8, "WAVE"); tag(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, c, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * c * 2, true); v.setUint16(32, c * 2, true); v.setUint16(34, 16, true); tag(36, "data"); v.setUint32(40, size, true);
  let p = 44;
  for (let i = 0; i < n; i++) for (const ch of chs) { const s = clamp(ch[i], -1, 1); v.setInt16(p, Math.round(s < 0 ? s * 32768 : s * 32767), true); p += 2; }
  return out;
}
export type NoiseKind = "white" | "pink" | "brown" | "rain";
/** n samples that loop without a click: the tail is crossfaded into the head. */
export function noise(kind: NoiseKind, n: number, rate: number, rand: () => number = Math.random) {
  const f = Math.min(Math.round(rate / 4), n >> 1), x = new Float32Array(n + f), w = () => rand() * 2 - 1;
  let a = 0, b = 0, c = 0, d = 0, e = 0, g = 0, drop = 0;
  for (let i = -rate; i < n + f; i++) { // one second of warm-up lets the filters settle
    let v = w();
    if (kind === "pink") { // Paul Kellet's filter: about -3 dB per octave
      a = 0.99886 * a + v * 0.0555179; b = 0.99332 * b + v * 0.0750759; c = 0.969 * c + v * 0.153852; d = 0.8665 * d + v * 0.3104856; e = 0.55 * e + v * 0.5329522;
      const y = a + b + c + d + e + g + v * 0.5362; g = v * 0.115926; v = y;
    } else if (kind === "brown") { a = 0.998 * a + 0.02 * v; v = a; } // leaky sum: about -6 dB per octave
    else if (kind === "rain") { // soft hiss plus random drops of different loudness
      a += 0.35 * (v - a); b += 0.02 * (v - b);
      if (rand() < 90 / rate) drop = Math.max(drop, rand() ** 3 * 2.5);
      drop *= 1 - 260 / rate; c += 0.6 * (w() * drop - c); v = (a - b) * 0.8 + c;
    }
    if (i >= 0) x[i] = v;
  }
  for (let i = 0; i < f; i++) { const t = (i / f) * (Math.PI / 2); x[i] = x[i] * Math.sin(t) + x[n + i] * Math.cos(t); }
  const o = x.slice(0, n), rms = Math.sqrt(o.reduce((s, v) => s + v * v, 0) / n), k = 0.16 / rms;
  return o.map((v) => clamp(v * k, -1, 1));
}
