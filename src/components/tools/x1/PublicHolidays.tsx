"use client";
import React, { useState } from "react";
import { Select } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { daysUntil, fromIso } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, H, Hero, Note, State, useKeyed, useNow } from "./shared";

type Hol = { date: string; localName: string; name: string; global: boolean; counties: string[] | null; types: string[] };
type Long = { startDate: string; endDate: string; dayCount: number; needBridgeDay: boolean; bridgeDays?: string[] };
const API = "https://date.nager.at/api/v3", day = (s: string, o: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) => fromIso(s)?.toLocaleDateString("en", o) ?? s;

export default function PublicHolidays() {
  const now = useNow(60000), thisYear = now ? new Date(now).getFullYear() : 0;
  const [cc, setCc] = useState("US"), [pick, setPick] = useState(0), year = pick || thisYear;
  const list = useKeyed((s) => getJSON<{ countryCode: string; name: string }[]>(`${API}/AvailableCountries`, s), "all");
  const next = useKeyed((s) => getJSON<Hol[]>(`${API}/NextPublicHolidays/${cc}`, s), cc);
  const r = useKeyed(year ? (s) => Promise.all([getJSON<Hol[]>(`${API}/PublicHolidays/${year}/${cc}`, s), getJSON<Long[]>(`${API}/LongWeekend/${year}/${cc}`, s)]) : null, `${cc}${year}`);
  const name = list.data?.find((c) => c.countryCode === cc)?.name ?? (cc === "US" ? "United States" : cc);
  const today = new Date(now), up = next.data?.find((h) => { const d = fromIso(h.date); return h.global && d && daysUntil(d, today) >= 0; }), left = up ? daysUntil(fromIso(up.date)!, today) : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-[minmax(0,1fr)_7rem] gap-3">
        <Select label="Country" value={cc} onChange={setCc} options={list.data?.map((c) => [c.countryCode, c.name] as const) ?? [[cc, name]]} />
        <Select label="Year" value={year} onChange={setPick} options={(thisYear ? [-1, 0, 1, 2, 3].map((n) => thisYear + n) : [0]).map((y) => [y, String(y || "")] as const)} />
      </div>
      {list.err && <Note>The country list did not load, so only {name} is shown. Reload the page to try again.</Note>}
      {up && now > 0 && <Hero label={`Next public holiday, ${name}`} value={up.name}>{day(up.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}, {left === 0 ? "today" : left === 1 ? "tomorrow" : `in ${left} days`}{up.localName !== up.name ? ` (${up.localName})` : ""}</Hero>}
      <State r={r} sk="h-96">{([hols, longs]) => (
        <div className="live-in space-y-5">
          <section>
            <H>{name} {year}: {hols.filter((h) => h.global && h.types.includes("Public")).length} nationwide holidays</H>
            {hols.length === 0 ? <Note>No holidays are listed for this year.</Note> : (
              <ul className={`divide-y divide-slate-100 ${Card}`}>
                {hols.map((h, i) => { const d = fromIso(h.date), past = !!d && daysUntil(d, today) < 0; return (
                  <li key={i} className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 px-4 py-3 text-sm ${past ? "bg-slate-50" : ""}`}>
                    <span className={`font-semibold tabular-nums ${past ? "text-slate-500" : "text-emerald-800"}`}>{day(h.date)}</span>
                    <span><span className="font-semibold text-slate-900">{h.name}</span>{h.localName !== h.name && <span className="block text-slate-600">{h.localName}</span>}
                      {!h.global && <span className="block text-xs text-slate-600">Only in {h.counties?.length ? h.counties.map((c) => c.replace(/^[A-Z]{2}-/, "")).join(", ") : "some regions"}</span>}
                      {!h.types.includes("Public") && <span className="block text-xs text-slate-600">{h.types.join(", ")}, not a general day off</span>}</span>
                  </li>
                ); })}
              </ul>
            )}
          </section>
          {longs.length > 0 && (
            <section>
              <H>Long weekends in {year}</H>
              <ul className="grid gap-2 sm:grid-cols-2">
                {longs.map((l) => (
                  <li key={l.startDate} className="rounded-xl border border-slate-200 bg-white p-3 text-sm"><span className="font-semibold text-slate-900">{l.dayCount} days</span> <span className="text-slate-600">{day(l.startDate)} to {day(l.endDate)}</span>{l.needBridgeDay && <span className="mt-1 block text-emerald-800">Take {l.bridgeDays?.length ? l.bridgeDays.map((b) => day(b)).join(", ") : "one bridge day"} off</span>}</li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}</State>
      <Source>Data from <A href="https://date.nager.at/">Nager.Date</A>, a community-maintained list. Governments can add or move holidays late, so check an official calendar before you book.</Source>
    </div>
  );
}
