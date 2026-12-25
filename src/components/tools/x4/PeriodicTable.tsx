"use client";
import React, { useRef, useState } from "react";
import { Input, Select } from "@/components/ui/form";
import { nice } from "@/lib/tools/x4";
import { CATS, ELEMENTS, type Element } from "@/lib/tools/x4-elements";
import { Source } from "../live/shared";
import { focus } from "./shared";

// Indexed like CATS; every pair is a 100-level fill under slate-950 text.
const FILL = ["bg-lime-200", "bg-sky-200", "bg-red-200", "bg-orange-200", "bg-teal-200", "bg-yellow-200", "bg-slate-200", "bg-amber-100", "bg-pink-200", "bg-stone-300"];
const temp = (k: number | null) => (k === null ? "Not known" : `${nice(k - 273.15, 1)} °C (${nice(k, 2)} K)`);
const Config: React.FC<{ s: string }> = ({ s }) => <>{s.split(" ").map((p, i) => { const m = /^(\d[spdf])(\d+)$/.exec(p); return <React.Fragment key={i}>{i > 0 && " "}{m ? <>{m[1]}<sup>{m[2]}</sup></> : p}</React.Fragment>; })}</>;

export default function PeriodicTable() {
  const [z, setZ] = useState(26), [q, setQ] = useState(""), [grp, setGrp] = useState(0), [cat, setCat] = useState(-1), refs = useRef<(HTMLButtonElement | null)[]>([]);
  const e = ELEMENTS[z - 1], t = q.trim().toLowerCase();
  const hit = (x: Element) => (!t || x.name.toLowerCase().includes(t) || x.sym.toLowerCase() === t || String(x.z) === t) && (!grp || x.group === grp) && (cat < 0 || x.cat === cat);
  const hits = ELEMENTS.filter(hit), filtered = !!t || !!grp || cat >= 0;
  const search = (v: string) => { setQ(v); const k = v.trim().toLowerCase(); if (!k) return; const m = ELEMENTS.find((x) => x.sym.toLowerCase() === k || String(x.z) === k) ?? ELEMENTS.find((x) => x.name.toLowerCase().startsWith(k)); if (m) setZ(m.z); };
  const key = (ev: React.KeyboardEvent) => {
    const d = ({ ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] } as Record<string, number[]>)[ev.key]; if (!d) return;
    ev.preventDefault();
    for (let r = e.row + d[0], c = e.col + d[1]; r > 0 && r < 11 && c > 0 && c < 19; r += d[0], c += d[1]) { const n = ELEMENTS.find((x) => x.row === r && x.col === c); if (n) { setZ(n.z); refs.current[n.z]?.focus(); return; } }
  };
  const facts: [string, React.ReactNode][] = [["Atomic weight", e.weight], ["Group", e.group ?? "None (f block)"], ["Period", e.period], ["State at 25 °C", e.phase], ["Electrons", <Config key="c" s={e.config} />], ["Electronegativity", e.en || "Not known"], ["Oxidation states", e.ox || "Not known"], ["Melting point", temp(e.melt)], ["Boiling point", temp(e.boil)], ["Density", e.density ? `${+e.density} g/cm³` : "Not known"], ["Discovered", e.year === "Ancient" ? "Known since antiquity" : e.year]];
  return (
    <div className="space-y-5">
      <section aria-live="polite" className="grid gap-4 rounded-2xl border border-slate-200 p-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:p-5">
        <div className={`flex flex-row items-center gap-4 rounded-xl p-4 text-slate-950 sm:flex-col sm:items-start sm:justify-between sm:gap-1 ${FILL[e.cat]}`}>
          <span className="text-sm font-semibold">{e.z}</span><span className="font-display text-5xl font-bold sm:text-6xl">{e.sym}</span>
          <span><span className="block font-display text-lg font-bold leading-tight">{e.name}</span><span className="text-sm">{CATS[e.cat]}</span></span>
        </div>
        <dl className="grid gap-x-6 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-3 border-b border-slate-100 py-1.5 text-sm"><dt className="shrink-0 text-slate-600">{k}</dt><dd className="min-w-0 text-right font-semibold text-slate-900">{v}</dd></div>)}</dl>
      </section>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Input label="Search" placeholder="Name, symbol or number" value={q} autoComplete="off" onChange={(ev) => search(ev.target.value)} />
        <Select label="Group" value={grp} onChange={setGrp} options={[[0, "All groups"], ...Array.from({ length: 18 }, (_, i): [number, string] => [i + 1, `Group ${i + 1}${({ 1: ", alkali metals and H", 2: ", alkaline earths", 17: ", halogens", 18: ", noble gases" } as Record<number, string>)[i + 1] ?? ""}`])]} />
        <Select label="Type" value={cat} onChange={setCat} options={[[-1, "All types"], ...CATS.map((c, i): [number, string] => [i, c])]} />
      </div>
      {filtered && <p aria-live="polite" className="text-sm text-slate-700">{hits.length ? `${hits.length} ${hits.length === 1 ? "element matches" : "elements match"}${hits.length < 13 ? `: ${hits.map((x) => x.name).join(", ")}` : ""}.` : "No element matches. Clear a filter or check the spelling."}</p>}
      <div className="overflow-x-auto rounded-xl border border-slate-200 p-2" role="region" aria-label="Periodic table. Use the arrow keys to move between elements.">
        <div className="grid min-w-[840px] gap-[3px]" style={{ gridTemplateColumns: "1.1rem repeat(18, minmax(0, 1fr))", gridTemplateRows: "1.1rem repeat(7, auto) 12px repeat(2, auto)" }} onKeyDown={key}>
          {Array.from({ length: 18 }, (_, i) => <span key={i} aria-hidden className="text-center text-[11px] font-semibold text-slate-500" style={{ gridRow: 1, gridColumn: i + 2 }}>{i + 1}</span>)}
          {Array.from({ length: 7 }, (_, i) => <span key={i} aria-hidden className="self-center text-center text-[11px] font-semibold text-slate-500" style={{ gridRow: i + 2, gridColumn: 1 }}>{i + 1}</span>)}
          {["57-71", "89-103"].map((x, i) => <span key={x} aria-hidden className="flex items-center justify-center rounded-md border border-dashed border-slate-300 text-[11px] text-slate-600" style={{ gridRow: 7 + i, gridColumn: 4 }}>{x}</span>)}
          {ELEMENTS.map((x) => (
            <button key={x.z} ref={(el) => { refs.current[x.z] = el; }} type="button" tabIndex={x.z === z ? 0 : -1} aria-pressed={x.z === z} aria-label={`${x.name}, ${x.sym}, atomic number ${x.z}`} onClick={() => setZ(x.z)}
              className={`min-h-[50px] rounded-md px-0.5 py-1 text-center text-slate-950 ${FILL[x.cat]} ${filtered && !hit(x) ? "opacity-20" : ""} ${x.z === z ? "outline outline-[3px] outline-slate-900" : "hover:outline hover:outline-2 hover:outline-slate-500"} ${focus}`} style={{ gridRow: x.row + 1, gridColumn: x.col + 1 }}>
              <span className="block text-[10px] leading-none">{x.z}</span><span className="block font-display text-base font-bold leading-tight">{x.sym}</span><span className="block truncate text-[10px] leading-tight">{x.weight}</span>
            </button>
          ))}
        </div>
      </div>
      <p className="text-sm text-slate-600 sm:hidden">Swipe the table sideways to see every group.</p>
      <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-700" aria-label="Color key">{CATS.map((c, i) => <li key={c} className="flex items-center gap-2"><span aria-hidden className={`h-4 w-4 rounded ${FILL[i]} ring-1 ring-slate-300`} />{c}</li>)}</ul>
      <Source>Atomic weights: CIAAW abridged standard atomic weights (2024 revision). A number in brackets is the mass number of a long-lived isotope, for elements with no stable form. Other data: PubChem, National Library of Medicine. Properties of elements 104 to 118 are mostly predicted.</Source>
    </div>
  );
}
