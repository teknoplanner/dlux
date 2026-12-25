"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/form";
import { nice, parseQ, qnum, qstr, quadratic } from "@/lib/tools/x4";
import { Answer, Axes, Err, Facts, H, Steps, curve } from "./shared";

const term = (n: bigint, v: string, first: boolean) => (n === 0n ? "" : `${first ? (n < 0n ? "−" : "") : n < 0n ? " − " : " + "}${v && (n === 1n || n === -1n) ? "" : String(n).replace("-", "")}${v}`);
const par = (n: bigint) => (n < 0n ? `(${String(n).replace("-", "−")})` : String(n));

export default function QuadraticSolver() {
  const [s, setS] = useState(["2", "-3", "-1"]);
  const v = s.map(parseQ), ok = v.every(Boolean);
  const z = ok ? quadratic(v[0]!, v[1]!, v[2]!) : null;
  let body: React.ReactNode = <Err>Enter a number in every box. Decimals and fractions such as 1/2 work.</Err>;
  if (z) {
    const [a, b, c] = z.abc, eq = (term(a, "x²", true) + term(b, "x", !a) + term(c, "", !a && !b) || "0") + " = 0", scaled = s.some((x, i) => qstr(parseQ(x)!) !== String(z.abc[i]).replace("-", "−"));
    if (z.kind === "all" || z.kind === "none") body = <Answer label="Result" sub={`The equation reads ${eq}.`}>{z.kind === "all" ? "Every x works" : "No solution"}</Answer>;
    else {
      const names = z.exact.length === 1 ? ["x"] : ["x₁", "x₂"], kind = { linear: "Linear equation (a = 0), one solution", one: "One repeated real root", two: "Two real roots", complex: "Two complex roots" }[z.kind as "one"];
      const plus = z.exact.length === 2 && z.D !== 0n;
      const steps: React.ReactNode[] = [...(scaled ? [<>Write it with the smallest whole numbers: {eq}</>] : [<>The equation is {eq}</>])];
      if (z.kind === "linear") steps.push(<>There is no x² term, so move the constant and divide: x = {String(-c).replace("-", "−")} ÷ {par(b)} = {z.exact[0]}</>);
      else {
        steps.push(<>Discriminant: b² − 4ac = {par(b)}² − 4 × {par(a)} × {par(c)} = <strong>{String(z.D).replace("-", "−")}</strong></>, <>It is {z.D > 0n ? "positive, so there are two real roots" : z.D === 0n ? "zero, so there is one repeated root" : "negative, so the roots are complex numbers"}.</>);
        const root = z.D === 0n ? "0" : `${z.s === 1n && (z.r !== 1n) ? "" : z.s}${z.D < 0n ? "i" : ""}${z.r === 1n ? "" : `√${z.r}`}`;
        if (z.D) steps.push(<>Square root: √{z.D < 0n ? `(−${-z.D})` : String(z.D)} {z.s === 1n && z.r !== 1n && z.D > 0n ? "cannot be simplified" : `= ${root === "1i" ? "i" : root}`}</>);
        steps.push(<>Quadratic formula: x = (−b ± √D) ÷ 2a = ({String(-b).replace("-", "−")} ± {root === "1i" ? "i" : root}) ÷ {String(2n * a)}</>, <>{z.D === 0n ? "Simplify" : "Take the minus and the plus sign, then simplify"}: {z.exact.map((x, i) => `${names[i]} = ${x}`).join(" and ")}</>);
      }
      const same = z.exact.every((x, i) => x === z.approx[i]);
      body = <>
        <Answer label={kind} sub={same ? undefined : <>Decimal: {z.approx.map((x, i) => `${names[i]} ≈ ${x}`).join(plus ? " and " : "")}</>}>
          {z.exact.map((x, i) => <span key={i} className="mr-6 inline-block max-w-full">{names[i]} = {x}{" "}</span>)}
        </Answer>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Steps items={steps} />
          {z.vertex && <Parabola a={qnum(v[0]!)} b={qnum(v[1]!)} c={qnum(v[2]!)} h={qnum(z.vertex[0])} k={qnum(z.vertex[1])} D={z.D} />}
        </div>
        {z.vertex && <Facts rows={[["Vertex", `(${qstr(z.vertex[0])}, ${qstr(z.vertex[1])})`], ["Axis of symmetry", `x = ${qstr(z.vertex[0])}`], ["y-intercept", `(0, ${qstr(v[2]!)})`], ["Opens", qnum(v[0]!) > 0 ? "Upward, the vertex is the lowest point" : "Downward, the vertex is the highest point"], ["Sum and product of roots", `${qstr(parseQ(`${-b}/${a}`)!)} and ${qstr(parseQ(`${c}/${a}`)!)}`]]} />}
      </>;
    }
  }
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-3 text-center font-display text-xl font-bold text-slate-900">ax² + bx + c = 0</p>
        <div className="grid grid-cols-3 gap-3">{["a", "b", "c"].map((l, i) => <Input key={l} label={l} value={s[i]} inputMode="text" autoComplete="off" onChange={(e) => setS(s.map((x, k) => (k === i ? e.target.value : x)))} />)}</div>
      </div>
      {body}
    </div>
  );
}

function Parabola({ a, b, c, h, k, D }: { a: number; b: number; c: number; h: number; k: number; D: bigint }) {
  const f = (x: number) => a * x * x + b * x + c, r = D > 0n ? Math.sqrt(Number(b * b - 4 * a * c)) / Math.abs(2 * a) : 0;
  const half = Math.max(r * 1.7, r ? 0 : Math.max(1, Math.sqrt(Math.abs(k / a)) * 1.2, Math.abs(h) * 0.6)), far = f(h + half);
  const lo = Math.min(k, far, 0), hi = Math.max(k, far, 0), pad = (hi - lo || 1) * 0.12;
  const B = { w: 340, h: 260, x0: h - half, x1: h + half, y0: lo - pad, y1: hi + pad };
  if (![B.x0, B.x1, B.y0, B.y1].every(Number.isFinite)) return null;
  const X = (x: number) => ((x - B.x0) / (2 * half)) * 340, Y = (y: number) => 260 - ((y - B.y0) / (B.y1 - B.y0)) * 260;
  return (
    <figure className="rounded-xl border border-slate-200 p-3">
      <svg viewBox="0 0 340 260" className="mx-auto w-full max-w-[460px]" role="img" aria-label={`Parabola with vertex at (${nice(h, 4)}, ${nice(k, 4)})${r ? ` crossing the x-axis at ${nice(h - r, 4)} and ${nice(h + r, 4)}` : ""}`}>
        <Axes {...B} />
        <path d={curve(f, B, 2)} fill="none" stroke="#047857" strokeWidth={2.5} />
        {D >= 0n && [h - r, h + r].map((x, i) => <circle key={i} cx={X(x)} cy={Y(0)} r={5} fill="#fff" stroke="#047857" strokeWidth={2.5} />)}
        <circle cx={X(h)} cy={Y(k)} r={4.5} fill="#0f172a" />
      </svg>
      <figcaption className="mt-2 text-center text-sm text-slate-600">Dark dot: vertex. {D >= 0n ? "Open dots: real roots." : "It never touches the x-axis, so there is no real root."}</figcaption>
    </figure>
  );
}
