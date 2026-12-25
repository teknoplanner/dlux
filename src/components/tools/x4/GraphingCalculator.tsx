"use client";
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import { Button, Input, Segmented } from "@/components/ui/form";
import { cleanFn, graphY, nice, num, zeros } from "@/lib/tools/x4";
import { Axes, Err, H, Note, curve, focus } from "./shared";

const COLORS = ["#047857", "#b45309", "#1d4ed8", "#be123c"];
const HOME = { cx: 0, cy: 0, span: 20 };
type View = typeof HOME;
const near = (v: number, span: number) => +(Math.abs(v) < span * 1e-9 ? 0 : v).toPrecision(8);

export default function GraphingCalculator() {
  const [fns, setFns] = useState(["x^2 - 4", "x + 2"]), [view, setView] = useState<View>(HOME), [mode, setMode] = useState<"rad" | "deg">("rad"), [tx, setTx] = useState("1");
  const [w, setW] = useState(640), h = Math.round(Math.min(460, Math.max(300, w * 0.62)));
  const box = useRef<HTMLDivElement>(null), ptr = useRef(new Map<number, [number, number]>()), moved = useRef(0);
  const s = view.span / w, x0 = view.cx - view.span / 2, x1 = view.cx + view.span / 2, y0 = view.cy - (h * s) / 2, y1 = view.cy + (h * s) / 2, B = { w, h, x0, x1, y0, y1 };
  const px = (x: number) => (x - x0) / s, py = (y: number) => (y1 - y) / s;
  const f = useMemo(() => fns.map((t) => { const c = cleanFn(t); return c ? (x: number) => graphY(c, x, mode === "deg") : null; }), [fns, mode]);
  const curves = f.map((g) => (g ? curve(g, B, 1.5) : ""));

  // zoom by k around a point given in pixels
  const zoom = (k: number, at?: [number, number]) => setView((v) => {
    const span = Math.min(1e6, Math.max(1e-4, v.span * k)), r = span / v.span, u = v.span / w, ax = at ? v.cx + (at[0] - w / 2) * u : v.cx, ay = at ? v.cy - (at[1] - h / 2) * u : v.cy;
    return { cx: ax + (v.cx - ax) * r, cy: ay + (v.cy - ay) * r, span };
  });
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(() => el.clientWidth && setW(el.clientWidth)); ro.observe(el);
    const wheel = (e: WheelEvent) => { e.preventDefault(); const r = el.getBoundingClientRect(); zoomRef.current(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004), [e.clientX - r.left, e.clientY - r.top]); };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => { ro.disconnect(); el.removeEventListener("wheel", wheel); };
  }, []);
  const at = (e: React.PointerEvent): [number, number] => { const r = box.current!.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const traceAt = (p: [number, number]) => setTx(String(+(x0 + p[0] * s).toFixed(Math.max(0, Math.min(8, 2 - Math.floor(Math.log10(view.span / 10)))))));
  const move = (e: React.PointerEvent) => {
    const p = at(e), m = ptr.current, old = m.get(e.pointerId);
    if (!old) { if (e.pointerType === "mouse") traceAt(p); return; }
    const other = [...m].find(([id]) => id !== e.pointerId)?.[1];
    if (other) {
      const d = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      zoom(d(old, other) / d(p, other), [(p[0] + other[0]) / 2, (p[1] + other[1]) / 2]);
    }
    const k = other ? 0.5 : 1; // two fingers: the middle point moves half as far
    setView((v) => ({ ...v, cx: v.cx - ((p[0] - old[0]) * k * v.span) / w, cy: v.cy + ((p[1] - old[1]) * k * v.span) / w }));
    moved.current += Math.abs(p[0] - old[0]) + Math.abs(p[1] - old[1]); m.set(e.pointerId, p);
  };
  const up = (e: React.PointerEvent) => { if (ptr.current.delete(e.pointerId) && moved.current < 6 && e.type === "pointerup") traceAt(at(e)); };
  const key = (e: React.KeyboardEvent) => {
    const d = view.span / 10, k: Record<string, () => void> = { ArrowLeft: () => setView({ ...view, cx: view.cx - d }), ArrowRight: () => setView({ ...view, cx: view.cx + d }), ArrowUp: () => setView({ ...view, cy: view.cy + d }), ArrowDown: () => setView({ ...view, cy: view.cy - d }), "+": () => zoom(0.7), "=": () => zoom(0.7), "-": () => zoom(1 / 0.7), "0": () => setView(HOME) };
    if (k[e.key] && !e.metaKey && !e.ctrlKey) { e.preventDefault(); k[e.key](); }
  };

  const dv = useDeferredValue(view), df = useDeferredValue(f);
  const points = useMemo(() => {
    const a = dv.cx - dv.span / 2 - dv.span * 1.3e-4, b = dv.cx + dv.span / 2; // shifted so round numbers do not all land on samples
    const roots = df.map((g) => (g ? zeros(g, a, b).slice(0, 12) : []));
    const meets = df.flatMap((g, i) => df.slice(i + 1).map((k, j) => ({ i, j: i + 1 + j, xs: g && k ? zeros((x) => g(x) - k(x), a, b).slice(0, 12) : [] }))).filter((m) => m.xs.length);
    return { roots, meets };
  }, [dv, df]);
  const t = num(tx), step = view.span / 20;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {fns.map((v, i) => {
          const g = f[i], bad = g && !curves[i] && [0.5, 1, 2, -1.5, 30].every((x) => Number.isNaN(g(x)));
          return (
            <div key={i}>
              <div className="flex items-center gap-2">
                <label htmlFor={`fn${i}`} className="shrink-0 whitespace-nowrap font-mono text-base font-bold" style={{ color: COLORS[i] }}>y{i + 1} =</label>
                <Input id={`fn${i}`} value={v} onChange={(e) => setFns(fns.map((o, k) => (k === i ? e.target.value : o)))} spellCheck={false} autoCapitalize="none" autoComplete="off" className="min-w-0 flex-1 font-mono" placeholder="2x + 1" />
                {fns.length > 1 && <button type="button" aria-label={`Remove y${i + 1}`} onClick={() => setFns(fns.filter((_, k) => k !== i))} className={`flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 ${focus}`}><X className="h-4 w-4" /></button>}
              </div>
              {bad && <div className="mt-1 pl-14"><Err>Cannot read this. Try 2x + 1, x^2 or sin(x).</Err></div>}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        {fns.length < 4 && <Button variant="secondary" onClick={() => setFns([...fns, ""])}><Plus className="h-4 w-4" />Add function</Button>}
        <div className="w-56"><Segmented label="Angles in trig functions" value={mode} onChange={setMode} options={[["rad", "Radians"], ["deg", "Degrees"]]} /></div>
      </div>
      <div>
        <div ref={box} tabIndex={0} role="group" aria-label="Graph. Arrow keys move the view, plus and minus zoom, 0 resets." onKeyDown={key}
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); if (!ptr.current.size) moved.current = 0; ptr.current.set(e.pointerId, at(e)); }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className={`relative w-full cursor-crosshair touch-none overflow-hidden rounded-xl border border-slate-300 bg-white active:cursor-grabbing ${focus}`} style={{ height: h }}>
          <svg width={w} height={h} role="img" aria-label={`Graph of ${fns.filter(Boolean).map((v, i) => `y${i + 1} = ${cleanFn(v)}`).join(", ")}`} className="block">
            <Axes {...B} />
            {curves.map((d, i) => d && <path key={i} d={d} fill="none" stroke={COLORS[i]} strokeWidth={2.5} strokeLinejoin="round" />)}
            {points.roots.flatMap((xs, i) => xs.map((x) => <circle key={`${i}-${x}`} cx={px(x)} cy={py(0)} r={4.5} fill="#fff" stroke={COLORS[i]} strokeWidth={2} />))}
            {points.meets.flatMap((m) => m.xs.map((x) => { const y = f[m.i]?.(x) ?? NaN; return Number.isFinite(y) && <circle key={`${m.i}${m.j}-${x}`} cx={px(x)} cy={py(y)} r={5} fill="#0f172a" />; }))}
            {t >= x0 && t <= x1 && <>
              <line x1={px(t)} x2={px(t)} y1={0} y2={h} stroke="#0f172a" strokeDasharray="4 4" strokeOpacity={0.5} />
              {f.map((g, i) => { const y = g?.(t) ?? NaN; return y >= y0 && y <= y1 && <circle key={i} cx={px(t)} cy={py(y)} r={4.5} fill={COLORS[i]} stroke="#fff" strokeWidth={1.5} />; })}
            </>}
          </svg>
          <div className="absolute right-2 top-2 flex flex-col gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
            {([[Plus, "Zoom in", () => zoom(0.7)], [Minus, "Zoom out", () => zoom(1 / 0.7)], [RotateCcw, "Reset view", () => setView(HOME)]] as const).map(([I, l, go]) => (
              <button key={l} type="button" aria-label={l} title={l} onClick={go} className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white/95 text-slate-800 hover:bg-slate-50 ${focus}`}><I className="h-4 w-4" /></button>
            ))}
          </div>
        </div>
        <p className="mt-2 text-sm text-slate-600">Drag to move, scroll or pinch to zoom, tap or hover to trace. Keyboard: arrows, + and −, 0 to reset.</p>
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="space-y-3">
          <H>Trace</H>
          <div className="flex items-end gap-2">
            <Input label="x value" type="number" step="any" value={tx} onChange={(e) => setTx(e.target.value)} className="min-w-0 flex-1" />
            <Button variant="secondary" className="px-0 w-11" aria-label="Move trace left" onClick={() => setTx(String(near((t || 0) - step, view.span)))}>−</Button>
            <Button variant="secondary" className="px-0 w-11" aria-label="Move trace right" onClick={() => setTx(String(near((t || 0) + step, view.span)))}>+</Button>
          </div>
          <ul className="space-y-1.5">
            {f.map((g, i) => g && <li key={i} className="flex items-baseline justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-[15px]"><span className="font-mono font-bold" style={{ color: COLORS[i] }}>y{i + 1}</span><span className="font-semibold tabular-nums text-slate-900">{Number.isFinite(g(t)) ? nice(near(g(t), 1)) : "undefined"}</span></li>)}
          </ul>
        </div>
        <div className="space-y-3">
          <H>Roots and intersections in view</H>
          <ul className="space-y-1.5 text-[15px]">
            {points.roots.map((xs, i) => f[i] && <li key={i} className="rounded-lg bg-slate-50 px-3 py-2"><span className="font-mono font-bold" style={{ color: COLORS[i] }}>y{i + 1}</span> <span className="text-slate-700">{xs.length ? <>crosses the x-axis at <strong className="tabular-nums text-slate-900">{xs.map((x) => `x = ${nice(near(x, view.span), 5)}`).join(", ")}</strong></> : "has no root in view"}</span></li>)}
            {points.meets.map((m) => <li key={`${m.i}${m.j}`} className="rounded-lg bg-slate-50 px-3 py-2 text-slate-700">y{m.i + 1} and y{m.j + 1} meet at <strong className="tabular-nums text-slate-900">{m.xs.map((x) => `(${nice(near(x, view.span), 5)}, ${nice(near(f[m.i]?.(x) ?? NaN, view.span), 5)})`).join(", ")}</strong></li>)}
          </ul>
        </div>
      </div>
      <Note>Functions: sin, cos, tan, asin, acos, atan, sqrt, cbrt, ln, log, abs, exp, with pi and e. Put brackets around what a function works on: sin(2x), not sin 2x. Roots are found numerically, so very narrow ones can be missed until you zoom in.</Note>
    </div>
  );
}
