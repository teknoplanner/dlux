// DOM-free helpers, importable from Node checks.
export const rnd = (n: number) => Math.floor(Math.random() * n);
export const between = (a: number, b: number) => a + Math.random() * (b - a);
export const pick = <T,>(a: readonly T[]): T => a[rnd(a.length)];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
