// Printable arithmetic worksheet generator. Pure and seeded, so a seed in the URL rebuilds the same sheet.

export type Op = "add" | "sub" | "mul" | "div";
export type OpChoice = Op | "mix";

export interface WorksheetOptions {
  op: OpChoice;
  max: number; // largest operand for + and -; largest dividend for ÷
  count: number;
  noRegroup: boolean; // no carrying (+) and no borrowing (-)
}

export interface Problem {
  a: number;
  b: number;
  op: Op;
  answer: number;
}

export const SYMBOL: Record<Op, string> = { add: "+", sub: "−", mul: "×", div: "÷" };

// mulberry32: tiny deterministic PRNG
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

const digitsOk = (a: number, b: number, sub: boolean) => {
  for (; a > 0 || b > 0; a = Math.floor(a / 10), b = Math.floor(b / 10)) {
    const x = a % 10, y = b % 10;
    if (sub ? x < y : x + y > 9) return false;
  }
  return true;
};

function one(op: Op, o: WorksheetOptions, r: () => number): Problem {
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const factorMax = Math.min(o.max, 12);
  const lo = o.max >= 20 ? 1 : 0; // skip "+ 0" drills once kids are past the basics
  for (let i = 0; ; i++) {
    let a = 0, b = 0, answer = 0;
    if (op === "add") {
      answer = int(2 * lo, o.max); a = int(lo, answer - lo); b = answer - a; // pick the sum first so both addends spread evenly
    } else if (op === "sub") {
      a = int(2 * lo, o.max); b = int(lo, a - lo); answer = a - b;
    } else if (op === "mul") {
      a = int(0, o.max <= 20 ? factorMax : o.max <= 100 ? 99 : 999); b = int(0, factorMax); answer = a * b;
    } else {
      b = int(1, factorMax); answer = int(0, Math.max(1, Math.floor(o.max / b))); a = b * answer;
      if (o.max <= 20) { answer = int(0, factorMax); a = b * answer; } // classic times-table division
    }
    const regroupOk = !o.noRegroup || (op !== "add" && op !== "sub") || digitsOk(a, b, op === "sub");
    // shortcut: retry loop, fine for these ranges (no-carry hit rate is well above 1%)
    if ((regroupOk && a + b > 0) || i > 2000) return { a, b, op, answer };
  }
}

export function generate(o: WorksheetOptions, seed: number): Problem[] {
  const r = rng(seed);
  const ops: Op[] = o.op === "mix" ? ["add", "sub", "mul", "div"] : [o.op];
  const out: Problem[] = [];
  const seen = new Set<string>();
  while (out.length < o.count) {
    const p = one(ops[out.length % ops.length], o, r);
    const key = `${p.a}${p.op}${p.b}`;
    // avoid repeats while the range has room for them
    if (seen.has(key) && seen.size < o.max * 2) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
}
