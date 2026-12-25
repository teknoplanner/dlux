"use client";
import React from "react";
import { Stat } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { auroraChance, kpLabel, kpNeeded, magLat } from "@/lib/tools/x1";
import { PlacePicker, Source, usePlace, type Place } from "../live/shared";
import { A, Card, Chips, H, Hero, State, useKeyed, useNow, useWidth } from "./shared";

type K = { t: number; kp: number; kind: string };
const PLACES: Place[] = [{ name: "Tromsø, Norway", lat: 69.65, lon: 18.96 }, { name: "Fairbanks, Alaska", lat: 64.84, lon: -147.72 }, { name: "Reykjavik, Iceland", lat: 64.15, lon: -21.94 }, { name: "Edinburgh, Scotland", lat: 55.95, lon: -3.19 }, { name: "Minneapolis, Minnesota", lat: 44.98, lon: -93.27 }, { name: "Hobart, Tasmania", lat: -42.88, lon: 147.33 }];
const color = (kp: number) => (kp >= 6.67 ? "red-700" : kp >= 4.67 ? "orange-600" : kp >= 3.67 ? "amber-500" : "emerald-600");
const FILL: Record<string, string> = { "red-700": "fill-red-700", "orange-600": "fill-orange-600", "amber-500": "fill-amber-500", "emerald-600": "fill-emerald-600" };
const hour = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric" });

function Bars({ list, now }: { list: K[]; now: number }) {
  const [ref, w] = useWidth(), h = 200, L = 22, bw = (w - L) / Math.max(1, list.length), Y = (k: number) => 14 + (1 - k / 9) * (h - 50);
  return (
    <figure ref={ref}>
      {w > 0 && <svg width={w} height={h} role="img" aria-label={`Kp index in 3-hour steps. Highest ${Math.max(...list.map((x) => x.kp))}.`}>
        {[0, 3, 5, 7, 9].map((k) => <g key={k}><line x1={L} x2={w} y1={Y(k)} y2={Y(k)} strokeDasharray={k === 5 ? "4 3" : undefined} className={k === 5 ? "stroke-orange-600" : "stroke-slate-200"} /><text x={L - 6} y={Y(k) + 4} textAnchor="end" className="fill-slate-600 text-[11px]">{k}</text></g>)}
        {list.map((x, i) => { const d = new Date(x.t), first = d.getHours() < 3, cur = now >= x.t && now < x.t + 108e5; return (
          <g key={x.t}>
            <rect x={L + i * bw + 1} width={Math.max(1, bw - 2)} y={Y(Math.max(0.12, x.kp))} height={Y(0) - Y(Math.max(0.12, x.kp))} rx="2" className={FILL[color(x.kp)]} opacity={x.t + 108e5 < now ? 0.45 : 1}><title>{`${d.toLocaleDateString("en", { weekday: "short" })} ${hour(x.t)}: Kp ${x.kp}`}</title></rect>
            {first && <><line x1={L + i * bw} x2={L + i * bw} y1={14} y2={h - 18} className="stroke-slate-400" />{w - L - i * bw > 44 && <text x={L + i * bw + 4} y={h - 6} className="fill-slate-700 text-[11px]">{d.toLocaleDateString("en", { weekday: "short", day: "numeric" })}</text>}</>}
            {cur && <text x={Math.max(L + 12, Math.min(w - 14, L + (i + 0.5) * bw))} y={h - 22} textAnchor="middle" className="fill-slate-900 text-[11px] font-bold">now</text>}
          </g>
        ); })}
      </svg>}
    </figure>
  );
}

export default function AuroraForecast() {
  const [saved, pick] = usePlace(), now = useNow(60000);
  // The shared default city is in the tropics, where there is never an aurora, so start in Tromsø instead.
  const place = saved && !localStorage.getItem("live-place") ? PLACES[0] : saved;
  const r = useKeyed(async (s) => {
    const d = await getJSON<{ time_tag: string; kp: number; observed: string }[]>("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json", s);
    const list: K[] = Array.isArray(d) ? d.map((x) => ({ t: Date.parse(`${x.time_tag}Z`), kp: Number(x.kp), kind: x.observed })).filter((x) => x.t > 0 && x.kp >= 0) : [];
    if (!list.length) throw new Error("NOAA sent a forecast that could not be read. Try again shortly.");
    return list;
  }, "kp");
  return (
    <div className="space-y-5">
      <PlacePicker place={place} onPick={pick} />
      <Chips items={PLACES.map((p) => p.name.split(",")[0])} active={PLACES.find((p) => p.name === place?.name)?.name.split(",")[0]} onPick={(n) => pick(PLACES.find((p) => p.name.startsWith(n))!)} />
      <State r={r} sk="h-[520px]">{(all) => {
        if (!now || !place) return null;
        const list = all.filter((x) => x.t + 108e5 > now - 864e5), next = list.filter((x) => x.t + 108e5 > now && x.t < now + 864e5), pool = next.length ? next : list.slice(-1), cur = pool[0], top = pool.reduce((a, b) => (b.kp > a.kp ? b : a)), ml = magLat(place.lat, place.lon), c = auroraChance(ml, top.kp), need = kpNeeded(ml);
        return (
          <div className="live-in space-y-5">
            <Hero label={`Aurora chance in ${place.name.split(",")[0]}, next 24 hours`} value={c.label}>{c.text} Highest expected Kp is {top.kp.toFixed(1)}, around {hour(top.t)} to {hour(top.t + 108e5)} on your device clock.</Hero>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Stat label="Kp now" value={`${cur.kp.toFixed(1)} ${kpLabel(cur.kp)}`} /><Stat label="Kp you need" value={need === null ? "Not reachable" : need === 0 ? "Any" : `${need} or more`} /><Stat label="Magnetic latitude" value={`${Math.abs(ml).toFixed(1)}° ${ml >= 0 ? "N" : "S"}`} /></div>
            <section><H>Kp index, last 24 hours and forecast</H><Bars list={list} now={now} /><p className="mt-1 text-xs text-slate-600">Each bar is 3 hours. Faded bars are past. The dashed line at Kp 5 is where a geomagnetic storm begins.</p></section>
            <section>
              <H>Best chance by day</H>
              <ul className={`divide-y divide-slate-100 ${Card}`}>
                {[...new Set(all.filter((x) => x.t + 108e5 > now).map((x) => new Date(x.t).toDateString()))].map((d) => { const m = all.filter((x) => x.t + 108e5 > now && new Date(x.t).toDateString() === d).reduce((a, b) => (b.kp > a.kp ? b : a)); return <li key={d} className="grid grid-cols-[7rem_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-sm"><span className="font-semibold text-slate-900">{new Date(d).toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}</span><span className="text-slate-600">Kp {m.kp.toFixed(1)}, {kpLabel(m.kp).toLowerCase().replace(/g(\d)/, "G$1")}</span><span className="font-semibold text-emerald-900">{auroraChance(ml, m.kp).label}</span></li>; })}
              </ul>
            </section>
            <p className="text-sm text-slate-600">The chance looks only at geomagnetic activity and your position. You also need a dark, clear sky away from city lights, most often between 10 pm and 2 am. Near the poles it does not get dark enough in summer.</p>
          </div>
        );
      }}</State>
      <Source>Kp forecast from the <A href="https://www.swpc.noaa.gov/products/planetary-k-index">NOAA Space Weather Prediction Center</A>. City search by Open-Meteo. The chance level is our estimate from the latitude of the auroral oval.</Source>
    </div>
  );
}
