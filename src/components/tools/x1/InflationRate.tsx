"use client";
import React, { useState } from "react";
import { Input, Segmented, Select, Stat } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { inflate } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, H, Hero, LineChart, Note, State, useKeyed } from "./shared";

type C = { id: string; name: string; region: { id: string } };
type P = { countryiso3code: string; date: string; value: number | null };
const API = "https://api.worldbank.org/v2", pct = (n: number) => `${n.toLocaleString("en", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%`;

export default function InflationRate() {
  const [a, setA] = useState("USA"), [b, setB] = useState("IDN"), [span, setSpan] = useState<"10" | "25" | "70">("25"), [amt, setAmt] = useState("100"), [fromY, setFromY] = useState(2000);
  const cs = useKeyed((s) => getJSON<[unknown, C[]]>(`${API}/country?format=json&per_page=400`, s).then((d) => d[1].filter((c) => c.region.id !== "NA").sort((x, y) => x.name.localeCompare(y.name))), "c");
  const codes = b === "-" || b === a ? [a] : [a, b];
  const r = useKeyed(async (s) => {
    const d = await getJSON<[unknown, P[] | null]>(`${API}/country/${codes.join(";")}/indicator/FP.CPI.TOTL.ZG?format=json&per_page=300`, s);
    if (!Array.isArray(d)) throw new Error("The World Bank sent an answer that could not be read. Try again shortly.");
    return codes.map((c) => ({ c, by: new Map((d[1] ?? []).filter((p) => p.countryiso3code === c && p.value !== null).map((p) => [+p.date, p.value!] as [number, number]).sort((x, y) => x[0] - y[0])) }));
  }, codes.join());
  const list = cs.data ?? [{ id: "USA", name: "United States", region: { id: "" } }, { id: "IDN", name: "Indonesia", region: { id: "" } }], opts = list.map((c) => [c.id, c.name] as const), nm = (c: string) => list.find((x) => x.id === c)?.name ?? c;
  const amount = Number(amt.replace(",", "."));

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2"><Select label="Country" value={a} onChange={setA} options={opts} /><Select label="Compare with" value={b} onChange={setB} options={[["-", "None"], ...opts]} /></div>
      {cs.err && <Note>The country list did not load, so only two countries are shown. Reload the page to try again.</Note>}
      <State r={r} sk="h-[480px]">{(all) => {
        const has = all.filter((x) => x.by.size > 0), main = all[0], years = [...main.by.keys()], ly = years[years.length - 1];
        if (!main.by.size) return <Note>No World Bank inflation data: {nm(main.c)}. Choose another country.</Note>;
        const last = main.by.get(ly)!, max = Math.max(...has.map((x) => Math.max(...x.by.keys()))), lo = max - +span;
        const avg = (m: Map<number, number>) => { const v = [...m].filter(([y]) => y > max - 10); return v.length ? { rate: v.reduce((p, q) => p + q[1], 0) / v.length, years: `${v[0][0]} to ${v[v.length - 1][0]}` } : null; };
        const startYears = years.filter((y) => y < ly), sy = startYears.includes(fromY) ? fromY : startYears[0];
        return (
          <div className="live-in space-y-6">
            <Hero label={`Inflation, ${nm(main.c)}, ${ly}`} value={pct(last)}>Prices were on average {pct(Math.abs(last))} {last >= 0 ? "higher" : "lower"} than in {ly - 1}.{has[1] ? ` ${nm(has[1].c)}: ${pct([...has[1].by.values()].pop()!)} in ${[...has[1].by.keys()].pop()}.` : ""}</Hero>
            {all[1] && !all[1].by.size && <Note>No World Bank inflation data: {nm(all[1].c)}</Note>}
            <section className="space-y-3">
              <Segmented label="Period" value={span} onChange={setSpan} options={[["10", "10 years"], ["25", "25 years"], ["70", "All data"]]} />
              <LineChart label={`Inflation by year in ${has.map((x) => nm(x.c)).join(" and ")}`} series={has.map((x) => ({ name: nm(x.c), pts: [...x.by].filter(([y]) => y >= lo) }))} fx={String} fy={pct} />
              <div className="grid gap-3 sm:grid-cols-2">{has.map((x) => { const v = avg(x.by); return v !== null && <Stat key={x.c} label={`${nm(x.c)}, average ${v.years}`} value={pct(v.rate)} />; })}</div>
            </section>
            {startYears.length > 0 && (
              <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <H>What inflation did to prices</H>
                <div className="grid grid-cols-2 gap-3"><Input label="Price then" inputMode="decimal" value={amt} onChange={(e) => setAmt(e.target.value)} /><Select label="Year" value={sy} onChange={setFromY} options={[...startYears].reverse().map((y) => [y, String(y)] as const)} /></div>
                {!(amount > 0 && amount <= 1e12) ? <p className="text-sm text-amber-800">Type an amount above 0.</p> : (
                  <ul className="space-y-1.5 text-slate-800">{has.map((x) => { const end = [...x.by.keys()].pop()!, v = inflate(amount, x.by, sy, end); return <li key={x.c}>{v === null || sy >= end ? `${nm(x.c)}: yearly data since ${sy} is incomplete.` : <>{nm(x.c)}: what cost {amount.toLocaleString("en")} in {sy} cost about <strong className="tabular-nums text-emerald-900">{v.toLocaleString("en", { maximumFractionDigits: v < 1000 ? 2 : 0 })}</strong> in {end}, in local currency.</>}</li>; })}</ul>
                )}
              </section>
            )}
            <details className={Card}>
              <summary className="min-h-[44px] cursor-pointer px-4 py-3 font-semibold text-slate-900">Table by year</summary>
              <table className="w-full text-sm tabular-nums"><thead className="bg-slate-100 text-slate-700"><tr><th className="px-4 py-2 text-left">Year</th>{has.map((x) => <th key={x.c} className="px-4 text-right">{nm(x.c)}</th>)}</tr></thead>
                <tbody>{Array.from({ length: +span + 1 }, (_, i) => max - i).filter((y) => has.some((x) => x.by.has(y))).map((y) => <tr key={y} className="border-t border-slate-100"><td className="px-4 py-2 font-semibold text-slate-900">{y}</td>{has.map((x) => <td key={x.c} className="px-4 text-right text-slate-800">{x.by.has(y) ? pct(x.by.get(y)!) : "no data"}</td>)}</tr>)}</tbody></table>
            </details>
          </div>
        );
      }}</State>
      <Source>Consumer price inflation, annual average, from <A href="https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG">World Bank Open Data</A> (CC BY 4.0), based on IMF figures. New years appear with a delay of some months.</Source>
    </div>
  );
}
