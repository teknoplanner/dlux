"use client";
import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button, Segmented, Select, Stat } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { isoDay, seriesStats } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Hero, LineChart, Note, State, useKeyed } from "./shared";

const RANGES = [["1", "1M"], ["3", "3M"], ["12", "1Y"], ["60", "5Y"], ["120", "10Y"]] as const;
const num = (n: number) => n.toLocaleString("en", { maximumSignificantDigits: Math.abs(n) >= 1000 ? 7 : 5 });
const day = (t: number) => new Date(t).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export default function ExchangeRateHistory() {
  const [from, setFrom] = useState("USD"), [to, setTo] = useState("EUR"), [m, setM] = useState<(typeof RANGES)[number][0]>("12");
  const cur = useKeyed((s) => getJSON<Record<string, string>>("https://api.frankfurter.dev/v1/currencies", s), "cur");
  const r = useKeyed(from !== to ? async (s) => {
    const d = new Date(), start = isoDay(new Date(d.getFullYear(), d.getMonth() - +m, d.getDate()));
    const j = await getJSON<{ rates: Record<string, Record<string, number>> }>(`https://api.frankfurter.dev/v1/${start}..?base=${from}&symbols=${to}`, s);
    const all = Object.entries(j.rates ?? {}).map(([k, v]) => [Date.parse(k), v[to]] as [number, number]).filter((p) => p[1] > 0);
    if (!all.length) throw new Error("No rates came back for this pair. Try another range.");
    return all;
  } : null, `${from}${to}${m}`);
  const opts = Object.entries(cur.data ?? { USD: "US Dollar", EUR: "Euro" }).map(([c, n]) => [c, `${c}  ${n}`] as const);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
        <Select label="From" value={from} onChange={setFrom} options={opts} />
        <Button variant="secondary" aria-label="Swap currencies" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="h-4 w-4" /></Button>
        <Select label="To" value={to} onChange={setTo} options={opts} />
      </div>
      <Segmented label="Period" value={m} onChange={setM} options={RANGES} />
      {from === to ? <Note>Choose two different currencies.</Note> : (
        <State r={r} sk="h-96">{(all) => {
          const s = seriesStats(all.map((p) => p[1]))!, hi = all.find((p) => p[1] === s.high)!, lo = all.find((p) => p[1] === s.low)!, step = Math.ceil(all.length / 500);
          // Ten years of daily points is more than a small chart can show, so thin long ranges but keep the last day.
          const pts = all.filter((p, i) => (all.length - 1 - i) % step === 0 || p === hi || p === lo), up = s.changePct >= 0;
          return (
            <div className="live-in space-y-5">
              <Hero label={`1 ${from} on ${day(all[all.length - 1][0])}`} value={`${num(s.last)} ${to}`}><span className="font-semibold text-white">{up ? "Up" : "Down"} {Math.abs(s.changePct).toFixed(2)}%</span> since {day(all[0][0])}, when it was {num(s.first)} {to}.</Hero>
              <LineChart label={`${from} to ${to} exchange rate`} series={[{ name: `1 ${from} in ${to}`, pts }]} fx={day} fy={num} xTicks={(t) => new Date(t).toLocaleDateString("en", +m > 24 ? { year: "numeric", timeZone: "UTC" } : +m > 3 ? { month: "short", year: "numeric", timeZone: "UTC" } : { month: "short", day: "numeric", timeZone: "UTC" })} />
              <div className="grid gap-3 sm:grid-cols-3"><Stat label={`High, ${day(hi[0])}`} value={num(s.high)} /><Stat label={`Low, ${day(lo[0])}`} value={num(s.low)} /><Stat label="Average" value={num(s.avg)} /></div>
              <p className="text-sm text-slate-600">On the best day, 1,000 {from} bought {((s.high - s.low) * 1000).toLocaleString("en", { maximumFractionDigits: s.high > 100 ? 0 : 2 })} {to} more than on the worst day of this period.</p>
            </div>
          );
        }}</State>
      )}
      <Source>European Central Bank reference rates through <A href="https://frankfurter.dev/">Frankfurter</A>, one rate per working day. For information, not for trading.</Source>
    </div>
  );
}
