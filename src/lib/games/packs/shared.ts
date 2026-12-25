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
