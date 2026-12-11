// Browser-only helpers shared by tool widgets.
import { randInt } from "./calc";

export function beep(times = 3, freq = 880) {
  try {
    const ctx = new AudioContext();
    for (let i = 0; i < times; i++) {
      const t = i * 0.35, o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.3, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    }
  } catch { /* audio blocked: the visual alert still shows */ }
}

// Fisher-Yates with crypto randomness.
export function shuffle<T>(a: T[]) {
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

export const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: d }) : "–");
export const money = (n: number) => (Number.isFinite(n) ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "–");
export const lines = (t: string) => t.split("\n").map((s) => s.trim()).filter(Boolean);
