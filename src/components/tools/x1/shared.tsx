"use client";
import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/form";
import { ticks } from "@/lib/tools/x1";
import { LiveError, Skeleton, useLive } from "../live/shared";

// useLive, but data belongs to the current key only: a new search never shows the previous answer.
export function useKeyed<T>(load: ((s: AbortSignal) => Promise<T>) | null, key: string) {
  const r = useLive<[string, T]>(load ? (s) => load(s).then((d) => [key, d] as [string, T], (e) => {
    throw e instanceof TypeError ? new Error("Could not reach the data service. Check your connection and try again.") : e;
  }) : null, key);
  return { ...r, data: r.data?.[0] === key ? r.data[1] : null };
}

// Error, loading and ready states of one request.
export function State<T>({ r, sk = "h-64", children }: { r: { data: T | null; err: string; loading: boolean; reload: () => void }; sk?: string; children: (d: T) => React.ReactNode }) {
  return (
    <div aria-live="polite">
      {r.err && !r.loading ? <LiveError msg={r.err} retry={r.reload} /> : r.data ? children(r.data) : <><span className="sr-only">Loading</span><Skeleton className={sk} /></>}
    </div>
  );
}

export const Hero: React.FC<{ label: React.ReactNode; value: React.ReactNode; children?: React.ReactNode }> = ({ label, value, children }) => (
  <section className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
    <p className="text-sm text-slate-300">{label}</p>
    <p className="mt-1 break-words font-display text-3xl font-bold tabular-nums sm:text-5xl">{value}</p>
    {children && <div className="mt-3 text-sm leading-relaxed text-slate-300">{children}</div>}
  </section>
);

export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{children}</p>;
export const H: React.FC<{ children: React.ReactNode }> = ({ children }) => <h3 className="mb-2 font-semibold text-slate-900">{children}</h3>;
export const A: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => <a className="underline" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
export const Card = "overflow-hidden rounded-2xl border border-slate-200 bg-white";

export const Chips: React.FC<{ items: readonly string[]; active?: string; onPick: (v: string) => void }> = ({ items, active, onPick }) => (
  <ul className="flex flex-wrap gap-2">
    {items.map((x) => (
      <li key={x}><button type="button" aria-pressed={active === undefined ? undefined : active === x} onClick={() => onPick(x)} className={`min-h-[44px] rounded-xl border px-3.5 text-sm transition-colors hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/25 ${active === x ? "border-emerald-600 bg-emerald-50 font-semibold text-emerald-900" : "border-slate-200 bg-white text-slate-800"}`}>{x}</button></li>
    ))}
  </ul>
);

export const Rows: React.FC<{ rows: [string, React.ReactNode][] }> = ({ rows }) => (
  <dl className={`divide-y divide-slate-100 ${Card}`}>
    {rows.filter(([, v]) => v !== "" && v != null).map(([k, v]) => (
      <div key={k} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 px-4 py-2.5 text-sm sm:grid-cols-[11rem_minmax(0,1fr)]"><dt className="text-slate-600">{k}</dt><dd className="break-words font-semibold text-slate-900">{v}</dd></div>
    ))}
  </dl>
);

export function SearchForm({ label, value, onChange, onSubmit, placeholder, button = "Search", children, ...p }: { label: string; value: string; onChange: (v: string) => void; onSubmit: () => void; button?: string; children?: React.ReactNode } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange" | "onSubmit" | "value">) {
  return (
    <form className="flex flex-wrap gap-2 sm:flex-nowrap" onSubmit={(e) => { e.preventDefault(); if (value.trim()) onSubmit(); }}>
      <label className="relative min-w-0 flex-[1_1_100%] sm:flex-1">
        <span className="sr-only">{label}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoCapitalize="none" autoCorrect="off" spellCheck={false} className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" {...p} />
      </label>
      <Button type="submit" className="flex-1 sm:flex-none" disabled={!value.trim()}>{button}</Button>
      {children}
    </form>
  );
}

// Clock that starts after mount (0 while prerendering) and ticks every ms.
export function useNow(ms = 1000) {
  const [now, setNow] = useState(0);
  useEffect(() => { setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(id); }, [ms]);
  return now;
}

export function useWidth() {
  const [el, ref] = useState<HTMLElement | null>(null), [w, setW] = useState(0);
  useEffect(() => { if (!el) return; const o = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width))); o.observe(el); return () => o.disconnect(); }, [el]);
  return [ref, w] as const;
}

export type Series = { name: string; pts: [number, number][] };
const STROKE = ["stroke-emerald-700", "stroke-orange-600"], FILL = ["fill-emerald-700", "fill-orange-600"], BG = ["bg-emerald-700", "bg-orange-600"];
// Line chart for one or two series. Drag, hover or use the arrow keys to read a value.
export function LineChart({ series, label, fx, fy, xTicks, h = 240 }: { series: Series[]; label: string; fx: (x: number) => string; fy: (y: number) => string; xTicks?: (x: number) => string; h?: number }) {
  const [ref, w] = useWidth(), [cur, setCur] = useState<number | null>(null);
  const xs = [...new Set(series.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b), ys = series.flatMap((s) => s.pts.map((p) => p[1]));
  if (xs.length < 2) return <Note>Not enough data for a chart.</Note>;
  const ty = ticks(Math.min(...ys), Math.max(...ys)), lo = ty[0], hi = ty[ty.length - 1];
  const left = Math.max(...ty.map((t) => fy(t).length)) * 6.8 + 10, right = 10, top = 10, bottom = 24;
  const X = (x: number) => left + ((x - xs[0]) / (xs[xs.length - 1] - xs[0])) * (w - left - right), Y = (y: number) => top + ((hi - y) / (hi - lo)) * (h - top - bottom);
  const n = Math.max(2, Math.min(6, Math.floor((w - left) / 80))), xt = Array.from({ length: n }, (_, i) => xs[Math.round((i * (xs.length - 1)) / (n - 1))]).filter((v, i, a) => a.indexOf(v) === i);
  const has = series.map((s) => new Set(s.pts.map((p) => p[0]))), both = xs.reduce((m, x, k) => (has.every((h) => h.has(x)) ? k : m), xs.length - 1);
  const i = Math.min(cur ?? both, xs.length - 1), at = xs[i]; // starts at the latest point that every series has
  const move = (e: React.PointerEvent<SVGSVGElement>) => { const px = e.clientX - e.currentTarget.getBoundingClientRect().left; let b = 0; xs.forEach((x, k) => { if (Math.abs(X(x) - px) < Math.abs(X(xs[b]) - px)) b = k; }); setCur(b); };
  const val = (s: Series) => s.pts.find((p) => p[0] === at)?.[1];
  const read = `${fx(at)}: ${series.map((s) => `${s.name} ${val(s) == null ? "no data" : fy(val(s)!)}`).join(", ")}`;
  return (
    <figure ref={ref}>
      <figcaption className="mb-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
        <span className="font-semibold tabular-nums text-slate-900">{fx(at)}</span>
        {series.map((s, k) => <span key={s.name} className="inline-flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-full ${BG[k]}`} aria-hidden />{s.name} <strong className="tabular-nums text-slate-900">{val(s) == null ? "no data" : fy(val(s)!)}</strong></span>)}
      </figcaption>
      {w > 0 && (
        <svg width={w} height={h} role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={xs.length - 1} aria-valuenow={i} aria-valuetext={read} className="block touch-pan-y rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          onPointerMove={move} onPointerDown={move} onPointerLeave={() => setCur(null)}
          onKeyDown={(e) => { const d = { ArrowLeft: -1, ArrowRight: 1, PageDown: -10, PageUp: 10 }[e.key]; if (d) { e.preventDefault(); setCur(Math.max(0, Math.min(xs.length - 1, i + d))); } }}>
          {ty.map((t) => <g key={t}><line x1={left} x2={w - right} y1={Y(t)} y2={Y(t)} className={t === 0 ? "stroke-slate-400" : "stroke-slate-200"} /><text x={left - 6} y={Y(t) + 4} textAnchor="end" className="fill-slate-600 text-[11px] tabular-nums">{fy(t)}</text></g>)}
          {xt.map((t, k) => <text key={t} x={X(t)} y={h - 6} textAnchor={k === 0 ? "start" : k === xt.length - 1 ? "end" : "middle"} className="fill-slate-600 text-[11px]">{(xTicks ?? fx)(t)}</text>)}
          {series.map((s, k) => <polyline key={s.name} points={s.pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" ")} fill="none" strokeWidth="2" strokeLinejoin="round" className={STROKE[k]} />)}
          <line x1={X(at)} x2={X(at)} y1={top} y2={h - bottom} strokeDasharray="3 3" className="stroke-slate-400" />
          {series.map((s, k) => val(s) != null && <circle key={s.name} cx={X(at)} cy={Y(val(s)!)} r="4.5" strokeWidth="2" className={`stroke-white ${FILL[k]}`} />)}
        </svg>
      )}
    </figure>
  );
}
