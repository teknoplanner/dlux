"use client";
import React, { useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { CopyButton, Input } from "@/components/ui/form";
import { ddm, dms, parseCoords } from "@/lib/tools/x2";
import { PlacePicker, Source, type Place } from "../live/shared";
import { A, linkButton, osm } from "./shared";

export default function LatLongFinder() {
  const [place, setPlace] = useState<Place | null>({ name: "Paris, France", lat: 48.85341, lon: 2.3488 }), [t, setT] = useState("48.85341, 2.3488"), [acc, setAcc] = useState(0), job = useRef(0);
  const pick = (p: Place) => {
    const id = ++job.current;
    setPlace(p); setT(`${p.lat}, ${p.lon}`); setAcc(0);
    // The picker rounds to about 100 m, so ask again for the exact position.
    if (p.name === "Your location") navigator.geolocation.getCurrentPosition((g) => { if (id === job.current) { setT(`${g.coords.latitude.toFixed(6)}, ${g.coords.longitude.toFixed(6)}`); setAcc(Math.round(g.coords.accuracy)); } }, () => {}, { enableHighAccuracy: true, timeout: 15000 });
  };
  const p = parseCoords(t), ok = typeof p !== "string", d = (v: number) => String(+v.toFixed(6));
  const rows: [string, string][] = ok ? [["Degrees, minutes, seconds (DMS)", `${dms(p.lat, "lat")} ${dms(p.lon, "lon")}`], ["Degrees and decimal minutes", `${ddm(p.lat, "lat")}, ${ddm(p.lon, "lon")}`], ["Geo link for map apps", `geo:${d(p.lat)},${d(p.lon)}`]] : [];
  return (
    <div className="space-y-6">
      <PlacePicker place={place} onPick={pick} />
      <Input label="Or type coordinates in any format" value={t} onChange={(e) => { job.current++; setT(e.target.value); setPlace(null); setAcc(0); }} placeholder={`40°26'46"N 79°56'56"W`} autoComplete="off" spellCheck={false} />
      <div aria-live="polite">
        {!ok ? <p className="text-sm text-rose-700">{t.trim() ? p : "Search a place or type coordinates."}</p> : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div><dt className="text-xs font-semibold text-slate-600">Latitude</dt><dd className="font-display text-3xl font-bold tabular-nums text-emerald-950">{d(p.lat)}</dd></div>
                <div><dt className="text-xs font-semibold text-slate-600">Longitude</dt><dd className="font-display text-3xl font-bold tabular-nums text-emerald-950">{d(p.lon)}</dd></div>
              </dl>
              {acc > 0 && <p className="mt-2 text-sm text-slate-700">Your device says this is right to about {acc.toLocaleString()} m.</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <CopyButton text={`${d(p.lat)}, ${d(p.lon)}`} label="Copy decimal" />
                <a href={osm(+d(p.lat), +d(p.lon), 14)} target="_blank" rel="noopener noreferrer" className={`${linkButton} bg-emerald-700 text-white hover:bg-emerald-800`}>Open on OpenStreetMap<ExternalLink className="h-4 w-4" /></a>
              </div>
            </div>
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {rows.map(([l, v]) => (
                <li key={l} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0"><p className="text-xs font-semibold text-slate-500">{l}</p><p className="break-words font-mono text-[15px] text-slate-900">{v}</p></div>
                  <CopyButton text={v} />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
      <Source>Place names you type are sent to the <A href="https://open-meteo.com/en/docs/geocoding-api">Open-Meteo geocoding API</A> (GeoNames data). It knows cities, towns and landmarks, not street addresses. Conversion happens in your browser.</Source>
    </div>
  );
}
