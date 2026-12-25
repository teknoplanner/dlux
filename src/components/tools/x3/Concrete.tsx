"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { BAGS, FT, FT3, YD3, bagsFor, boxVolume, columnVolume, num, problem, type Rule } from "@/lib/tools/x3";
import { Answer, H, Note, Problem, Table, cash, useFields } from "./shared";

type Kind = "slab" | "footing" | "column";
function Drawing({ kind, a, b, d }: { kind: Kind; a: string; b: string; d: string }) {
  const t = { fontSize: 13, fill: "#334155", textAnchor: "middle" as const }, flat = kind === "slab";
  return (
    <svg viewBox="-24 0 344 160" className="mx-auto w-full max-w-sm" role="img" aria-label={`Sketch of the ${kind}: ${a}${kind === "column" ? " across" : ` by ${b}`}, ${d} ${flat ? "thick" : "high"}`}>
      {kind === "column" ? (
        <g stroke="#475569" strokeWidth="1.5"><path d="M115 32v96a40 12 0 0 0 80 0V32" fill="#cbd5e1" /><ellipse cx="155" cy="32" rx="40" ry="12" fill="#e2e8f0" /><path d="M115 32h80" strokeDasharray="4 3" /></g>
      ) : (
        <g stroke="#475569" strokeWidth="1.5" strokeLinejoin="round">
          <path d={flat ? "M40 80 110 34h170l-70 46z" : "M40 62 76 38h204l-36 24z"} fill="#e2e8f0" /><path d={flat ? "M40 80h170v20H40z" : "M40 62h204v62H40z"} fill="#cbd5e1" /><path d={flat ? "M210 80l70-46v20l-70 46z" : "M244 62l36-24v62l-36 24z"} fill="#94a3b8" />
        </g>
      )}
      {kind === "column" ? <><text x="155" y="15" {...t}>{a}</text><text x="204" y="84" {...t} textAnchor="start">{d}</text></>
        : <><text x={flat ? 125 : 142} y={flat ? 120 : 144} {...t}>{a}</text><text x={flat ? 254 : 271} y={flat ? 84 : 126} {...t} textAnchor="start">{b}</text><text x="34" y={flat ? 94 : 97} {...t} textAnchor="end">{d}</text></>}
    </svg>
  );
}

export default function Concrete() {
  const [kind, setKind] = useState<Kind>("slab"), [unit, setUnit] = useState<"m" | "ft">("m"), [v, f, set] = useFields({ l: "4", w: "3", t: "10", dia: "30", h: "2.5", qty: "1", waste: "10", bag: "9", price: "" });
  const metric = unit === "m", big = metric ? 1 : FT, small = metric ? 0.01 : FT / 12, U = metric ? "m" : "ft", s = metric ? "cm" : "in", round = kind === "column", bagUnit = metric ? 0.001 : FT3;
  const swap = (u: "m" | "ft") => { // keep the same size when the unit changes
    if (u === unit) return;
    const k = u === "ft" ? 1 / FT : FT, c = u === "ft" ? 1 / 2.54 : 2.54, r = (x: string, m: number) => (x.trim() && Number.isFinite(num(x)) ? String(+(num(x) * m).toFixed(2)) : x);
    setUnit(u); set({ l: r(v.l, k), w: r(v.w, k), h: r(v.h, k), t: r(v.t, c), dia: r(v.dia, c), bag: u === "ft" ? "0.6" : "9" });
  };
  const bad = problem([...(round ? [["Diameter", v.dia, 0.01, 10000], ["Height", v.h, 0.01, 10000]] : [["Length", v.l, 0.01, 100000], ["Width", v.w, 0.01, 100000], [kind === "slab" ? "Thickness" : "Depth", v.t, 0.01, 10000]]) as Rule[], ["How many", v.qty, 1, 10000], ["Waste", v.waste, 0, 100], ["Mix per bag", v.bag, 0.001, 10000], ["Price per bag", v.price, 0, 1e9]]);
  const one = round ? columnVolume(num(v.dia) * small, num(v.h) * big) : boxVolume(num(v.l) * big, num(v.w) * big, num(v.t) * small), exact = one * Math.round(num(v.qty)), vol = exact * (1 + num(v.waste) / 100), mine = bagsFor(vol, num(v.bag) * bagUnit);
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Shape" value={kind} onChange={(k) => { setKind(k); if (k !== "column") set(k === "footing" ? (metric ? { l: "6", w: "0.4", t: "30" } : { l: "20", w: "1.33", t: "12" }) : metric ? { l: "4", w: "3", t: "10" } : { l: "13", w: "10", t: "4" }); }} options={[["slab", "Slab"], ["footing", "Footing"], ["column", "Column"]]} />
        <Segmented label="Units" value={unit} onChange={swap} options={[["m", "Metric"], ["ft", "Feet and inches"]]} />
      </div>
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid grid-cols-2 gap-4">
          {round ? <><Input label="Diameter" suffix={s} {...f("dia")} /><Input label="Height" suffix={U} {...f("h")} /></> : <><Input label="Length" suffix={U} {...f("l")} /><Input label="Width" suffix={U} {...f("w")} /><Input label={kind === "slab" ? "Thickness" : "Depth"} suffix={s} {...f("t")} /></>}
          <Input label="How many" {...f("qty")} />
          <Input label="Extra for waste" suffix="%" {...f("waste")} />
        </div>
        {!bad && <Drawing kind={kind} a={round ? `${v.dia} ${s}` : `${v.l} ${U}`} b={`${v.w} ${U}`} d={round ? `${v.h} ${U}` : `${v.t} ${s}`} />}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Mix one bag makes" hint="printed on the bag" suffix={metric ? "liters" : "cu ft"} {...f("bag")} />
        <Input label="Price per bag" hint="optional" {...f("price")} />
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={`Concrete to order, with ${fmt(num(v.waste))}% extra`} value={metric ? `${fmt(vol, 3)} m³` : `${fmt(vol / YD3)} cubic yards`}><p>{metric ? `${fmt(vol / YD3)} cubic yards` : `${fmt(vol, 3)} m³`} or {fmt(vol / FT3, 1)} cubic feet. Without the extra it is {metric ? `${fmt(exact, 3)} m³` : `${fmt(exact / YD3)} cubic yards`}.</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label={`Your bags (${fmt(num(v.bag), 3)} ${metric ? "liters" : "cu ft"} each)`} value={fmt(mine, 0)} />
            {num(v.price) > 0 && <Stat label="Cost in bags" value={cash(mine * num(v.price))} />}
            <Stat label="Weight when poured (about)" value={metric ? `${fmt(vol * 2400, 0)} kg` : `${fmt((vol / FT3) * 150, 0)} lb`} />
          </div>
          <div className="space-y-2"><H>Bags of ready-mix by size</H><Table label="Bags needed by size" head={["Bag", "Makes about", "Bags"]} rows={BAGS.map(([n, y]) => [n, n.includes("lb") ? `${fmt(y / FT3)} cu ft` : `${fmt(y * 1000, 1)} liters`, fmt(bagsFor(vol, y), 0)])} /></div>
          <Note>Yields are typical figures and differ by product, so use the number on your bag. Weight uses 2,400 kg per m³ (150 lb per cubic foot). For above about 1 m³, ready-mix delivery is usually easier than bags. Load-bearing work needs a design that meets your local building code.</Note>
        </>
      )}
    </div>
  );
}
