"use client";
import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Segmented, Stat } from "@/components/ui/form";
import { moonAt, moonPath, PHASES, phasesBetween } from "@/lib/tools/x2";
import { Skeleton } from "../live/shared";

const DAY = 86400000;
const Moon: React.FC<{ angle: number; south: boolean; big?: boolean; className?: string }> = ({ angle, south, big, className }) => (
  <svg viewBox="-52 -52 104 104" className={className} aria-hidden>
    <circle r="50" className={big ? "fill-slate-800" : "fill-slate-700"} />
    <path d={moonPath(angle, 50, south)} className="fill-amber-50" />
    {big && <g transform={south ? "rotate(180)" : undefined} className="fill-slate-500" opacity="0.28"><ellipse cx="-20" cy="-18" rx="15" ry="13" /><ellipse cx="10" cy="-20" rx="9" ry="8" /><ellipse cx="20" cy="-7" rx="10" ry="8" /><ellipse cx="33" cy="-14" rx="5" ry="6" /><ellipse cx="30" cy="5" rx="7" ry="9" /><ellipse cx="-30" cy="4" rx="12" ry="17" /><ellipse cx="-10" cy="20" rx="10" ry="7" /></g>}
    <circle r="50" fill="none" className="stroke-slate-400" strokeWidth={big ? 0.8 : 3} />
  </svg>
);

export default function MoonPhase() {
  const [now, setNow] = useState(0), [sel, setSel] = useState<Date | null>(null), [month, setMonth] = useState<Date | null>(null), [side, setSide] = useState<"n" | "s">("n");
  useEffect(() => { const tick = () => setNow(Date.now()); tick(); const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); const id = setInterval(tick, 60000); return () => clearInterval(id); }, []);
  const cells = useMemo(() => {
    if (!month) return [];
    const y = month.getFullYear(), m = month.getMonth(), n = new Date(y, m + 1, 0).getDate(), main = phasesBetween(month.getTime(), new Date(y, m + 1, 1).getTime());
    return Array.from({ length: n }, (_, i) => ({ d: new Date(y, m, i + 1, 12), moon: moonAt(new Date(y, m, i + 1, 12).getTime()), main: main.find((p) => new Date(p.t).getDate() === i + 1) }));
  }, [month]);
  if (!now || !month) return <Skeleton className="h-96" />;
  const at = sel ? sel.getTime() : now, moon = moonAt(at), south = side === "s", next = phasesBetween(at, at + 60 * DAY), nextOf = (q: number) => next.find((p) => p.q === q)!;
  const date = (t: number) => new Date(t).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" }), time = (t: number) => new Date(t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  const move = (k: number) => { const y = month.getFullYear() + (k + month.getMonth() < 0 ? -1 : 0); if (y >= 1900 && y <= 2100) setMonth(new Date(month.getFullYear(), month.getMonth() + k, 1)); };
  const left = (t: number) => { const d = Math.floor((t - at) / DAY); return d < 1 ? "within a day" : `in ${d} day${d > 1 ? "s" : ""}`; };
  return (
    <div className="space-y-6">
      <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
        <Moon angle={moon.angle} south={south} big className="mx-auto h-52 w-52" />
        <div aria-live="polite" className="text-center sm:text-left">
          <p className="text-sm text-slate-600">{sel ? `${date(at)}, at noon` : `Now, ${date(at)}`}</p>
          <p className="font-display text-4xl font-bold text-slate-950">{moon.name}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-emerald-800">{(moon.lit * 100).toFixed(moon.lit < 0.01 || moon.lit > 0.99 ? 1 : 0)}% lit</p>
          <p className="mt-2 text-slate-700">{moon.angle < 180 ? "Waxing: more of it is lit each night." : "Waning: less of it is lit each night."} Moon age {moon.age.toFixed(1)} days.</p>
          {sel && <Button variant="secondary" className="mt-3" onClick={() => { setSel(null); const d = new Date(); setMonth(new Date(d.getFullYear(), d.getMonth(), 1)); }}>Back to now</Button>}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat strong label={`Next full moon, ${left(nextOf(2).t)}`} value={<span className="text-2xl">{date(nextOf(2).t)}<span className="block text-base font-semibold text-slate-700">{time(nextOf(2).t)}</span></span>} />
        <Stat label={`Next new moon, ${left(nextOf(0).t)}`} value={<span className="text-2xl">{date(nextOf(0).t)}<span className="block text-base font-semibold text-slate-700">{time(nextOf(0).t)}</span></span>} />
      </div>
      <Segmented label="Seen from the" value={side} onChange={setSide} options={[["n", "Northern hemisphere"], ["s", "Southern hemisphere"]]} />
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <Button variant="secondary" className="!px-3" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft className="h-5 w-5" /></Button>
          <h3 aria-live="polite" className="text-center font-display text-lg font-bold text-slate-900 sm:text-xl">{month.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</h3>
          <Button variant="secondary" className="!px-3" aria-label="Next month" onClick={() => move(1)}><ChevronRight className="h-5 w-5" /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-600" aria-hidden>{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d}>{d}</span>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: month.getDay() }, (_, i) => <span key={`x${i}`} />)}
          {cells.map(({ d, moon: m, main }) => {
            const on = sel?.getTime() === d.getTime(), today = new Date(now).toDateString() === d.toDateString();
            return (
              <button key={d.getDate()} type="button" aria-pressed={on} onClick={() => setSel(d)} aria-label={`${date(d.getTime())}: ${main ? PHASES[main.q] : m.name}, ${Math.round(m.lit * 100)}% lit`}
                className={`flex min-h-[62px] min-w-0 flex-col items-center gap-1 rounded-lg border py-1.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/25 ${on ? "border-emerald-700 bg-emerald-50" : today ? "border-slate-900 bg-white" : main ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-white hover:border-emerald-600"}`}>
                <span className={`text-xs ${today ? "font-bold text-slate-950" : "text-slate-700"}`}>{d.getDate()}</span><Moon angle={m.angle} south={south} className="h-7 w-7 sm:h-9 sm:w-9" />
              </button>
            );
          })}
        </div>
        <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm text-slate-700 sm:grid-cols-2">{cells.filter((c) => c.main).map((c) => <li key={c.main!.t} className="flex justify-between gap-3 border-b border-slate-100 py-1.5"><span className="font-semibold text-slate-900">{PHASES[c.main!.q]}</span><span className="tabular-nums">{date(c.main!.t)}, {time(c.main!.t)}</span></li>)}</ul>
      </section>
      <p className="text-xs leading-relaxed text-slate-500">Dates and times use your device’s time zone. Everything is calculated in your browser.</p>
    </div>
  );
}
