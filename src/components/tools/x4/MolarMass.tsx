"use client";
import React, { useState } from "react";
import { Input, Segmented } from "@/components/ui/form";
import { hill, nice, num, parseFormula } from "@/lib/tools/x4";
import { BY_SYMBOL } from "@/lib/tools/x4-elements";
import { Source } from "../live/shared";
import { Answer, Err, H, Table, focus, td } from "./shared";

const EX = ["H2O", "NaCl", "C6H12O6", "H2SO4", "Ca(OH)2", "CuSO4·5H2O", "K4[Fe(CN)6]", "C8H10N4O2"];
const Sub: React.FC<{ s: string }> = ({ s }) => <>{s.split(/([A-Za-z)\]]\d+)/).map((p, i) => (i % 2 ? <React.Fragment key={i}>{p[0]}<sub>{p.slice(1)}</sub></React.Fragment> : p))}</>;

export default function MolarMass() {
  const [s, setS] = useState("CuSO4·5H2O"), [dir, setDir] = useState<"mol" | "g">("mol"), [amt, setAmt] = useState("2");
  let m: Map<string, number> | null = null, err = "";
  try { m = parseFormula(s, (x) => Object.prototype.hasOwnProperty.call(BY_SYMBOL, x)); } catch (e) { err = (e as Error).message; }
  const rows = m ? hill(m).map(([k, n]) => ({ e: BY_SYMBOL[k], n, sub: BY_SYMBOL[k].mass * n })) : [], M = rows.reduce((a, r) => a + r.sub, 0), v = num(amt), ok = v >= 0 && v <= 1e12;
  const mol = dir === "mol" ? v : v / M, g = dir === "mol" ? v * M : v, radio = rows.filter((r) => r.e.weight.startsWith("["));
  return (
    <div className="space-y-5">
      <Input label="Chemical formula" hint="Capitals matter: CO is not Co" value={s} maxLength={200} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={(e) => setS(e.target.value)} />
      <div className="flex flex-wrap gap-2" role="group" aria-label="Examples">{EX.map((x) => <button key={x} type="button" onClick={() => setS(x)} className={`min-h-[44px] rounded-lg bg-slate-100 px-3 text-sm font-semibold text-slate-800 hover:bg-slate-200 ${focus}`}><Sub s={x} /></button>)}</div>
      {err || !m ? <Err>{err}</Err> : <>
        <Answer label="Molar mass" sub={<>Atoms in one formula unit: {rows.map((r) => `${r.e.sym} ${nice(r.n)}`).join(", ")}</>}>{nice(M, 3)} g/mol</Answer>
        <Table label="Mass by element" head={["Element", "Atoms", "Atomic weight", "Subtotal", "Mass percent"]}>
          {rows.map((r) => { const p = (r.sub / M) * 100; return <tr key={r.e.sym}><td className={td}><strong>{r.e.sym}</strong> <span className="text-slate-600">{r.e.name}</span></td><td className={td}>{nice(r.n)}</td><td className={td}>{r.e.weight}</td><td className={td}>{nice(r.sub, 3)}</td><td className={`${td} min-w-[9rem]`}><span className="flex items-center gap-2"><span className="w-14 shrink-0 font-semibold">{p.toFixed(2)}%</span><span aria-hidden className="h-2 flex-1 rounded-full bg-slate-100"><span className="block h-2 rounded-full bg-emerald-600" style={{ width: `${p}%` }} /></span></span></td></tr>; })}
        </Table>
        {radio.length > 0 && <p className="text-sm text-slate-600">{radio.map((r) => r.e.name).join(", ")}: no standard atomic weight, so the mass number of a long-lived isotope is used.</p>}
        <div className="space-y-4 border-t border-slate-200 pt-5">
          <H>Moles and grams</H>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Segmented label="I have" value={dir} onChange={(d) => { setAmt(ok && amt ? String(+(d === "g" ? g : mol).toPrecision(6)) : amt); setDir(d); }} options={[["mol", "Moles"], ["g", "Grams"]]} /><Input label="Amount" type="number" min={0} step="any" suffix={dir === "mol" ? "mol" : "g"} value={amt} onChange={(e) => setAmt(e.target.value)} /></div>
          {ok ? <Answer label={dir === "mol" ? "Mass" : "Amount of substance"} sub={`${nice(mol, 4)} mol × ${nice(M, 3)} g/mol = ${nice(g, 4)} g, which is ${nice(mol * 6.02214076e23, 4)} formula units`}>{dir === "mol" ? `${nice(g, 4)} g` : `${nice(mol, 5)} mol`}</Answer> : <Err>Enter zero or a positive amount.</Err>}
        </div>
      </>}
      <Source>Atomic weights: CIAAW abridged standard atomic weights (2024 revision), five significant figures.</Source>
    </div>
  );
}
