"use client";
import React, { useCallback, useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button, Stat } from "@/components/ui/form";
import { tapStats } from "@/lib/tools/x5";
import { Note } from "./shared";

const TEMPO: [number, string][] = [[60, "Largo, very slow"], [76, "Adagio, slow"], [108, "Andante, walking pace"], [120, "Moderato, medium"], [156, "Allegro, fast"], [176, "Vivace, lively"], [200, "Presto, very fast"], [1e9, "Prestissimo, as fast as it gets"]];
export default function BpmCounter() {
  const [taps, setTaps] = useState<number[]>([]), [hit, setHit] = useState(false), st = tapStats(taps);
  // A pause of 3 seconds starts a new count; otherwise the last 64 taps are averaged.
  const tap = useCallback((t: number) => { setTaps((a) => (a.length && t - a[a.length - 1] > 3000 ? [t] : [...a, t].slice(-64))); setHit(true); }, []);
  useEffect(() => { if (!hit) return; const id = setTimeout(() => setHit(false), 90); return () => clearTimeout(id); }, [hit, taps]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.code !== "Space" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const el = e.target as HTMLElement; if (el.closest("button:not([data-tap]), a, input, textarea, summary")) return; e.preventDefault(); tap(e.timeStamp); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [tap]);
  const each = st?.each.slice(-32) ?? [], lo = Math.min(...each) - 4, hi = Math.max(...each) + 4, x = (i: number) => (i / Math.max(1, each.length - 1)) * 600, y = (v: number) => 120 - ((v - lo) / (hi - lo)) * 120;
  return (
    <div className="space-y-5">
      <button type="button" data-tap onPointerDown={(e) => { if (e.button === 0) tap(e.timeStamp); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.repeat) { e.preventDefault(); tap(e.timeStamp); } }} onKeyUp={(e) => { if (e.code === "Space") e.preventDefault(); }}
        className={`flex min-h-[15rem] w-full touch-manipulation select-none flex-col items-center justify-center rounded-3xl text-white transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${hit ? "bg-emerald-600" : "bg-slate-900"}`}>
        <span className="font-display text-7xl font-bold tabular-nums sm:text-8xl">{st ? st.bpm.toFixed(1) : taps.length ? "…" : "Tap"}</span>
        <span className="mt-2 px-4 text-center text-sm font-semibold text-slate-200">{st ? "BPM. Keep tapping to sharpen the result" : taps.length ? "Once more, on the next beat" : "Tap here or press the space bar on every beat"}</span>
      </button>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat strong label="Rounded" value={st ? `${Math.round(st.bpm)} BPM` : "–"} /><Stat label="Taps counted" value={taps.length} />
        <Stat label="Steadiness" value={st && taps.length > 3 ? `${Math.round(st.stability)}%` : "–"} /><Stat label="One beat" value={st ? `${Math.round(st.ms)} ms` : "–"} />
      </div>
      {st && (
        <>
          <p className="text-sm text-slate-700">{TEMPO.find(([m]) => st.bpm < m)![1]}. {taps.length < 8 ? "Tap at least 8 beats for a result you can trust." : st.stability >= 95 ? "Your taps are steady, so this is close to the real tempo." : "Your taps vary a little. Keep going, and the average settles."} Half time is {(st.bpm / 2).toFixed(1)}, double time is {(st.bpm * 2).toFixed(1)}.</p>
          {each.length > 2 && <figure><figcaption className="mb-2 text-sm font-semibold text-slate-800">Tempo of each tap</figcaption>
            <div className="flex gap-2"><div className="flex w-8 flex-col justify-between py-1 text-right text-xs tabular-nums text-slate-600" aria-hidden><span>{Math.round(hi)}</span><span>{Math.round(lo)}</span></div>
              <svg viewBox="0 0 600 120" preserveAspectRatio="none" className="h-32 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50" role="img" aria-label={`Taps between ${Math.round(lo + 4)} and ${Math.round(hi - 4)} BPM`}>
                <line x1={0} x2={600} y1={y(st.bpm)} y2={y(st.bpm)} stroke="#0f172a" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" /><polyline points={each.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke="#059669" strokeWidth={3} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              </svg></div><p className="mt-1 text-xs text-slate-600">The dashed line is the average, {st.bpm.toFixed(1)} BPM.</p></figure>}
        </>
      )}
      <Button variant="secondary" onClick={() => setTaps([])} disabled={!taps.length}><RotateCcw className="h-4 w-4" />Start again</Button>
      <Note>A pause of 3 seconds starts a new count by itself. The result is the average of your last 64 taps.</Note>
    </div>
  );
}
