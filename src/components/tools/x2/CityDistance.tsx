"use client";
import React, { useMemo, useState } from "react";
import { ArrowDownUp } from "lucide-react";
import { Button, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { distanceKm } from "@/lib/tools/live";
import { arc, bearing, compassPoint, flightMinutes, toVec } from "@/lib/tools/x2";
import { PlacePicker, Source, type Place } from "../live/shared";
import { A } from "./shared";

/** Globe seen from above the middle of the route, so both ends are always on the near side. */
function Globe({ a, b }: { a: Place; b: Place }) {
  const g = useMemo(() => {
    const route = arc(a.lat, a.lon, b.lat, b.lon), [la, lo] = route[Math.floor(route.length / 2)];
    const c = toVec(la, lo), e = toVec(0, lo + 90), n = toVec(la + 90 > 90 ? 90 - la : la + 90, la + 90 > 90 ? lo + 180 : lo);
    const dot = (p: number[], q: number[]) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const xy = (lat: number, lon: number) => { const v = toVec(lat, lon); return [dot(v, e) * 100, -dot(v, n) * 100, dot(v, c)] as const; };
    const path = (pts: [number, number][]) => { let d = "", on = false; for (const [p, q] of pts) { const [x, y, z] = xy(p, q); if (z < 0) { on = false; continue; } d += `${on ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; on = true; } return d; };
    const seq = (from: number, to: number, step: number) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
    return {
      grid: [...seq(-60, 60, 30).map((p) => path(seq(-180, 180, 5).map((q) => [p, q]))), ...seq(-180, 150, 30).map((q) => path(seq(-90, 90, 5).map((p) => [p, q])))].join(""),
      equator: path(seq(-180, 180, 5).map((q) => [0, q])), route: path(route), pa: xy(a.lat, a.lon), pb: xy(b.lat, b.lon),
    };
  }, [a, b]);
  const label = (p: readonly number[], q: readonly number[], name: string) => {
    const left = p[0] < q[0] || (p[0] === q[0] && p[1] < q[1]), y = p[1] + (p[1] <= q[1] ? -9 : 17);
    return <text x={Math.max(-88, Math.min(88, p[0]))} y={y} textAnchor={Math.abs(p[0]) < 25 ? "middle" : left === p[0] < 0 ? (p[0] < 0 ? "start" : "end") : "middle"} className="fill-slate-900 text-[9px] font-bold" stroke="white" strokeWidth="3" paintOrder="stroke">{name.split(",")[0]}</text>;
  };
  return (
    <svg viewBox="-108 -112 216 224" className="mx-auto w-full max-w-[320px]" role="img" aria-label={`Globe with the shortest route from ${a.name} to ${b.name}`}>
      <circle r="100" className="fill-slate-50 stroke-slate-300" />
      <path d={g.grid} fill="none" className="stroke-slate-300" strokeWidth="0.7" />
      <path d={g.equator} fill="none" className="stroke-slate-400" strokeWidth="0.8" />
      <path d={g.route} fill="none" className="stroke-emerald-700" strokeWidth="2.4" strokeLinecap="round" />
      {[g.pa, g.pb].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3.6" className="fill-white stroke-emerald-800" strokeWidth="2" />)}
      {label(g.pa, g.pb, a.name)}{label(g.pb, g.pa, b.name)}
    </svg>
  );
}

export default function CityDistance() {
  const [a, setA] = useState<Place>({ name: "London, United Kingdom", lat: 51.5085, lon: -0.1257 }), [b, setB] = useState<Place>({ name: "New York, United States", lat: 40.7143, lon: -74.006 });
  const km = distanceKm(a.lat, a.lon, b.lat, b.lon), min = Math.round(flightMinutes(km) / 5) * 5, dir = bearing(a.lat, a.lon, b.lat, b.lon), same = km < 0.05;
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-4 md:grid-cols-[1fr_auto_1fr]">
        <div><h3 className="mb-1.5 text-sm font-semibold text-slate-800">From</h3><PlacePicker place={a} onPick={setA} /></div>
        <Button variant="secondary" className="px-4 md:mt-[26px]" aria-label="Swap the two places" onClick={() => { setA(b); setB(a); }}><ArrowDownUp className="h-4 w-4 md:rotate-90" /><span className="md:hidden">Swap</span></Button>
        <div><h3 className="mb-1.5 text-sm font-semibold text-slate-800">To</h3><PlacePicker place={b} onPick={setB} /></div>
      </div>
      <div aria-live="polite">
        {same ? <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">Both places are the same. Choose another one to see the distance.</p> : (
          <div className="grid items-center gap-6 md:grid-cols-[1fr_320px]">
            <div className="space-y-3">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <p className="text-sm text-slate-700">Straight line over the earth</p>
                <p className="mt-1 font-display text-4xl font-bold tabular-nums text-emerald-950 sm:text-5xl">{fmt(km, km < 100 ? 1 : 0)} km</p>
                <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-900">{fmt(km / 1.609344, km < 100 ? 1 : 0)} miles</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Stat label="Nautical miles" value={fmt(km / 1.852, km < 100 ? 1 : 0)} />
                <Stat label="Rough flight time" value={km < 150 ? "Too short to fly" : `${Math.floor(min / 60)} h ${min % 60} min`} />
                <Stat label="Heading at the start" value={`${Math.round(dir) % 360}°`} />
                <Stat label="Compass direction" value={<span className="capitalize">{compassPoint(dir)}</span>} />
              </div>
            </div>
            <Globe a={a} b={b} />
          </div>
        )}
      </div>
      <Source>Place names you type are sent to the <A href="https://open-meteo.com/en/docs/geocoding-api">Open-Meteo geocoding API</A>; the distance is worked out in your browser. This is not a driving distance. Flight time assumes 850 km/h plus 30 minutes, without wind or detours.</Source>
    </div>
  );
}
