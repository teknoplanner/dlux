"use client";
import React, { useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Select } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { fromIso } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Hero, Note, State, useKeyed, useNow } from "./shared";

type Rec = { NHTSACampaignNumber: string; parkIt?: boolean; parkOutSide?: boolean; overTheAirUpdate?: boolean; ReportReceivedDate: string; Component: string; Summary: string; Consequence: string; Remedy: string };
const API = "https://api.nhtsa.gov", uniq = (a: string[]) => [...new Set(a)].sort(), opts = (a: string[], ph: string) => [["", ph] as const, ...a.map((x) => [x, x] as const)];
// The API writes dates as DD/MM/YYYY.
const day = (s: string) => fromIso(s.split("/").reverse().join("-"))?.toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric" }) ?? s;
// Radix needs a non-empty value for an item, so "-" stands for nothing chosen.
const pickOpts = (a: string[] | null, cur: string, ph: string) => opts(a ?? (cur ? [cur] : []), ph).map(([v, l]) => [v || "-", l] as const);

export default function CarRecalls() {
  const now = useNow(3600000), top = (now ? new Date(now).getFullYear() : 2026) + 1;
  const [year, setYear] = useState(2020), [make, setMake] = useState("HONDA"), [model, setModel] = useState("ACCORD");
  const makes = useKeyed((s) => getJSON<{ results: { make: string }[] }>(`${API}/products/vehicle/makes?modelYear=${year}&issueType=r`, s).then((d) => uniq(d.results.map((x) => x.make))), String(year));
  const models = useKeyed(make ? (s) => getJSON<{ results: { model: string }[] }>(`${API}/products/vehicle/models?modelYear=${year}&make=${encodeURIComponent(make)}&issueType=r`, s).then((d) => uniq(d.results.map((x) => x.model))) : null, `${year}${make}`);
  const r = useKeyed(make && model ? async (s) => {
    const res = await fetch(`${API}/recalls/recallsByVehicle?make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}&modelYear=${year}`, { signal: s });
    // NHTSA answers 400 with an empty list when it has nothing for the vehicle.
    const d = (await res.json().catch(() => null)) as { results?: Rec[] } | null;
    if (!Array.isArray(d?.results)) throw new Error(`The recall service answered with an error (${res.status}). Try again shortly.`);
    return d.results.sort((a, b) => b.NHTSACampaignNumber.slice(0, 5).localeCompare(a.NHTSACampaignNumber.slice(0, 5)));
  } : null, `${year}|${make}|${model}`);

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[7rem_1fr_1fr]">
        <Select label="Model year" value={year} onChange={setYear} options={Array.from({ length: top - 1979 }, (_, i) => [top - i, String(top - i)] as const)} />
        <Select label="Make" value={make || "-"} onChange={(m) => { setMake(m === "-" ? "" : m); setModel(""); }} options={pickOpts(makes.data && make && !makes.data.includes(make) ? [make, ...makes.data] : makes.data, make, "Choose a make")} />
        <Select label="Model" value={model || "-"} onChange={(m) => setModel(m === "-" ? "" : m)} options={pickOpts(models.data && model && !models.data.includes(model) ? [model, ...models.data] : models.data, model, models.loading ? "Loading models" : "Choose a model")} />
      </div>
      {(makes.err || models.err) && <Note>The list of makes and models did not load. Wait a moment and choose the year or make again.</Note>}
      {!make || !model ? <Note>Choose a make and a model to see its recalls.</Note> : (
        <State r={r} sk="h-72">{(list) => (
          <div className="live-in space-y-4">
            <Hero label={`${year} ${make} ${model}`} value={list.length === 0 ? "No recalls found" : `${list.length} recall${list.length > 1 ? "s" : ""}`}>{list.length ? "A recall covers certain cars of this model, not always all of them. Check your own VIN with NHTSA to see if yours still needs the repair." : "NHTSA lists no safety recall for this model and year. Check the spelling of the version, such as hybrid or coupe, which is listed separately."}</Hero>
            <ol className="space-y-3">
              {list.map((x) => (
                <li key={x.NHTSACampaignNumber} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-700">
                  <h3 className="break-words font-semibold text-slate-900">{x.Component.replace(/:/g, ": ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</h3>
                  <p className="text-xs text-slate-600">Campaign {x.NHTSACampaignNumber}, reported {day(x.ReportReceivedDate)}{x.overTheAirUpdate ? ", fixed by a software update over the air" : ""}</p>
                  {(x.parkIt || x.parkOutSide) && <p className="flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 font-semibold text-red-800"><AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />{x.parkIt ? "Do not drive until repaired" : "Park outside, away from buildings, until repaired"}</p>}
                  <p>{x.Summary}</p>
                  <p><strong className="text-slate-900">Risk:</strong> {x.Consequence}</p>
                  <p><strong className="text-slate-900">Repair:</strong> {x.Remedy}</p>
                </li>
              ))}
            </ol>
          </div>
        )}</State>
      )}
      <a href="https://www.nhtsa.gov/recalls" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-emerald-800 underline">Check one car by VIN at nhtsa.gov</a>
      <Source>Data from the <A href="https://www.nhtsa.gov/nhtsa-datasets-and-apis">NHTSA recalls API</A>. It covers vehicles sold in the United States.</Source>
    </div>
  );
}
