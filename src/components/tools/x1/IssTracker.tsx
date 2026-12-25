"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Stat } from "@/components/ui/form";
import { distanceKm, getJSON } from "@/lib/tools/live";
import { orbit, reachKm, terminatorLat, type Fix } from "@/lib/tools/x1";
import { LiveError, PlacePicker, Skeleton, Source, useLive, usePlace } from "../live/shared";
import { LAND } from "./land";
import { A, H, Hero } from "./shared";

type Pos = { latitude: number; longitude: number; altitude: number; velocity: number; visibility: string; timestamp: number; solar_lat: number; solar_lon: number };
const deg = (v: number, p: string, n: string) => `${Math.abs(v).toFixed(1)}° ${v >= 0 ? p : n}`;
const px = (lat: number, lon: number) => `${(lon + 180).toFixed(1)} ${(90 - lat).toFixed(1)}`;

export default function IssTracker() {
  const [place, pick] = usePlace(), prev = useRef<Pos | null>(null), [path, setPath] = useState<{ at: (t: number) => { lat: number; lon: number }; t: number; alt: number } | null>(null);
  const { data: p, err, loading, reload } = useLive<Pos>(async (s) => {
    const d = await getJSON<Pos>("https://api.wheretheiss.at/v1/satellites/25544", s);
    if (!Number.isFinite(d.latitude) || !Number.isFinite(d.longitude)) throw new Error("The tracking service sent no position. Try again shortly.");
    return d;
  }, "iss");
  // A new request cancels the one before, so wait for a slow answer instead of asking again.
  const busy = useRef(false); busy.current = loading;
  useEffect(() => { if (err) return; const id = setInterval(() => { if (document.visibilityState === "visible" && !busy.current) reload(); }, 5000); return () => clearInterval(id); }, [err, reload]);
  // Two fixes a few seconds apart give the orbit. It is refreshed every 10 minutes.
  useEffect(() => {
    if (!p) return;
    const a = prev.current, fix = (x: Pos): Fix => ({ lat: x.latitude, lon: x.longitude, t: x.timestamp });
    if (a && p.timestamp > a.timestamp && p.timestamp - a.timestamp < 60 && (!path || p.timestamp - path.t > 600)) setPath({ at: orbit(fix(a), fix(p), p.altitude), t: p.timestamp, alt: p.altitude });
    prev.current = p;
  }, [p, path]);
  const min = p ? Math.floor(p.timestamp / 60) * 60 : 0;
  const track = useMemo(() => {
    if (!path || !min) return "";
    let d = "", last = 999;
    for (let t = min; t <= min + 5580; t += 60) { const q = path.at(t); d += `${Math.abs(q.lon - last) > 180 ? "M" : "L"}${px(q.lat, q.lon)}`; last = q.lon; }
    return d;
  }, [path, min]);
  const pass = useMemo(() => {
    if (!path || !place || !min) return null;
    const reach = reachKm(path.alt, 10), dist = (t: number) => { const q = path.at(t); return distanceKm(place.lat, place.lon, q.lat, q.lon); };
    for (let t = min; t < min + 21600; t += 20) if (dist(t) < reach) { let e = t; while (dist(e) < reach) e += 20; return { start: t, mins: Math.max(1, Math.round((e - t) / 60)) }; }
    return "none" as const;
  }, [path, place, min]);
  const night = p ? `M0 ${p.solar_lat > 0 ? 180 : 0}${Array.from({ length: 91 }, (_, i) => `L${px(terminatorLat(i * 4 - 180, p.solar_lat, p.solar_lon), i * 4 - 180)}`).join("")}L360 ${p.solar_lat > 0 ? 180 : 0}Z` : "";
  const away = p && place ? distanceKm(place.lat, place.lon, p.latitude, p.longitude) : 0;

  return (
    <div className="space-y-5">
      {err && <LiveError msg={err} retry={reload} />}
      {!p && !err && <Skeleton className="h-96" />}
      {p && (
        <div className="space-y-4">
          <Hero label="The space station is above" value={`${deg(p.latitude, "N", "S")}, ${deg(p.longitude, "E", "W")}`}>{p.visibility === "daylight" ? "In sunlight" : "In the shadow of the Earth"}. Updated every 5 seconds while this tab is open.</Hero>
          <figure>
            <svg viewBox="0 0 360 180" className="block w-full rounded-2xl bg-sky-100" role="img" aria-label={`World map. The space station is at ${deg(p.latitude, "north", "south")}, ${deg(p.longitude, "east", "west")}.`}>
              <path d={LAND} className="fill-emerald-700/45" />
              <path d={night} className="fill-slate-900/30" />
              <path d={track} fill="none" strokeWidth="1.2" strokeDasharray="3 2" className="stroke-orange-700" />
              {place && <circle cx={place.lon + 180} cy={90 - place.lat} r="2.6" strokeWidth="1" className="fill-emerald-800 stroke-white" />}
              <g transform={`translate(${px(p.latitude, p.longitude)})`} className="fill-slate-900 stroke-white" strokeWidth="0.6"><circle r="8" className="fill-orange-500/30" stroke="none" /><rect x="-6" y="-2.6" width="3.4" height="5.2" /><rect x="2.6" y="-2.6" width="3.4" height="5.2" /><rect x="-2.6" y="-1.3" width="5.2" height="2.6" /></g>
            </svg>
            <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600"><span>Dashed line: path for the next 93 minutes</span><span>Shaded: night</span><span>Green dot: your place</span></figcaption>
          </figure>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3"><Stat label="Height" value={`${Math.round(p.altitude)} km`} /><Stat label="Speed" value={`${Math.round(p.velocity).toLocaleString("en")} km/h`} /><Stat label={`From ${place?.name.split(",")[0] ?? "you"}`} value={`${Math.round(away).toLocaleString("en")} km`} /></div>
        </div>
      )}
      <section className="space-y-3">
        <H>When does it pass over you?</H>
        <PlacePicker place={place} onPick={pick} />
        {p && <p className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950" aria-live="polite">{!pass ? "Working out the orbit…" : pass === "none" ? "No pass higher than 10° above your horizon in the next 6 hours. Passes come in groups, so check again later today." : pass.start <= min ? "It is above your horizon right now." : <>Next pass at about <strong>{new Date(pass.start * 1000).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</strong> on your device clock, in {Math.floor((pass.start - min) / 3600) ? `${Math.floor((pass.start - min) / 3600)} h ` : ""}{Math.round(((pass.start - min) % 3600) / 60)} min. It stays up for about {pass.mins} minutes.</>}</p>}
        <p className="text-sm text-slate-600">You can only see it in a dark sky while the station itself is in sunlight, which is within about two hours after sunset or before sunrise. It looks like a very bright, steady star that crosses the sky in a few minutes.</p>
      </section>
      <Source>Position from <A href="https://wheretheiss.at/">Where the ISS at?</A> Path and pass times are estimated on your device and can be off by a few minutes. Coastlines from Natural Earth. City search by Open-Meteo.</Source>
    </div>
  );
}
