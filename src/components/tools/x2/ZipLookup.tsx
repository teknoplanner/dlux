"use client";
import React, { useState } from "react";
import { MapPin } from "lucide-react";
import { Button, Input, Select } from "@/components/ui/form";
import { POSTAL } from "@/lib/tools/x2";
import { Fade, LiveError, Skeleton, Source, useLive } from "../live/shared";
import { A, Empty, osm } from "./shared";

type Zip = { country: string; "post code": string; places: { "place name": string; longitude: string; latitude: string; state: string; "state abbreviation": string }[] };
const COUNTRIES = Object.entries(POSTAL).map(([k, v]) => [k, v.name] as const);
const NONE = "none";

async function find(cc: string, code: string, signal: AbortSignal): Promise<Zip> {
  const r = await fetch(`https://api.zippopotam.us/${cc}/${encodeURIComponent(code)}`, { signal });
  if (r.status === 404) throw new Error(NONE);
  if (!r.ok) throw new Error(r.status === 429 ? "The free data service is busy right now. Wait a minute and try again." : `The data service answered with an error (${r.status}). Try again shortly.`);
  const d = (await r.json()) as Zip;
  if (!Array.isArray(d?.places) || !d.places.length || typeof d.places[0]["place name"] !== "string") throw new Error(NONE);
  return d;
}

export default function ZipLookup() {
  const [cc, setCc] = useState("us"), [code, setCode] = useState("90210"), [q, setQ] = useState({ cc: "us", code: "90210" });
  const { data, err, loading, reload } = useLive((s) => find(q.cc, q.code, s), `${q.cc}/${q.code}`);
  const fixed = POSTAL[cc].fix(code);
  return (
    <div className="space-y-5">
      <form className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(e) => { e.preventDefault(); if (fixed) setQ({ cc, code: fixed }); }}>
        <Select label="Country" value={cc} onChange={(v) => { setCc(v); setCode(POSTAL[v].eg); }} options={COUNTRIES} />
        <Input label={cc === "us" ? "ZIP code" : "Postal code"} hint={`e.g. ${POSTAL[cc].eg}`} value={code} onChange={(e) => setCode(e.target.value)} maxLength={12} autoComplete="off" />
        <Button type="submit" disabled={!fixed} className="min-h-[46px]">Look up</Button>
      </form>
      {cc === "gb" && <p className="text-sm text-slate-600">UK lookups use the first half of the postcode (SW1A for SW1A 1AA).</p>}
      {cc === "ca" && <p className="text-sm text-slate-600">Canadian lookups use the first three characters (M5V for M5V 3L9).</p>}
      <div aria-live="polite">
        {loading && <Skeleton className="h-40" />}
        {!loading && err === NONE && <Empty>No place found for “{q.code}” in {POSTAL[q.cc].name}. Check the code. Codes used only by one company or by PO boxes are often missing.</Empty>}
        {!loading && err && err !== NONE && <LiveError msg={err} retry={reload} />}
        {!loading && !err && data && (
          <Fade key={q.cc + q.code} className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm text-slate-700">{data["post code"]}, {POSTAL[q.cc].name}</p>
              <p className="mt-1 break-words font-display text-3xl font-bold text-emerald-950">{data.places[0]["place name"].split(" (")[0] || data.places[0].state || "Unnamed place"}</p>
              {data.places[0].state && <p className="mt-1 text-lg text-slate-800">{data.places[0].state}{/^[A-Z]{2,3}$/.test(data.places[0]["state abbreviation"]) && ` (${data.places[0]["state abbreviation"]})`}</p>}
              {data.places.length > 1 && <p className="mt-2 text-sm text-slate-700">This code covers {data.places.length} places.</p>}
            </div>
            <ul className="max-h-[420px] divide-y divide-slate-200 overflow-y-auto rounded-2xl border border-slate-200">
              {data.places.map((p, i) => {
                const la = parseFloat(p.latitude), lo = parseFloat(p.longitude), ok = Number.isFinite(la) && Number.isFinite(lo);
                return (
                  <li key={i} className="flex flex-wrap items-center justify-between gap-2 p-4">
                    <span className="min-w-0"><span className="block break-words font-semibold text-slate-900">{p["place name"] || p.state}</span>{ok && <span className="font-mono text-sm text-slate-600">{la}, {lo}</span>}</span>
                    {ok && <a href={osm(la, lo, 13)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-emerald-800 underline underline-offset-4"><MapPin className="h-4 w-4" aria-hidden />Map</a>}
                  </li>
                );
              })}
            </ul>
          </Fade>
        )}
      </div>
      <Source>The country and code are sent to <A href="https://api.zippopotam.us/">Zippopotam.us</A>, which uses GeoNames data. Coordinates mark the rough middle of the area, not an address.</Source>
    </div>
  );
}
