// Pure helpers for the PDF tools (no browser APIs, so check-tools can test them).

/** Parse "1-3, 5, 8-" into sorted unique 0-based page indexes. Throws a readable error. */
export function parseRanges(input: string, total: number): number[] {
  const out = new Set<number>();
  const parts = input.split(/[,;\s]+/).filter(Boolean);
  if (!parts.length) throw new Error("Type the pages you want, for example 1-3, 5.");
  for (const p of parts) {
    const m = p.match(/^(\d*)\s*-\s*(\d*)$|^(\d+)$/);
    if (!m) throw new Error(`“${p}” is not a page or range.`);
    const a = m[3] ? +m[3] : m[1] ? +m[1] : 1, b = m[3] ? +m[3] : m[2] ? +m[2] : total;
    if (a < 1 || b < 1 || a > total || b > total) throw new Error(`This PDF has ${total} pages, so “${p}” is out of range.`);
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) out.add(i - 1);
  }
  return [...out].sort((x, y) => x - y);
}

/** Compact page list for labels: [0,1,2,4] -> "1-3, 5". */
export function formatRanges(idx: number[]): string {
  const s = [...idx].sort((a, b) => a - b), out: string[] = [];
  for (let i = 0; i < s.length; i++) {
    let j = i;
    while (j + 1 < s.length && s[j + 1] === s[j] + 1) j++;
    out.push(i === j ? `${s[i] + 1}` : `${s[i] + 1}-${s[j] + 1}`);
    i = j;
  }
  return out.join(", ");
}

export const PAGE_SIZES = { fit: null, a4: [595.28, 841.89], letter: [612, 792] } as const;

/** Place an image of w×h inside a page, keeping aspect ratio. Returns page size and draw box in PDF points. */
export function fitImage(w: number, h: number, size: keyof typeof PAGE_SIZES, margin: number) {
  const base = PAGE_SIZES[size];
  if (!base) return { pw: w + margin * 2, ph: h + margin * 2, x: margin, y: margin, dw: w, dh: h };
  const [pw, ph] = w > h ? [base[1], base[0]] : [base[0], base[1]];
  const s = Math.min((pw - margin * 2) / w, (ph - margin * 2) / h);
  const dw = w * s, dh = h * s;
  return { pw, ph, x: (pw - dw) / 2, y: (ph - dh) / 2, dw, dh };
}

export const kb = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
export const baseName = (f: string) => f.replace(/\.[^.]+$/, "");

export type NumFormat = "n" | "page-n-of" | "n-of";
export const pageLabel = (f: NumFormat, i: number, total: number, start = 1) =>
  f === "n" ? `${i + start}` : f === "page-n-of" ? `Page ${i + start} of ${total + start - 1}` : `${i + start} / ${total + start - 1}`;

/** Where to start drawing text of width tw so it is centered at (cx, cy) after rotating by deg. */
export function centeredRotated(cx: number, cy: number, tw: number, th: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return { x: cx - (tw / 2) * Math.cos(a) + (th / 2) * Math.sin(a), y: cy - (tw / 2) * Math.sin(a) - (th / 2) * Math.cos(a) };
}

export type Corner = "bl" | "bc" | "br" | "tl" | "tc" | "tr";
export function cornerXY(c: Corner, pw: number, ph: number, tw: number, size: number, margin = 28) {
  const x = c[1] === "l" ? margin : c[1] === "r" ? pw - margin - tw : (pw - tw) / 2;
  const y = c[0] === "b" ? margin : ph - margin - size;
  return { x, y };
}

/** Read a scanned QR payload: a link, Wi-Fi login, or plain text. */
export function parseQr(s: string): { kind: "url"; url: string; host: string } | { kind: "wifi"; ssid: string; pass: string; type: string } | { kind: "text" } {
  if (/^https?:\/\//i.test(s)) { try { const u = new URL(s); return { kind: "url", url: u.href, host: u.host }; } catch { /* fall through */ } }
  if (/^WIFI:/i.test(s)) {
    const get = (k: string) => (s.match(new RegExp(`[:;]${k}:((?:\\\\.|[^;])*)`, "i"))?.[1] ?? "").replace(/\\(.)/g, "$1");
    return { kind: "wifi", ssid: get("S"), pass: get("P"), type: get("T") || "open" };
  }
  return { kind: "text" };
}

export type Line = { desc: string; qty: number; price: number };
/** Discount is taken off before tax. All amounts are rounded to 2 decimals. */
export function invoiceTotals(lines: Line[], taxPct: number, discount: number) {
  const r = (n: number) => Math.round(n * 100) / 100;
  const subtotal = r(lines.reduce((s, l) => s + (l.qty || 0) * (l.price || 0), 0));
  const disc = r(Math.min(subtotal, Math.max(0, discount || 0)));
  const tax = r(((subtotal - disc) * Math.max(0, taxPct || 0)) / 100);
  return { subtotal, disc, tax, total: r(subtotal - disc + tax) };
}
