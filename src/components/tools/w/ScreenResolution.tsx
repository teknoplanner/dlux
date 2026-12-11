"use client";
import React, { useEffect, useState } from "react";
import { Stat } from "@/components/ui/form";

type Info = { sw: number; sh: number; dpr: number; vw: number; vh: number; depth: number; orient: string; hz: number };

export default function ScreenResolution() {
  const [i, setI] = useState<Info | null>(null);
  useEffect(() => {
    let hz = 0;
    const read = () => setI({ sw: screen.width, sh: screen.height, dpr: devicePixelRatio, vw: innerWidth, vh: innerHeight, depth: screen.colorDepth, orient: screen.orientation?.type?.replace("-primary", "") ?? (innerWidth > innerHeight ? "landscape" : "portrait"), hz });
    read(); window.addEventListener("resize", read);
    // Estimate the refresh rate from 60 animation frames.
    let n = 0, t0 = 0;
    const f = (t: number) => { if (!t0) t0 = t; if (++n < 60) return requestAnimationFrame(f); hz = Math.round(59000 / (t - t0)); read(); };
    const id = requestAnimationFrame(f);
    return () => { window.removeEventListener("resize", read); cancelAnimationFrame(id); };
  }, []);
  if (!i) return <p className="text-slate-600">Reading your screen…</p>;
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Screen resolution" value={`${i.sw} × ${i.sh}`} strong />
        <Stat label="Physical pixels" value={`${Math.round(i.sw * i.dpr)} × ${Math.round(i.sh * i.dpr)}`} />
        <Stat label="Device pixel ratio" value={`${+i.dpr.toFixed(2)}×`} />
        <Stat label="Browser window" value={`${i.vw} × ${i.vh}`} />
        <Stat label="Refresh rate (estimate)" value={i.hz ? `${i.hz} Hz` : "Measuring…"} />
        <Stat label="Colour depth · orientation" value={`${i.depth}-bit · ${i.orient}`} />
      </div>
      <p className="text-sm text-slate-600">Resize the window or rotate your phone and the numbers update. The refresh rate is measured from animation frames, so close other heavy tabs for a steady reading.</p>
    </div>
  );
}
