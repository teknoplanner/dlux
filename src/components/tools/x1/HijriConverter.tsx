"use client";
import React, { useEffect, useState } from "react";
import { Button, Input, Select } from "@/components/ui/form";
import { HIJRI_EVENTS, HIJRI_MONTHS, fromHijri, fromIso, hijriText, isoDay, toHijri } from "@/lib/tools/x1";
import { Card, H, Hero } from "./shared";

const long = (d: Date) => d.toLocaleDateString("en", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
const MIN = "1882-11-12", MAX = "2174-11-25";

export default function HijriConverter() {
  const [g, setG] = useState(""), [yr, setYr] = useState("");
  const set = (d: Date | null) => { if (d) { setG(isoDay(d)); setYr(String(toHijri(d).y)); } };
  useEffect(() => set(new Date()), []);
  const d = g >= MIN && g <= MAX ? fromIso(g) : null, h = d && toHijri(d);
  const go = (y: number, m: number, day: number) => set(fromHijri({ y, m, d: day }) ?? fromHijri({ y, m, d: 29 }));
  const y = parseInt(yr), badYear = !(y >= 1300 && y <= 1600);
  const first = h && fromHijri({ y: h.y, m: h.m, d: 1 }), len = h && fromHijri({ y: h.y, m: h.m, d: 30 }) ? 30 : 29;

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <legend className="px-1 font-semibold text-slate-900">Gregorian date</legend>
          <Input label="Date" type="date" min={MIN} max={MAX} value={g} onChange={(e) => { const v = fromIso(e.target.value); setG(e.target.value); if (v && e.target.value >= MIN && e.target.value <= MAX) setYr(String(toHijri(v).y)); }} />
          <Button variant="secondary" onClick={() => set(new Date())}>Today</Button>
        </fieldset>
        <fieldset className="space-y-3 rounded-2xl border border-slate-200 p-4">
          <legend className="px-1 font-semibold text-slate-900">Hijri date</legend>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Day" value={h?.d ?? 1} onChange={(v) => h && go(h.y, h.m, v)} options={Array.from({ length: len }, (_, i) => [i + 1, String(i + 1)] as const)} />
            <Input label="Year (AH)" type="number" min={1300} max={1600} value={yr} aria-invalid={badYear} onChange={(e) => { setYr(e.target.value); const v = parseInt(e.target.value); if (v >= 1300 && v <= 1600) go(v, h?.m ?? 1, h?.d ?? 1); }} />
          </div>
          <Select label="Month" value={h?.m ?? 1} onChange={(v) => h && go(h.y, v, h.d)} options={HIJRI_MONTHS.map((m, i) => [i + 1, `${i + 1}. ${m}`] as const)} />
        </fieldset>
      </div>
      <div aria-live="polite">
        {!g ? <div className="h-32" /> : !d || !h ? <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Choose a date between November 1882 and November 2174 (1300 to 1600 AH).</p> : (
          <div className="space-y-5">
            <Hero label={long(d)} value={hijriText(h)}>{badYear ? "Type a Hijri year between 1300 and 1600." : "Umm al-Qura calendar. The Hijri day begins at sunset on the evening before."}</Hero>
            {first && (
              <section>
                <H>{HIJRI_MONTHS[h.m - 1]} {h.y} ({len} days)</H>
                <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-600">
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((w) => <span key={w} className="py-1 font-semibold">{w}</span>)}
                  {Array.from({ length: first.getDay() }, (_, i) => <span key={`x${i}`} />)}
                  {Array.from({ length: len }, (_, i) => { const x = new Date(first.getFullYear(), first.getMonth(), first.getDate() + i), on = i + 1 === h.d; return (
                    <button key={i} type="button" aria-pressed={on} aria-label={`${i + 1} ${HIJRI_MONTHS[h.m - 1]}, ${long(x)}`} onClick={() => set(x)} className={`min-h-[48px] rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${on ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white hover:border-emerald-600"}`}><span className={`block text-base font-bold tabular-nums ${on ? "" : "text-slate-900"}`}>{i + 1}</span><span className="block whitespace-nowrap text-[11px]">{x.toLocaleDateString("en", x.getDate() === 1 || i === 0 ? { day: "numeric", month: "short" } : { day: "numeric" })}</span></button>
                  ); })}
                </div>
              </section>
            )}
            <section>
              <H>Important dates in {h.y} AH</H>
              <ul className={`divide-y divide-slate-100 ${Card}`}>
                {HIJRI_EVENTS.map(([name, m, day]) => { const x = fromHijri({ y: h.y, m, d: day }); return x && <li key={name} className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 py-2.5 text-sm"><span className="font-semibold text-slate-900">{name}</span><span className="text-slate-600">{x.toLocaleDateString("en", { weekday: "short", year: "numeric", month: "short", day: "numeric" })}</span></li>; })}
              </ul>
            </section>
            <p className="text-sm text-slate-600">Dates announced after a local moon sighting can be a day earlier or later. Everything on this page is worked out on your device.</p>
          </div>
        )}
      </div>
    </div>
  );
}
