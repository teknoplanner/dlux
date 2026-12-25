import { clamp } from "../util.ts";
import { near4 } from "../logic.ts";
export * from "../engine.ts";
export const near = (i: number, n: number, rows = n) => near4(i, n, rows);
// Replace the children without dropping keyboard focus to the page.
export function refill(el: HTMLElement, kids: Node[]) { const i = [...el.children].indexOf(document.activeElement as Element); el.replaceChildren(...kids); if (i >= 0) (el.children[Math.min(i, kids.length - 1)] as HTMLElement | undefined)?.focus({ preventScroll: true }); }

import type { Draw } from "../engine.ts";
// Short-lived debris for hits and pickups.
export class Bits {
  private l: { x: number; y: number; vx: number; vy: number; t: number; c: string; r: number }[] = [];
  burst(x: number, y: number, c: string, n = 10, v = 160) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (0.3 + Math.random()); this.l.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 1, c, r: 1.5 + Math.random() * 3 }); } }
  draw(d: Draw, dt: number, gravity = 300) { for (const p of this.l) { p.t -= dt * 2; p.vy += gravity * dt; p.x += p.vx * dt; p.y += p.vy * dt; d.circle(p.x, p.y, p.r * Math.max(0, p.t), p.c); } this.l = this.l.filter((p) => p.t > 0); }
}

export interface Ball { x: number; y: number; vx: number; vy: number }

// Pushes a ball out of a segment (or a point when both ends match) and reflects it. Returns the impact speed.
export const bump = (b: Ball, [x1, y1, x2, y2]: number[], r: number, e: number) => {
  const dx = x2 - x1, dy = y2 - y1, k = clamp(((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const nx = b.x - x1 - dx * k, ny = b.y - y1 - dy * k, l = Math.hypot(nx, ny);
  if (l >= r || !l) return 0;
  const ux = nx / l, uy = ny / l, v = b.vx * ux + b.vy * uy;
  b.x += ux * (r - l); b.y += uy * (r - l);
  if (v >= 0) return 0;
  b.vx -= (1 + e) * v * ux; b.vy -= (1 + e) * v * uy;
  return -v;
};export const ell = (d: Draw, x: number, y: number, rx: number, ry: number, c: string, a = 0, b = Math.PI * 2) => { d.c.fillStyle = c; d.c.beginPath(); d.c.ellipse(x, y, rx, ry, 0, a, b); d.c.fill(); };
