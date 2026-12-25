"use client";
import React, { useEffect, useRef, useState } from "react";
import { Compass } from "lucide-react";
import { Button, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { distanceKm } from "@/lib/tools/live";
import { bearing, compassPoint } from "@/lib/tools/x2";
import { PlacePicker, Skeleton, Source, usePlace } from "../live/shared";
import { A } from "./shared";

const KAABA = [21.4225, 39.8262] as const;
type Orient = DeviceOrientationEvent & { webkitCompassHeading?: number };
type Ask = { requestPermission?: (absolute?: boolean) => Promise<string> };

export default function QiblaDirection() {
  const [place, pick] = usePlace(), [heading, setHeading] = useState<number | null>(null), [live, setLive] = useState(false), [msg, setMsg] = useState(""), off = useRef<() => void>();
  useEffect(() => () => off.current?.(), []);
  const start = async () => {
    setMsg("");
    const D = typeof DeviceOrientationEvent === "undefined" ? null : (DeviceOrientationEvent as unknown as Ask);
    if (!D) { setMsg("This device has no compass the browser can read. Use the angle below with a compass."); return; }
    try { if (D.requestPermission && (await D.requestPermission(true)) !== "granted") { setMsg("Compass access was refused. You can still use the angle with any compass."); return; } }
    catch { setMsg("Compass access was refused. You can still use the angle with any compass."); return; }
    const name = "ondeviceorientationabsolute" in window ? "deviceorientationabsolute" : "deviceorientation";
    let got = false;
    const on = (e: Event) => {
      const o = e as Orient, h = o.webkitCompassHeading ?? (o.absolute && o.alpha !== null ? 360 - o.alpha : null);
      if (h === null || !Number.isFinite(h)) return;
      got = true; setHeading((h + (window.screen.orientation?.angle ?? 0)) % 360);
    };
    window.addEventListener(name, on);
    const t = setTimeout(() => { if (!got) { stop(); setMsg("No compass reading arrived. Most computers and some phones have no sensor. Use the angle below with a compass."); } }, 2500);
    const stop = () => { clearTimeout(t); window.removeEventListener(name, on); setLive(false); setHeading(null); };
    off.current?.(); off.current = stop; setLive(true);
  };
  if (!place) return <Skeleton className="h-96" />;
  const dir = bearing(place.lat, place.lon, ...KAABA), km = distanceKm(place.lat, place.lon, ...KAABA), h = heading ?? 0, turn = ((dir - h + 540) % 360) - 180, facing = heading !== null && Math.abs(turn) < 5;
  return (
    <div className="space-y-6">
      <PlacePicker place={place} onPick={pick} />
      <div className="grid items-center gap-6 md:grid-cols-[320px_1fr]">
        <svg viewBox="-110 -110 220 220" className="mx-auto w-full max-w-[320px]" role="img" aria-label={`Compass: the qibla is ${dir.toFixed(1)} degrees clockwise from north`}>
          <circle r="104" className={facing ? "fill-emerald-50 stroke-emerald-600" : "fill-slate-50 stroke-slate-300"} strokeWidth="2" />
          <g transform={`rotate(${-h})`}>
            {Array.from({ length: 72 }, (_, i) => <line key={i} y1="-100" y2={i % 18 === 0 ? -86 : i % 6 === 0 ? -90 : -95} transform={`rotate(${i * 5})`} className={i % 6 === 0 ? "stroke-slate-700" : "stroke-slate-400"} strokeWidth={i % 18 === 0 ? 2 : 1} />)}
            {["N", "E", "S", "W"].map((c, i) => <text key={c} y="-70" textAnchor="middle" transform={`rotate(${i * 90}) rotate(${h - i * 90} 0 -75)`} className={`font-display text-[15px] font-bold ${c === "N" ? "fill-rose-700" : "fill-slate-900"}`}>{c}</text>)}
            <g transform={`rotate(${dir})`}>
              <line y1="26" y2="-46" className="stroke-emerald-700" strokeWidth="5" strokeLinecap="round" /><path d="M0 -64L10 -42L-10 -42Z" className="fill-emerald-700" />
              <g transform="translate(0 -92)"><rect x="-9" y="-9" width="18" height="18" rx="1.5" className="fill-slate-900 stroke-white" strokeWidth="1.5" /><rect x="-9" y="-5" width="18" height="3" className="fill-amber-400" /></g>
            </g>
            <circle r="6" className="fill-white stroke-emerald-800" strokeWidth="3" />
          </g>
          {live && <path d="M0 -109L6 -99L-6 -99Z" className="fill-slate-900" />}
        </svg>
        <div className="space-y-4">
          <div aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm text-slate-700">Qibla from {place.name}</p>
            <p className="font-display text-5xl font-bold tabular-nums text-emerald-950">{dir.toFixed(1)}°</p>
            <p className="mt-1 text-slate-800">clockwise from true north, toward the {compassPoint(dir)}</p>
          </div>
          <div className="grid grid-cols-2 gap-3"><Stat label="Distance to the Kaaba" value={`${fmt(km, 0)} km`} /><Stat label="In miles" value={fmt(km / 1.609344, 0)} /></div>
          {live ? <Button variant="secondary" onClick={() => off.current?.()}>Stop compass</Button> : <Button onClick={start}><Compass className="h-4 w-4" />Use my phone’s compass</Button>}
          <p className="min-h-[24px] text-sm text-slate-700" role="status">{msg || (live && heading !== null ? (facing ? "You are facing the qibla." : `Turn ${turn > 0 ? "right" : "left"} ${Math.round(Math.abs(turn) / 5) * 5}°.`) : live ? "Waiting for the compass…" : "")}</p>
        </div>
      </div>
      <Source>Phone compasses point to magnetic north and drift near metal, magnets and cars, so treat them as a guide. City names you search are sent to <A href="https://open-meteo.com/">Open-Meteo</A>. The direction is worked out in your browser.</Source>
    </div>
  );
}
