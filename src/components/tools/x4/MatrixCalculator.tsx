"use client";
import React, { useId, useState } from "react";
import { Button, Segmented, Select, Switch } from "@/components/ui/form";
import { inverse, madd, mmul, nice, parseQ, qnum, qstr, reduce, transpose, type M } from "@/lib/tools/x4";
import { Answer, Err, H, Note, Steps } from "./shared";

type Op = "mul" | "add" | "sub" | "det" | "inv" | "tra" | "rank";
type Mat = { r: number; c: number; v: string[][] };
const pad = (rows: string[][]) => Array.from({ length: 5 }, (_, i) => Array.from({ length: 5 }, (_, j) => rows[i]?.[j] ?? "0"));
const read = (m: Mat): M | null => { const out = m.v.slice(0, m.r).map((r) => r.slice(0, m.c).map((x) => parseQ(x))); return out.every((r) => r.every(Boolean)) ? (out as M) : null; };

export default function MatrixCalculator() {
  const [op, setOp] = useState<Op>("inv"), [dec, setDec] = useState(false);
  const [A, setA] = useState<Mat>({ r: 3, c: 3, v: pad([["2", "1", "1"], ["1", "3", "2"], ["1", "0", "0"]]) }), [B, setB] = useState<Mat>({ r: 3, c: 3, v: pad([["1", "0", "2"], ["0", "1", "1"], ["3", "1", "0"]]) });
  const two = op === "mul" || op === "add" || op === "sub", a = read(A), b = read(B);
  let err = "", out: M | null = null, head = "", val = "", steps: string[] = [];
  if (!a || (two && !b)) err = "Every cell needs a number, such as 3, −1.5 or 2/3.";
  else if (op === "mul") { if (A.c !== B.r) err = `A × B needs as many columns in A (${A.c}) as rows in B (${B.r}).`; else { out = mmul(a, b!); head = "A × B"; } }
  else if (two) { if (A.r !== B.r || A.c !== B.c) err = "Both matrices must have the same size to add or subtract them."; else { out = madd(a, b!, op === "sub"); head = op === "add" ? "A + B" : "A − B"; } }
  else if (op === "tra") { out = transpose(a); head = "Transpose of A"; }
  else if (op === "rank") { const r = reduce(a); val = String(r.rank); head = "Rank of A"; steps = r.steps; out = r.rref; }
  else if (A.r !== A.c) err = `A must be square for this. It has ${A.r} rows and ${A.c} columns.`;
  else if (op === "det") { const r = reduce(a); val = qstr(r.det); head = "Determinant of A"; steps = r.steps; }
  else { const r = inverse(a); steps = r.steps; if (r.inv) { out = r.inv; head = "Inverse of A"; } else err = "A has no inverse, because its determinant is 0."; }
  const show = (q: M[0][0]) => (dec ? nice(qnum(q), 4) : qstr(q)), frac = out?.some((r) => r.some((x) => x[1] !== 1n));
  return (
    <div className="space-y-5">
      <Segmented label="Operation" value={op} onChange={setOp} options={[["mul", "A × B"], ["add", "A + B"], ["sub", "A − B"], ["det", "Determinant"], ["inv", "Inverse"], ["tra", "Transpose"], ["rank", "Rank"]]} />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Editor name="A" m={A} set={setA} />
        {two && <Editor name="B" m={B} set={setB} />}
      </div>
      {err ? <Err>{err}</Err> : <>
        {val && <Answer label={head}>{val}</Answer>}
        {out && (
          <div aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm font-semibold text-emerald-900">{val ? "Reduced row echelon form" : head}</p>{frac && <Switch checked={dec} onChange={setDec}>Show decimals</Switch>}</div>
            <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Result matrix">
              <table className="border-x-2 border-emerald-900 font-display text-xl font-bold tabular-nums text-emerald-950"><tbody>{out.map((r, i) => <tr key={i}>{r.map((x, j) => <td key={j} className="whitespace-nowrap px-4 py-2 text-center">{show(x)}</td>)}</tr>)}</tbody></table>
            </div>
          </div>
        )}
        {steps.length > 0 && <Steps title={op === "inv" ? "Row operations on [A | I]" : "Row operations used"} items={steps} />}
        {op === "det" && steps.length > 0 && <Note>Each row swap changes the sign, each division takes that number out as a factor, and adding rows changes nothing. Multiply the factors together to get the determinant.</Note>}
      </>}
    </div>
  );
}

function Editor({ name, m, set }: { name: string; m: Mat; set: (m: Mat) => void }) {
  const id = useId(), n = [1, 2, 3, 4, 5].map((x) => [x, String(x)] as const);
  const move = (e: React.KeyboardEvent, i: number, j: number) => { const d = ({ ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [1, 0] } as Record<string, number[]>)[e.key]; if (d) { e.preventDefault(); document.getElementById(`${id}${i + d[0]}-${j}`)?.focus(); } };
  return (
    <section className="space-y-3">
      <div className="flex items-end justify-between gap-2"><H>Matrix {name}</H><div className="flex items-end gap-2"><Select label="Rows" value={m.r} onChange={(r) => set({ ...m, r })} options={n} className="w-20" /><Select label="Columns" value={m.c} onChange={(c) => set({ ...m, c })} options={n} className="w-20" /></div></div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${m.c}, minmax(0, 1fr))` }}>
        {m.v.slice(0, m.r).flatMap((r, i) => r.slice(0, m.c).map((x, j) => (
          <input key={`${i}-${j}`} id={`${id}${i}-${j}`} aria-label={`${name}, row ${i + 1}, column ${j + 1}`} value={x} autoComplete="off" onFocus={(e) => e.target.select()} onKeyDown={(e) => move(e, i, j)} onChange={(e) => set({ ...m, v: m.v.map((q, a) => (a === i ? q.map((o, b) => (b === j ? e.target.value : o)) : q)) })}
            className={`min-h-[46px] w-full rounded-lg border bg-white px-1 text-center text-[15px] font-semibold text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15 ${parseQ(x) ? "border-slate-300" : "border-rose-500"}`} />
        )))}
      </div>
      <div className="flex gap-2"><Button variant="secondary" onClick={() => set({ ...m, v: pad([]) })}>Clear</Button><Button variant="secondary" onClick={() => set({ ...m, v: m.v.map((r, i) => r.map((_, j) => (i === j ? "1" : "0"))) })}>Identity</Button></div>
    </section>
  );
}
