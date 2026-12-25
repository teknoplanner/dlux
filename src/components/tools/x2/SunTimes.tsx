"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Sunrise, Sunset } from "lucide-react";
import { Input, Stat } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { localDay, sunAltitude, sunDay, type SunPair } from "@/lib/tools/x2";
import { PlacePicker, Skeleton, Source, useLive, usePlace, type Place } from "../live/shared";
import { A } from "./shared";

const DAY = 86400000, MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const md = (t: number) => `${MON[new Date(t).getUTCMonth()]} ${new Date(t).getUTCDate()}`;
const len = (h: number) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; };

function Arc({ start, place, day, tz, clock }: { start: number; place: Place; day: SunPair; tz: string; clock: (t: number) => string }) {
  const X = (t: number) => 34 + ((t - start) / DAY) * 556, Y = (a: number) => 104 - a, now = Date.now();
  const line = Array.from({ length: 97 }, (_, i) => { const t = start + (i * DAY) / 96; return `${X(t).toFixed(1)},${Y(sunAltitude(t, place.lat, place.lon)).toFixed(1)}`; }).join(" ");
  return (
    <svg viewBox="0 0 600 214" className="w-full min-w-[480px]" role="img" aria-label="Height of the sun above the horizon through the day">
      <defs><clipPath id="sun-up"><rect x="34" y="0" width="556" height={Y(0)} /></clipPath></defs>
      <rect x="34" y="6" width="556" height={Y(0) - 6} className="fill-amber-50" /><rect x="34" y={Y(0)} width="556" height="6" className="fill-slate-300" /><rect x="34" y={Y(-6)} width="556" height="6" className="fill-slate-400" /><rect x="34" y={Y(-12)} width="556" height="6" className="fill-slate-500" /><rect x="34" y={Y(-18)} width="556" height={194 - Y(-18)} className="fill-slate-700" />
      <polyline points={line} fill="none" className="stroke-slate-300" strokeWidth="2.5" /><polyline points={line} fill="none" className="stroke-amber-600" strokeWidth="3.5" clipPath="url(#sun-up)" />
      {[60, 30, 0].map((a) => <text key={a} x="28" y={Y(a) + 4} textAnchor="end" className="fill-slate-600 text-[11px]">{a}°</text>)}
      {[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => <text key={h} x={X(start + (h * DAY) / 24)} y="209" textAnchor={h === 24 ? "end" : h ? "middle" : "start"} className="fill-slate-600 text-[11px]">{String(h).padStart(2, "0")}:00</text>)}
      {typeof day !== "string" && day.map((t, i) => t >= start && t <= start + DAY && <g key={i}><line x1={X(t)} x2={X(t)} y1={Y(0) - 16} y2={Y(0)} className="stroke-amber-800" /><text x={X(t)} y={Y(0) - 21} textAnchor="middle" className="fill-slate-900 text-[12px] font-bold">{clock(t)}</text></g>)}
      {now >= start && now <= start + DAY && <circle cx={X(now)} cy={Y(sunAltitude(now, place.lat, place.lon))} r="7" className="fill-amber-400 stroke-white" strokeWidth="2"><title>{`Now, ${tz}`}</title></circle>}
    </svg>
  );
}

function Year({ place, day }: { place: Place; day: string }) {
  const y = +day.slice(0, 4), first = Date.UTC(y, 0, 1);
  const pts = useMemo(() => Array.from({ length: 365 }, (_, i) => { const t = first + i * DAY; return [t, sunDay(new Date(t).toISOString().slice(0, 10), place.lat, place.lon, "UTC").hours] as const; }), [first, y, place.lat, place.lon]);
  const X = (t: number) => 34 + ((t - first) / (365 * DAY)) * 556, Y = (h: number) => 160 - h * 6.25, sel = Date.parse(day), hours = sunDay(day, place.lat, place.lon, "UTC").hours;
  const path = pts.map(([t, h]) => `${X(t).toFixed(1)},${Y(h).toFixed(1)}`).join(" "), max = pts.reduce((a, b) => (b[1] > a[1] ? b : a)), min = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  return (
    <div>
      <div className="overflow-x-auto"><svg viewBox="0 0 600 182" className="w-full min-w-[480px]" role="img" aria-label={`Day length in ${y}: from ${len(min[1])} to ${len(max[1])}`}>
        {[0, 6, 12, 18, 24].map((h) => <g key={h}><line x1="34" x2="590" y1={Y(h)} y2={Y(h)} className="stroke-slate-200" /><text x="28" y={Y(h) + 4} textAnchor="end" className="fill-slate-600 text-[11px]">{h} h</text></g>)}
        <polygon points={`34,160 ${path} ${X(pts[364][0]).toFixed(1)},160`} className="fill-amber-100" /><polyline points={path} fill="none" className="stroke-amber-600" strokeWidth="2.5" />
        {MON.map((m, i) => <text key={m} x={X(Date.UTC(y, i, 15))} y="176" textAnchor="middle" className="fill-slate-600 text-[11px]">{m}</text>)}
        <line x1={X(sel)} x2={X(sel)} y1="10" y2="160" className="stroke-emerald-700" strokeDasharray="3 3" /><circle cx={X(sel)} cy={Y(hours)} r="5" className="fill-emerald-700 stroke-white" strokeWidth="2" />
      </svg></div>
      <p className="text-sm text-slate-600">{max[1] === 24 ? `The sun stays up all day on ${pts.filter((p) => p[1] === 24).length} days.` : `Longest day ${len(max[1])}, around ${md(max[0])}.`} {min[1] === 0 ? `It does not rise on ${pts.filter((p) => p[1] === 0).length} days.` : `Shortest ${len(min[1])}, around ${md(min[0])}.`}</p>
    </div>
  );
}

export default function SunTimes() {
  const [place, pick] = usePlace(), [chosen, setChosen] = useState(""), [home, setHome] = useState("");
  useEffect(() => setHome(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  const key = place ? `${place.lat},${place.lon}` : "";
  const zone = useLive(place && ((s) => getJSON<{ timezone: string }>(`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&timezone=auto`, "any" in AbortSignal ? AbortSignal.any([s, AbortSignal.timeout(8000)]) : s).then((d) => { new Intl.DateTimeFormat("en", { timeZone: d.timezone }); return { key, tz: d.timezone }; })), key);
  const ready = zone.data?.key === key, tz = ready ? zone.data!.tz : zone.err ? home : "";
  if (!place || !tz) return <div className="space-y-5"><PlacePicker place={place} onPick={pick} /><Skeleton className="h-64" /></div>;
  const today = localDay(Date.now(), tz), day = /^\d{4}-\d\d-\d\d$/.test(chosen) && +chosen.slice(0, 4) >= 1900 && +chosen.slice(0, 4) <= 2100 ? chosen : today, s = sunDay(day, place.lat, place.lon, tz);
  const before = sunDay(new Date(Date.parse(day) - DAY).toISOString().slice(0, 10), place.lat, place.lon, tz), diff = Math.round((s.hours - before.hours) * 3600);
  const clock = (t: number) => new Intl.DateTimeFormat(undefined, { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(t);
  const at = (t: number) => clock(t) + (localDay(t, tz) > day ? " (next day)" : localDay(t, tz) < day ? " (day before)" : "");
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit" }).format(s.noon).split(":").map(Number), start = s.noon - (h * 60 + m) * 60000;
  const span = (a: SunPair, b: SunPair, side: 0 | 1) => typeof a === "string" || typeof b === "string" ? null : side ? `${at(a[1])} to ${at(b[1])}` : `${at(b[0])} to ${at(a[0])}`;
  const twilight = (inner: SunPair, outer: SunPair): [string, string] => outer === "below" || inner === "above" ? ["None", "None"] : typeof inner === "string" ? (typeof outer === "string" ? ["All night", "All night"] : [`Starts ${at(outer[0])}`, `Ends ${at(outer[1])}`]) : typeof outer === "string" ? [`Until ${at(inner[0])}`, `From ${at(inner[1])}`] : [span(inner, outer, 0)!, span(inner, outer, 1)!];
  const gold: [string, string] = typeof s.blue !== "string" && typeof s.golden !== "string" ? [`${at(s.blue[0])} to ${at(s.golden[0])}`, `${at(s.golden[1])} to ${at(s.blue[1])}`]
    : s.golden === "below" && typeof s.blue !== "string" ? [`From ${at(s.blue[0])}`, `Until ${at(s.blue[1])}`] : s.blue === "above" && typeof s.golden !== "string" ? [`Until ${at(s.golden[0])}`, `From ${at(s.golden[1])}`] : s.golden === "below" && s.blue === "above" ? ["All day", "All day"] : ["None", "None"];
  const rows: [string, string, [string, string]][] = [["Golden hour", "Sun from 4° below to 6° above the horizon", gold], ["Civil twilight", "Bright enough to see without lamps", twilight(s.day, s.civil)], ["Nautical twilight", "Horizon at sea still visible", twilight(s.civil, s.nautical)], ["Astronomical twilight", "Sky not yet fully dark", twilight(s.nautical, s.astro)]];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-[1fr_200px]"><PlacePicker place={place} onPick={pick} /><Input aria-label="Date" type="date" min="1900-01-01" max="2100-12-31" value={chosen || today} onChange={(e) => setChosen(e.target.value)} /></div>
      {zone.err && <p role="alert" className="text-sm text-amber-900">The time zone of this place could not be loaded, so times are shown in your own zone ({tz}). <button type="button" onClick={zone.reload} className="min-h-[44px] font-semibold underline">Try again</button></p>}
      <div aria-live="polite" className="grid gap-3 sm:grid-cols-3">
        {typeof s.day === "string" ? <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:col-span-2"><p className="font-display text-3xl font-bold text-slate-950">{s.day === "above" ? "Midnight sun" : "Polar night"}</p><p className="mt-1 text-slate-800">{s.day === "above" ? "The sun does not set on this date." : "The sun does not rise on this date."}</p></div> : <>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><p className="flex items-center gap-2 text-sm text-slate-700"><Sunrise className="h-5 w-5 text-amber-700" aria-hidden />Sunrise</p><p className="mt-1 font-display text-4xl font-bold tabular-nums text-slate-950">{at(s.day[0])}</p></div>
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5"><p className="flex items-center gap-2 text-sm text-slate-700"><Sunset className="h-5 w-5 text-amber-700" aria-hidden />Sunset</p><p className="mt-1 font-display text-4xl font-bold tabular-nums text-slate-950">{at(s.day[1])}</p></div>
        </>}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5"><p className="text-sm text-slate-700">Day length</p><p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-950">{len(s.hours)}</p><p className="mt-1 text-sm text-slate-600">{diff ? `${Math.abs(diff) >= 60 ? `${Math.floor(Math.abs(diff) / 60)} min ` : ""}${Math.abs(diff) % 60} s ${diff > 0 ? "longer" : "shorter"} than the day before` : "Same as the day before"}</p></div>
      </div>
      <div className="overflow-x-auto"><Arc start={start} place={place} day={s.day} tz={tz} clock={clock} /></div>
      <div className="grid grid-cols-2 gap-3"><Stat label="Solar noon" value={at(s.noon)} /><Stat label="Highest point of the sun" value={s.noonAlt < 0 ? "Below the horizon" : `${s.noonAlt.toFixed(1)}°`} /></div>
      <div className="overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-700"><tr><th className="p-3">Light</th><th className="p-3">Morning</th><th className="p-3">Evening</th></tr></thead>
          <tbody>{rows.map(([n, sub, [a, b]]) => <tr key={n} className="border-t border-slate-100 align-top"><th scope="row" className="p-3 font-semibold text-slate-900">{n}<span className="hidden text-xs font-normal text-slate-600 sm:block">{sub}</span></th><td className="p-3 tabular-nums text-slate-800">{a}</td><td className="p-3 tabular-nums text-slate-800">{b}</td></tr>)}</tbody>
        </table>
      </div>
      <section><h3 className="mb-2 font-semibold text-slate-900">Day length through {day.slice(0, 4)}</h3><Year place={place} day={day} /></section>
      <Source>Times are in the {tz.replace(/_/g, " ")} time zone and calculated in your browser with NOAA’s solar equations. City names and coordinates go to <A href="https://open-meteo.com/">Open-Meteo</A> to find the place and its time zone. Hills, buildings and air pressure can shift what you see by a few minutes.</Source>
    </div>
  );
}
