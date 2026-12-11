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
