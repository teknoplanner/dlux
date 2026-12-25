"use client";
import React, { useState } from "react";
import { Segmented, Select } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { PRAYERS, countdown, isoDay, nextPrayer } from "@/lib/tools/x1";
import { PlacePicker, Source, usePlace } from "../live/shared";
import { A, Card, H, Hero, State, useKeyed, useNow } from "./shared";

type Day = { timings: Record<string, string>; date: { hijri: { day: string; year: string; month: { number: number; en: string } } }; meta: { timezone: string; method: { name: string } } };
const METHODS = [["auto", "Automatic (nearest authority)"], ["3", "Muslim World League"], ["2", "ISNA, North America"], ["4", "Umm Al-Qura, Makkah"], ["5", "Egyptian Survey Authority"], ["1", "Karachi University"], ["20", "Kemenag, Indonesia"], ["17", "JAKIM, Malaysia"], ["11", "MUIS, Singapore"], ["13", "Diyanet, Turkey"], ["8", "Gulf Region"], ["16", "Dubai"], ["9", "Kuwait"], ["10", "Qatar"], ["23", "Jordan"], ["21", "Morocco"], ["19", "Algeria"], ["18", "Tunisia"], ["12", "France (UOIF)"], ["14", "Russia"], ["15", "Moonsighting Committee"], ["7", "Tehran University"], ["0", "Shia Ithna-Ashari, Qum"]] as const;
const dmy = (d: Date) => isoDay(d).split("-").reverse().join("-");
// The API gives wall-clock time at the place, so read it from the text and not through the visitor's own zone.
const clock = (iso: string) => new Date(2000, 0, 1, +iso.slice(11, 13), +iso.slice(14, 16)).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const date = (iso: string, o: Intl.DateTimeFormatOptions) => new Date(`${iso.slice(0, 10)}T12:00`).toLocaleDateString("en", o);

export default function PrayerTimes() {
  const [place, pick] = usePlace(), [method, setMethod] = useState<string>("auto"), [school, setSchool] = useState<"0" | "1">("0"), [month, setMonth] = useState<"0" | "1">("0");
  const now = useNow();
  const r = useKeyed<Day[]>(place ? async (s) => {
    const n = new Date(), from = new Date(n.getFullYear(), n.getMonth(), 0), to = new Date(n.getFullYear(), n.getMonth() + 2, 1);
    const d = await getJSON<{ data: Day[] }>(`https://api.aladhan.com/v1/calendar/from/${dmy(from)}/to/${dmy(to)}?latitude=${place.lat}&longitude=${place.lon}&school=${school}${method === "auto" ? "" : `&method=${method}`}&iso8601=true`, s);
    if (!Array.isArray(d.data) || !d.data[0]?.timings?.Fajr) throw new Error("No prayer times came back for this place. Try another city.");
    return d.data;
  } : null, place ? `${place.lat},${place.lon},${method},${school}` : "");

  return (
    <div className="space-y-5">
      <PlacePicker place={place} onPick={pick} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="Calculation method" value={method} onChange={setMethod} options={METHODS} />
        <Segmented label="Asr" value={school} onChange={setSchool} options={[["0", "Standard"], ["1", "Hanafi (later)"]]} />
      </div>
      <State r={r} sk="h-96">{(days) => {
        const next = nextPrayer(days, now), tz = days[0].meta.timezone, today = now ? new Date(now).toLocaleDateString("en-CA", { timeZone: tz }) : "";
        const t = days.find((d) => d.timings.Dhuhr.startsWith(today)) ?? days[1];
        const base = new Date(), ym = isoDay(new Date(base.getFullYear(), base.getMonth() + +month, 1)).slice(0, 7), rows = days.filter((d) => d.timings.Dhuhr.startsWith(ym));
        return (
          <div className="live-in space-y-5">
            {next && now > 0 && <div aria-live="off"><Hero label={`${next.name} at ${place?.name} in`} value={countdown(next.at - now)}>{next.name} is at {new Date(next.at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit", timeZone: tz })} local time ({tz.replace(/_/g, " ")}). {date(t.timings.Dhuhr, { weekday: "long", month: "long", day: "numeric" })}, {+t.date.hijri.day} {t.date.hijri.month.en} {t.date.hijri.year} AH.</Hero></div>}
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {PRAYERS.map((p) => { const on = next?.name === p && next.at === Date.parse(t.timings[p]); return (
                <li key={p} className={`rounded-xl border p-3 ${on ? "border-emerald-600 bg-emerald-50" : "border-slate-200 bg-white"}`}><p className="text-sm text-slate-600">{p}{on ? " (next)" : ""}</p><p className="font-display text-xl font-bold tabular-nums text-slate-900">{clock(t.timings[p])}</p></li>
              ); })}
            </ul>
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2"><H>Timetable for {date(`${ym}-15`, { month: "long", year: "numeric" })}</H><Segmented value={month} onChange={setMonth} options={[["0", "This month"], ["1", "Next month"]]} /></div>
              <div tabIndex={0} role="region" aria-label="Monthly prayer times" className={`max-h-[460px] overflow-auto ${Card.replace("overflow-hidden", "")}`}>
                <table className="w-full min-w-[620px] text-sm tabular-nums">
                  <thead className="sticky top-0 bg-slate-100 text-left text-slate-700"><tr><th className="px-3 py-2.5">Date</th><th className="px-2">Hijri</th>{PRAYERS.map((p) => <th key={p} className="px-2">{p}</th>)}</tr></thead>
                  <tbody>{rows.map((d) => { const iso = d.timings.Dhuhr.slice(0, 10); return (
                    <tr key={iso} className={`border-t border-slate-100 ${iso === today ? "bg-emerald-50 font-semibold" : ""}`}><td className="whitespace-nowrap px-3 py-2 text-slate-900">{date(iso, { weekday: "short", day: "numeric" })}</td><td className="whitespace-nowrap px-2 text-slate-600">{+d.date.hijri.day}/{d.date.hijri.month.number}</td>{PRAYERS.map((p) => <td key={p} className="whitespace-nowrap px-2 text-slate-800">{clock(d.timings[p])}</td>)}</tr>
                  ); })}</tbody>
                </table>
              </div>
            </section>
            <p className="text-sm text-slate-600">Method: {days[0].meta.method.name}. Your mosque may add a few minutes of margin, so follow its timetable when the two differ.</p>
          </div>
        );
      }}</State>
      <Source>Times from the <A href="https://aladhan.com/prayer-times-api">AlAdhan API</A>. The coordinates of the place you choose are sent to it. City search by Open-Meteo.</Source>
    </div>
  );
}
