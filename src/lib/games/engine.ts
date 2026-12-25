// Small runtime shared by every browser game: lifecycle, input, sound, DOM and canvas helpers.

export type Dir = "up" | "down" | "left" | "right";
export interface GameDef {
  modes?: string[];
  best?: "high" | "low";
  unit?: string;
  timed?: boolean; // score is the seconds needed to win
  live?: boolean; // real-time: waits for the first input and can be paused
  run(g: G): void | Promise<void>;
}
export interface Result { won?: boolean; title: string; detail?: string }
export interface Hooks {
  score(n: number): void;
  time(s: number): void;
  msg(t: string): void;
  over(r: Result, score: number | null): void;
  state(s: "ready" | "running" | "paused"): void;
}
type Props = Record<string, any>;
type Kid = Node | string | number | null | undefined | false;

export const P = {
  ink: "#17211f", night: "#13201d", cream: "#fbf3e1", paper: "#fffaf0", tomato: "#e2553a", gold: "#f0b433",
  leaf: "#2f9e6e", sea: "#2478ad", sky: "#8fd0e3", plum: "#80406f", mint: "#a9dfbf", sand: "#e9d3a4", stone: "#8a948f", white: "#ffffff",
};
export const HUES = [P.tomato, P.gold, P.leaf, P.sea, P.plum, P.sky, "#f08fa0", "#8b5e34", "#b7c94a", "#4b5a56", "#f07f2e", "#1f5f4a"];

const sfx: Record<string, [number, number, number, OscillatorType][]> = {
  tap: [[420, 0, 0.04, "triangle"]],
  move: [[300, 0, 0.05, "triangle"]],
  pop: [[520, 0, 0.05, "sine"], [780, 0.04, 0.06, "sine"]],
  good: [[523, 0, 0.08, "triangle"], [784, 0.08, 0.12, "triangle"]],
  bad: [[180, 0, 0.16, "sawtooth"]],
  hit: [[140, 0, 0.07, "square"]],
  win: [[523, 0, 0.1, "triangle"], [659, 0.1, 0.1, "triangle"], [784, 0.2, 0.1, "triangle"], [1047, 0.3, 0.25, "triangle"]],
  lose: [[330, 0, 0.14, "triangle"], [262, 0.14, 0.14, "triangle"], [196, 0.28, 0.28, "triangle"]],
};
let audio: AudioContext | null = null;
export const sound = { on: true };

export function tone(freq: number, at = 0, len = 0.1, type: OscillatorType = "triangle", vol = 0.09) {
  if (!sound.on || typeof window === "undefined" || !navigator.userActivation?.hasBeenActive) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") void audio.resume();
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + at;
    o.type = type; o.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(v).connect(audio.destination); o.start(t); o.stop(t + len + 0.02);
  } catch { /* no audio device: play silently */ }
}

export const dirOf = (k: string): Dir | null =>
  ({ up: "up", w: "up", down: "down", s: "down", left: "left", a: "left", right: "right", d: "right" } as Record<string, Dir>)[k] ?? null;
const keyName = (k: string) => (k === " " ? "space" : k.replace("Arrow", "").toLowerCase());

export class G {
  dead = false;
  ended = false;
  running = false;
  paused = false;
  points = 0;
  secs = 0;
  held = new Set<string>();
  private off: (() => void)[] = [];
  private keyFns: ((k: string, e?: KeyboardEvent) => void)[] = [];
  private upFns: ((k: string) => void)[] = [];

  constructor(public el: HTMLElement, public mode: string, public def: GameDef, private hooks: Hooks) {
    const wake = (e: Event) => { if (this.paused) e.stopPropagation(); this.start(); }; // the tap that ends a pause does nothing else
    // Letter and number pads never take focus from the mouse, so a typed Enter still submits.
    this.on(el, "mousedown", (e: MouseEvent) => { if ((e.target as HTMLElement).closest(".gx-kb,.gx-pin,.gx-hive")) { e.preventDefault(); if (!el.contains(document.activeElement)) el.focus({ preventScroll: true }); } });
    for (const t of ["pointerdown", "click"]) this.on(el, t, wake, { capture: true }); // click covers Enter and Space on a focused cell
    this.on(window, "keydown", (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || this.ended) return;
      const t = e.target as HTMLElement, k = keyName(e.key);
      if (t.closest?.("input,textarea,select,[contenteditable]")) return;
      const inside = el.contains(t) || t === document.body;
      if (!inside) return;
      // Reading further down the page: keys scroll as usual until the board is back in view.
      const box = el.getBoundingClientRect(), seen = box.top + box.height / 2 > 0 && box.top < innerHeight;
      if (!el.contains(t) && !seen) return;
      if ((k === "space" || k === "enter") && t.closest("button,a,summary")) { if (el.contains(t)) this.start(); return; }
      if (def.live && k === "p" && this.running) return this.pause(!this.paused);
      if (def.live && !this.running && !["space", "enter", "up", "down", "left", "right"].includes(k) && !(k.length === 1 && el.contains(t))) return;
      if ((this.keyFns.length || def.live) && ["up", "down", "left", "right", "space"].includes(k)) e.preventDefault();
      if (["shift", "tab", "escape"].includes(k)) return;
      this.press(k, e);
    });
    this.on(window, "keyup", (e: KeyboardEvent) => this.release(keyName(e.key)));
    this.on(window, "blur", () => this.held.clear());
    this.on(document, "visibilitychange", () => document.hidden && def.live && this.running && this.pause(true));
    if (def.timed) this.every(1000, () => { if (this.running) hooks.time(++this.secs); });
  }

  press(k: string, e?: KeyboardEvent) {
    if (this.ended) return;
    if (this.paused) return this.pause(false);
    this.start();
    this.held.add(k);
    for (const f of this.keyFns) f(k, e);
  }
  release(k: string) { this.held.delete(k); for (const f of this.upFns) f(k); }
  start() {
    if (this.paused) return this.pause(false);
    if (this.running || this.ended) return;
    this.running = true;
    this.hooks.state("running");
  }
  pause(v: boolean) { this.paused = v; this.held.clear(); this.hooks.state(v ? "paused" : "running"); }

  on(t: EventTarget, type: string, fn: (e: any) => void, o?: AddEventListenerOptions) {
    t.addEventListener(type, fn, o);
    this.off.push(() => t.removeEventListener(type, fn, o));
  }
  onKey(fn: (k: string, e?: KeyboardEvent) => void) { this.keyFns.push(fn); }
  onKeyUp(fn: (k: string) => void) { this.upFns.push(fn); }
  every(ms: number, fn: () => void) {
    const id = setInterval(() => { if (!this.ended && !this.paused) fn(); }, ms);
    const stop = () => clearInterval(id);
    this.off.push(stop);
    return stop;
  }
  after(ms: number, fn: () => void) {
    const id = setTimeout(() => { if (!this.dead) fn(); }, ms);
    this.off.push(() => clearTimeout(id));
    return () => clearTimeout(id);
  }
  wait(ms: number) { return new Promise<void>((r) => this.after(ms, r)); }
  // Paints once immediately, then runs every frame while the game is live.
  loop(fn: (dt: number) => void) {
    let id = 0, last = 0;
    const tick = (t: number) => {
      id = requestAnimationFrame(tick);
      const dt = Math.min((t - last) / 1000, 1 / 30);
      last = t;
      if (this.ended || this.paused || (this.def.live && !this.running)) return;
      fn(dt);
    };
    fn(0);
    id = requestAnimationFrame(tick);
    this.off.push(() => cancelAnimationFrame(id));
  }

  score(n: number) { this.points = n; this.hooks.score(n); }
  add(n: number) { this.score(this.points + n); }
  msg(t: string) { this.hooks.msg(t); }
  sfx(n: keyof typeof sfx) { for (const [f, at, len, type] of sfx[n]) tone(f, at, len, type); }
  over(r: Result) {
    if (this.ended || this.dead) return;
    this.ended = true;
    this.held.clear();
    this.sfx(r.won === false ? "lose" : "win");
    const s = !this.def.best && !this.def.timed ? null : this.def.timed ? (r.won ? this.secs : null) : this.def.best === "low" && !r.won ? null : this.points;
    this.after(450, () => this.hooks.over(r, s));
  }
  destroy() { this.dead = true; this.ended = true; this.off.forEach((f) => f()); this.off = []; this.el.replaceChildren(); }
}

// ---------- DOM ----------
export function h(tag: string, props: Props = {}, ...kids: Kid[]): HTMLElement {
  const [name, ...cls] = tag.split(".");
  const el = document.createElement(name || "div");
  if (cls.length) el.className = cls.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className += ` ${v}`;
    else if (k === "style") for (const [p, x] of Object.entries(v)) p.startsWith("--") ? el.style.setProperty(p, String(x)) : ((el.style as any)[p] = x);
    else if (k.startsWith("on")) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? "" : String(v));
  }
  if (name === "button" && !props.type) el.setAttribute("type", "button");
  el.append(...kids.filter((k): k is Node | string | number => k != null && k !== false).map((k) => (k instanceof Node ? k : String(k))));
  return el;
}
export const btn = (label: string, onClick: () => void, cls = "") => h("button.gx-btn", { class: cls, onclick: onClick }, label);
export const row = (...kids: Kid[]) => h("div.gx-row", {}, ...kids);

export interface GridOpts {
  cls?: string; max?: number; label?: string; gap?: number;
  click?: (i: number, b: HTMLElement) => void;
  alt?: (i: number) => void; // right click, long press or F
}
export function grid(g: G, cols: number, rows: number, o: GridOpts = {}) {
  const cells = Array.from({ length: cols * rows }, (_, i) =>
    h("button.gx-cell", { tabindex: i ? -1 : 0, "data-i": i, "aria-label": `Row ${((i / cols) | 0) + 1}, column ${(i % cols) + 1}` }));
  const el = h("div.gx-grid", { class: o.cls, role: "group", "aria-label": o.label ?? "Game board", style: { "--cols": cols, "--rows": rows, "--max": `${o.max ?? 480}px`, "--gap": `${o.gap ?? 2}px` } }, ...cells);
  let long: (() => void) | null = null, skip = false, px = 0, py = 0;
  const at = (e: Event) => { const b = (e.target as HTMLElement).closest?.("[data-i]") as HTMLElement | null; return b ? +b.dataset.i! : -1; };
  const focus = (i: number) => { cells.forEach((c) => (c.tabIndex = -1)); cells[i].tabIndex = 0; cells[i].focus({ preventScroll: true }); };
  g.on(el, "click", (e) => { if (skip) { skip = false; return; } const i = at(e); if (i >= 0 && !g.ended) o.click?.(i, cells[i]); });
  if (o.alt) {
    g.on(el, "contextmenu", (e: Event) => { e.preventDefault(); const i = at(e); if (i >= 0 && !g.ended && !skip) o.alt!(i); });
    g.on(el, "pointerdown", (e: PointerEvent) => { skip = false; px = e.clientX; py = e.clientY; const i = at(e); if (e.pointerType === "touch" && i >= 0) long = g.after(380, () => { skip = true; if (!g.ended) o.alt!(i); }); });
    g.on(el, "pointermove", (e: PointerEvent) => { if (Math.hypot(e.clientX - px, e.clientY - py) > 8) long?.(); }); // a drag is not a long press
    for (const t of ["pointerup", "pointerleave", "pointercancel"]) g.on(el, t, () => long?.());
  }
  g.on(el, "keydown", (e: KeyboardEvent) => {
    const i = at(e), k = keyName(e.key);
    if (i < 0) return;
    const step = (j: number) => { const x = j % cols, y = (j / cols) | 0; return k === "left" && x ? j - 1 : k === "right" && x < cols - 1 ? j + 1 : k === "up" && y ? j - cols : k === "down" && y < rows - 1 ? j + cols : -1; };
    let n = step(i);
    while (n >= 0 && cells[n].hasAttribute("disabled")) n = step(n);
    if (["left", "right", "up", "down"].includes(k)) { e.preventDefault(); e.stopPropagation(); g.start(); if (n >= 0) focus(n); }
    if (k === "f" && o.alt && !g.ended) { e.stopPropagation(); g.start(); o.alt(i); }
  });
  return { el, cells, focus };
}

// Buttons shown on touch screens that act like keys. "left:Left" sets key and label.
export function pad(g: G, ...keys: string[]) {
  const glyph: Record<string, string> = { left: "◀", right: "▶", up: "▲", down: "▼" };
  const el = h("div.gx-pad", { class: keys.length === 4 && keys.includes("up") ? "gx-pad4" : "" }, ...keys.map((s) => {
    const [k, label] = s.split(":");
    const b = h("button", { "data-k": k, "aria-label": label ?? k }, label ?? glyph[k] ?? k);
    g.on(b, "pointerdown", (e: PointerEvent) => { e.preventDefault(); g.press(k); });
    for (const t of ["pointerup", "pointerleave", "pointercancel"]) g.on(b, t, () => g.release(k));
    g.on(b, "contextmenu", (e: Event) => e.preventDefault());
    return b;
  }));
  g.el.append(el);
  return el;
}

export function swipe(g: G, el: HTMLElement, fn: (d: Dir) => void) {
  let x = 0, y = 0, on = false;
  el.style.touchAction = "none";
  g.on(el, "pointerdown", (e: PointerEvent) => { x = e.clientX; y = e.clientY; on = true; });
  g.on(window, "pointermove", (e: PointerEvent) => {
    if (!on || g.ended) return;
    const dx = e.clientX - x, dy = e.clientY - y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return;
    on = false;
    fn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
  });
  g.on(window, "pointerup", () => (on = false));
}

// ---------- Canvas ----------
export interface Pt { x: number; y: number }
export class Draw {
  constructor(public c: CanvasRenderingContext2D, public W: number, public H: number, public el: HTMLCanvasElement) {}
  clear(color: string) { this.c.fillStyle = color; this.c.fillRect(0, 0, this.W, this.H); }
  rect(x: number, y: number, w: number, hh: number, color: string, r = 0) { const c = this.c; c.fillStyle = color; c.beginPath(); r ? c.roundRect(x, y, w, hh, r) : c.rect(x, y, w, hh); c.fill(); }
  box(x: number, y: number, w: number, hh: number, color: string, lw = 2, r = 0) { const c = this.c; c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.roundRect(x, y, w, hh, r); c.stroke(); }
  circle(x: number, y: number, r: number, color: string) { const c = this.c; c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, 7); c.fill(); }
  ring(x: number, y: number, r: number, color: string, lw = 2, a = 0, b = Math.PI * 2) { const c = this.c; c.strokeStyle = color; c.lineWidth = lw; c.beginPath(); c.arc(x, y, Math.max(r, 0), a, b); c.stroke(); }
  line(x1: number, y1: number, x2: number, y2: number, color: string, lw = 2) { const c = this.c; c.strokeStyle = color; c.lineWidth = lw; c.lineCap = "round"; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  poly(pts: number[], color: string, stroke = 0) { const c = this.c; c.beginPath(); for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); if (stroke) { c.strokeStyle = color; c.lineWidth = stroke; c.lineJoin = "round"; c.stroke(); } else { c.fillStyle = color; c.fill(); } }
  text(s: string | number, x: number, y: number, size: number, color: string, align: CanvasTextAlign = "center") { const c = this.c; c.fillStyle = color; c.font = `700 ${size}px "Space Grotesk", system-ui, sans-serif`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(String(s), x, y); }
  at(x: number, y: number, rot: number, fn: () => void) { const c = this.c; c.save(); c.translate(x, y); c.rotate(rot); fn(); c.restore(); }
  pos(e: PointerEvent): Pt { const r = this.el.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * this.W, y: ((e.clientY - r.top) / r.height) * this.H }; }
}
export function canvas(g: G, W: number, H: number, label: string) {
  const el = h("canvas.gx-canvas", { width: W * 2, height: H * 2, role: "img", "aria-label": label, style: { aspectRatio: `${W}/${H}`, "--ar": W / H, "--max": `${Math.round(Math.max(W, H > W ? 460 : 720))}px` } }) as HTMLCanvasElement;
  g.el.append(el);
  const c = el.getContext("2d")!;
  c.scale(2, 2);
  return new Draw(c, W, H, el);
}
export function pointer(g: G, d: Draw, o: { down?: (p: Pt) => void; move?: (p: Pt, down: boolean) => void; up?: (p: Pt) => void }) {
  let down = false;
  d.el.style.touchAction = "none";
  g.on(d.el, "pointerdown", (e: PointerEvent) => { if (g.ended) return; down = true; try { d.el.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } o.down?.(d.pos(e)); });
  g.on(d.el, "pointermove", (e: PointerEvent) => { if (!g.ended) o.move?.(d.pos(e), down); });
  for (const t of ["pointerup", "pointercancel"]) g.on(d.el, t, (e: PointerEvent) => { if (down && !g.ended) o.up?.(d.pos(e)); down = false; });
}

// ---------- Misc ----------
export * from "./util.ts";

let dict: Promise<{ common: string[]; all: Set<string> }> | null = null;
export function words() {
  return (dict ??= fetch("/games/words.txt")
    .then((r) => { if (!r.ok) throw new Error(`words.txt ${r.status}`); return r.text(); })
    .then((t) => { const [a, b] = t.trim().split("\n"); const common = a.split(" "); return { common, all: new Set([...common, ...b.split(" ")]) }; })
    .catch((e) => { dict = null; throw e; }));
}
