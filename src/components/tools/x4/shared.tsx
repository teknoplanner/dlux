"use client";
import React from "react";
import { nice } from "@/lib/tools/x4";

export const Err: React.FC<{ children: React.ReactNode }> = ({ children }) => <p role="alert" className="text-sm font-medium text-rose-700">{children}</p>;
export const Note: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-sm leading-relaxed text-slate-600">{children}</p>;
export const H: React.FC<{ children: React.ReactNode }> = ({ children }) => <h3 className="font-display text-base font-bold text-slate-900">{children}</h3>;
export const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";

// Headline answer
export const Answer: React.FC<{ label: string; children: React.ReactNode; sub?: React.ReactNode }> = ({ label, children, sub }) => (
  <div aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
    <p className="text-sm font-semibold text-emerald-900">{label}</p>
    <p className="mt-1 break-words font-display text-3xl font-bold tabular-nums text-emerald-950 sm:text-4xl">{children}</p>
    {sub && <p className="mt-2 break-words text-sm text-emerald-900">{sub}</p>}
  </div>
);

export const Steps: React.FC<{ title?: string; items: React.ReactNode[] }> = ({ title = "Step by step", items }) => (
  <div className="rounded-xl border border-slate-200 p-4 sm:p-5">
    <H>{title}</H>
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-slate-700 marker:font-semibold marker:text-emerald-800">{items.map((x, i) => <li key={i} className="break-words pl-1">{x}</li>)}</ol>
  </div>
);

// Two-column facts list
export const Facts: React.FC<{ rows: [React.ReactNode, React.ReactNode][] }> = ({ rows }) => (
  <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4">
    {rows.map(([k, v], i) => <div key={i} className="flex items-baseline justify-between gap-4 py-2.5 text-[15px]"><dt className="text-slate-600">{k}</dt><dd className="max-w-[64%] shrink-0 break-words text-right font-semibold tabular-nums text-slate-900">{v}</dd></div>)}
  </dl>
);

export const th = "px-2 py-2 sm:px-3 text-left text-xs font-semibold text-slate-600";
export const td = "px-2 py-2 sm:px-3 text-slate-800";
export const Table: React.FC<{ head: React.ReactNode[]; children: React.ReactNode; label: string }> = ({ head, children, label }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200" tabIndex={0} role="region" aria-label={label}>
    <table className="w-full text-sm tabular-nums"><thead className="border-b border-slate-200 bg-slate-50"><tr>{head.map((h, i) => <th key={i} scope="col" className={th}>{h}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{children}</tbody></table>
  </div>
);

// Grid, axes and tick labels for a plot of w × h pixels showing [x0,x1] × [y0,y1]
type Box = { w: number; h: number; x0: number; x1: number; y0: number; y1: number };
const tick = (span: number, px: number) => { const raw = (span / px) * 64, p = 10 ** Math.floor(Math.log10(raw)), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; };
const ticks = (a: number, b: number, s: number) => { const o: number[] = []; for (let k = Math.ceil(a / s); k * s <= b && o.length < 60; k++) o.push(k * s); return o; };
export const Axes: React.FC<Box> = ({ w, h, x0, x1, y0, y1 }) => {
  const X = (x: number) => ((x - x0) / (x1 - x0)) * w, Y = (y: number) => h - ((y - y0) / (y1 - y0)) * h;
  const sx = tick(x1 - x0, w), sy = tick(y1 - y0, h), ax = Math.min(Math.max(Y(0), 0), h), ay = Math.min(Math.max(X(0), 0), w);
  const lab = (v: number) => (Math.abs(v) >= 1e6 ? (+v.toPrecision(4)).toExponential().replace("e+", "e").replace("-", "−") : nice(+v.toPrecision(10), 4));
  return (
    <g className="select-none">
      {ticks(x0, x1, sx).map((v) => <line key={v} x1={X(v)} x2={X(v)} y1={0} y2={h} stroke="#e2e8f0" />)}
      {ticks(y0, y1, sy).map((v) => <line key={v} y1={Y(v)} y2={Y(v)} x1={0} x2={w} stroke="#e2e8f0" />)}
      <line x1={0} x2={w} y1={ax} y2={ax} stroke="#64748b" strokeWidth={1.5} /><line y1={0} y2={h} x1={ay} x2={ay} stroke="#64748b" strokeWidth={1.5} />
      <g fontSize={11} fill="#475569" stroke="#fff" strokeWidth={3} paintOrder="stroke" className="tabular-nums">
        {ticks(x0, x1, sx).filter((v) => X(v) > 14 && X(v) < w - 14 && Math.abs(v) > sx / 2).map((v) => <text key={v} x={X(v)} y={ax > h - 18 ? ax - 6 : ax + 14} textAnchor="middle">{lab(v)}</text>)}
        {ticks(y0, y1, sy).filter((v) => Y(v) > 10 && Y(v) < h - 6 && Math.abs(v) > sy / 2).map((v) => <text key={v} y={Y(v) + 4} x={ay < 48 ? ay + 5 : ay - 5} textAnchor={ay < 48 ? "start" : "end"}>{lab(v)}</text>)}
      </g>
    </g>
  );
};
// Curve path; the pen lifts at gaps and at jumps across the whole view (vertical asymptotes).
export function curve(f: (x: number) => number, { w, h, x0, x1, y0, y1 }: Box, step = 1) {
  let d = "", pen = false, prev = 0;
  for (let px = 0; px <= w; px += step) {
    const v = f(x0 + (px / w) * (x1 - x0)), py = h - ((v - y0) / (y1 - y0)) * h;
    if (!Number.isFinite(v)) { pen = false; continue; }
    if (pen && ((prev < 0 && py > h) || (prev > h && py < 0))) pen = false;
    d += `${pen ? "L" : "M"}${px} ${Math.max(-h, Math.min(2 * h, py)).toFixed(1)}`; pen = true; prev = py;
  }
  return d;
}

// Prints only the given markup through a hidden frame, so the rest of the page stays off the paper.
export function printHtml(title: string, body: string, css: string) {
  const f = document.createElement("iframe"); f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;width:0;height:0;border:0";
  document.body.appendChild(f);
  const d = f.contentDocument!, w = f.contentWindow!;
  d.write(`<!doctype html><title>${title}</title><style>${css}</style>${body}`); d.close();
  w.onafterprint = () => f.remove();
  w.focus(); w.print();
}
