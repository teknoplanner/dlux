"use client";
import React, { useEffect, useId, useState } from "react";
import { Trash2 } from "lucide-react";
import { fmt, money } from "@/lib/tools/client";
import { ticks } from "@/lib/tools/x3";

/** Amounts carry no currency sign. Cents are noise on large sums. */
export const cash = (n: number) => (Math.abs(n) < 10000 ? money(Math.round(n * 100) / 100 || 0) : fmt(Math.round(n), 0));
export const short = (n: number) => (Number.isFinite(n) ? n.toLocaleString(undefined, { notation: "compact", maximumFractionDigits: 1 }) : "–");
export const span = (months: number) => { const y = Math.floor(months / 12), m = months % 12; return [y && `${y} yr`, (m || !y) && `${m} mo`].filter(Boolean).join(" "); };

/** Text state for a set of number inputs: {...f("price")} binds one of them. */
export function useFields<T extends Record<string, string>>(init: T) {
  const [v, setV] = useState(init);
  const set = (p: Partial<T>) => setV((o) => ({ ...o, ...p }));
  const f = (k: keyof T) => ({ type: "number", step: "any", value: v[k], onChange: (e: React.ChangeEvent<HTMLInputElement>) => set({ [k]: e.target.value } as Partial<T>) });
  return [v, f, set] as const;
}

/** State kept in this browser. Starts from the example, then swaps in saved data if it has the right shape. */
export function useSaved<T>(key: string, init: T, ok: (x: T) => boolean) {
  const [v, setV] = useState(init), [ready, setReady] = useState(false);
  useEffect(() => { try { const s = JSON.parse(localStorage.getItem(key) || "null"); if (s && ok(s)) setV(s); } catch { /* unreadable: keep the example */ } setReady(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);
  useEffect(() => { if (ready) try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* storage full or blocked */ } }, [key, v, ready]);
  return [v, setV] as const;
}
export type NamedAmount = { name: string; amount: string };
export const isRows = (x: unknown): x is NamedAmount[] => Array.isArray(x) && x.every((r) => r && typeof r.name === "string" && typeof r.amount === "string");

export const Problem: React.FC<{ msg: string }> = ({ msg }) => <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{msg}</p>;
export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs leading-relaxed text-slate-600">{children}</p>;
export const H: React.FC<{ children: React.ReactNode }> = ({ children }) => <h2 className="text-sm font-semibold text-slate-800">{children}</h2>;

export const Answer: React.FC<{ label: string; value: React.ReactNode; children?: React.ReactNode }> = ({ label, value, children }) => (
  <div aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
    <p className="text-sm font-semibold text-emerald-900">{label}</p>
    <p className="mt-1 break-words font-display text-4xl font-bold leading-tight tabular-nums text-emerald-900 sm:text-5xl">{value}</p>
    {children && <div className="mt-2 text-sm leading-relaxed text-slate-700">{children}</div>}
  </div>
);

export const RemoveButton: React.FC<{ label: string; onClick: () => void; disabled?: boolean }> = ({ label, ...p }) => (
  <button type="button" aria-label={label} {...p} className="flex h-[46px] w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 disabled:pointer-events-none disabled:opacity-30"><Trash2 className="h-4 w-4" aria-hidden /></button>
);

/** First column left, the rest right. Scrolls inside its own box. */
export const Table: React.FC<{ label: string; head: string[]; rows: React.ReactNode[][]; mark?: number; minWidth?: number; tall?: boolean }> = ({ label, head, rows, mark, minWidth = 0, tall }) => (
  <div tabIndex={0} role="region" aria-label={label} className={`overflow-auto rounded-xl border border-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${tall ? "max-h-96" : ""}`}>
    <table className="w-full text-sm tabular-nums" style={{ minWidth }}>
      <thead className="sticky top-0 bg-slate-50 text-slate-600"><tr>{head.map((h, i) => <th key={h} scope="col" className={`px-2 py-2.5 font-semibold sm:px-3 ${i ? "text-right" : "text-left"}`}>{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => (
        <tr key={i} className={`border-t border-slate-100 ${i === mark ? "bg-emerald-50 font-semibold text-emerald-900" : "text-slate-800"}`}>{r.map((c, j) => <td key={j} className={`px-2 py-2.5 sm:px-3 ${j ? "whitespace-nowrap text-right" : "text-left"}`}>{c}</td>)}</tr>
      ))}</tbody>
    </table>
  </div>
);

export const TONES = ["#047857", "#d97706", "#475569", "#34d399", "#94a3b8"];
export type Series = { name: string; values: number[]; dash?: boolean };

/** Line chart with a readout: hover, drag or use the arrow keys. Labels are HTML so they stay readable at any width. */
export function LineChart({ label, series, x, mark, format = cash }: { label: string; series: Series[]; x: (i: number) => string; mark?: number; format?: (n: number) => string }) {
  const n = series[0].values.length, [at, setAt] = useState<number | null>(null), i = Math.min(at ?? n - 1, n - 1), id = useId();
  const all = series.flatMap((s) => s.values), t = ticks(Math.min(0, ...all), Math.max(...all, 0)), lo = t[0], hi = t[t.length - 1];
  const px = (k: number) => (n > 1 ? (k / (n - 1)) * 100 : 0), py = (v: number) => 100 - ((v - lo) / (hi - lo)) * 100;
  const count = Math.min(n, 5), xs = Array.from({ length: count }, (_, k) => Math.round((k * (n - 1)) / Math.max(1, count - 1)));
  return (
    <figure className="space-y-3">
      <figcaption id={id} className="text-sm font-semibold text-slate-800">{label}</figcaption>
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-700">
        <span className="font-semibold text-slate-900">{x(i)}</span>
        {series.map((s, k) => (
          <span key={s.name} className="inline-flex items-center gap-2"><svg width="18" height="4" aria-hidden><line x1="0" x2="18" y1="2" y2="2" stroke={TONES[k]} strokeWidth="3" strokeDasharray={s.dash ? "5 3" : undefined} /></svg>{s.name} <b className="tabular-nums text-slate-900">{format(s.values[i])}</b></span>
        ))}
      </div>
      <div className="pl-12 pt-1.5">
        <div className="relative h-52 rounded focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-4 sm:h-64" onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width) * (n - 1))))); }} onPointerLeave={() => setAt(null)}>
          {t.map((v) => (
            <React.Fragment key={v}>
              <span className={`absolute inset-x-0 border-t ${v === 0 ? "border-slate-400" : "border-slate-200"}`} style={{ top: `${py(v)}%` }} aria-hidden />
              <span className="absolute right-full -translate-y-1/2 whitespace-nowrap pr-2 text-xs tabular-nums text-slate-600" style={{ top: `${py(v)}%` }} aria-hidden>{short(v)}</span>
            </React.Fragment>
          ))}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
            {mark !== undefined && <line x1={px(mark)} x2={px(mark)} y1="0" y2="100" stroke="#0f172a" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
            <line x1={px(i)} x2={px(i)} y1="0" y2="100" stroke="#94a3b8" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            {series.map((s, k) => <polyline key={s.name} points={s.values.map((v, j) => `${px(j)},${py(v)}`).join(" ")} fill="none" stroke={TONES[k]} strokeWidth="2.5" strokeLinejoin="round" strokeDasharray={s.dash ? "6 4" : undefined} vectorEffect="non-scaling-stroke" />)}
          </svg>
          {series.map((s, k) => <span key={s.name} className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white" style={{ left: `${px(i)}%`, top: `${py(s.values[i])}%`, background: TONES[k] }} aria-hidden />)}
          <input type="range" min={0} max={n - 1} value={i} onChange={(e) => setAt(+e.target.value)} aria-labelledby={id} aria-valuetext={`${x(i)}: ${series.map((s) => `${s.name} ${format(s.values[i])}`).join(", ")}`} className="absolute inset-0 h-full w-full cursor-crosshair touch-pan-y opacity-0" />
        </div>
        <div className="relative mt-2 h-5 text-xs text-slate-600" aria-hidden>
          {xs.map((k, j) => <span key={k} className={`absolute whitespace-nowrap ${count === 5 && j % 2 ? "hidden sm:block" : ""}`} style={{ left: `${px(k)}%`, transform: `translateX(${j === 0 ? 0 : j === count - 1 ? -100 : -50}%)` }}>{x(k)}</span>)}
        </div>
      </div>
    </figure>
  );
}

/** One bar cut into shares, with the amounts listed under it. */
export function Parts({ label, parts, format = cash }: { label: string; parts: [string, number][]; format?: (n: number) => string }) {
  const show = parts.filter(([, v]) => v > 0), total = show.reduce((s, [, v]) => s + v, 0);
  if (!total) return null;
  return (
    <div className="space-y-3">
      <H>{label}</H>
      <div className="flex h-7 gap-0.5 overflow-hidden rounded-lg" aria-hidden>{show.map(([k, v], i) => <span key={k} style={{ width: `${(v / total) * 100}%`, background: TONES[i % TONES.length] }} />)}</div>
      <ul className="grid gap-x-8 gap-y-1.5 text-sm text-slate-700 sm:grid-cols-2">
        {show.map(([k, v], i) => <li key={k} className="flex items-center gap-2"><span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: TONES[i % TONES.length] }} aria-hidden /><span className="min-w-0 flex-1">{k}</span><b className="tabular-nums text-slate-900">{format(v)}</b><span className="w-11 text-right tabular-nums">{fmt((v / total) * 100, 0)}%</span></li>)}
      </ul>
    </div>
  );
}
