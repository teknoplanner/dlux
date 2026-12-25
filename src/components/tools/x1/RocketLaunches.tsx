"use client";
import React, { useState } from "react";
import { Input } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { countdown } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, H, Hero, Note, State, useKeyed, useNow } from "./shared";

type L = { id: string; name: string; status: { abbrev: string; name: string }; net: string; net_precision: { id: number } | null; lsp_name: string; mission: string | null; mission_type: string | null; pad: string; location: string };
const KEY = "rocket-launches", TTL = 15 * 60000;
const STATUS: Record<string, [string, string]> = { Go: ["Go", "bg-emerald-100 text-emerald-900"], TBC: ["To be confirmed", "bg-amber-100 text-amber-950"], TBD: ["Date not fixed", "bg-slate-200 text-slate-800"], Hold: ["On hold", "bg-orange-100 text-orange-900"], "In Flight": ["In flight", "bg-sky-100 text-sky-900"] };

// The service allows about 15 requests an hour per visitor, so one answer is reused for 15 minutes.
async function load(s: AbortSignal): Promise<{ at: number; list: L[] }> {
  let old: { at: number; list: L[] } | null = null;
  try { old = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { /* storage blocked or broken: fetch */ }
  if (old && Date.now() - old.at < TTL) return old;
  try {
    const d = await getJSON<{ results: L[] }>("https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=40&mode=list&hide_recent_previous=true", s);
    if (!Array.isArray(d.results)) throw new Error("The launch service sent no list. Try again shortly.");
    const fresh = { at: Date.now(), list: d.results };
    try { sessionStorage.setItem(KEY, JSON.stringify(fresh)); } catch { /* storage full or blocked */ }
    return fresh;
  } catch (e) { if (old && !s.aborted) return old; throw e; }
}
// Precision ids: 0 second, 1 minute, 2 hour, 3 and 4 half day, 5 day, 6 week, 7 month, then quarters and years.
function when(l: L) {
  const d = new Date(l.net), p = l.net_precision?.id ?? 1;
  if (p <= 2) return d.toLocaleString("en", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  if (p <= 5) return `${d.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })}, time not set`;
  if (p === 6) return `Week of ${d.toLocaleDateString("en", { month: "short", day: "numeric" })}`;
  return `Not before ${d.toLocaleDateString("en", { month: "long", year: "numeric" })}`;
}
const Badge = ({ l }: { l: L }) => { const [t, c] = STATUS[l.status.abbrev] ?? [l.status.name, "bg-slate-200 text-slate-800"]; return <span className={`inline-block rounded-lg px-2.5 py-1 text-xs font-semibold ${c}`}>{t}</span>; };

export default function RocketLaunches() {
  const [q, setQ] = useState(""), now = useNow(), r = useKeyed(load, "ll");
  return (
    <div className="space-y-5">
      <State r={r} sk="h-[560px]">{({ at, list }) => {
        const k = q.trim().toLowerCase(), up = list.filter((l) => Date.parse(l.net) > now - 36e5), hit = up.filter((l) => !k || `${l.name} ${l.lsp_name} ${l.location} ${l.mission_type ?? ""}`.toLowerCase().includes(k)), next = hit.find((l) => Date.parse(l.net) > now && (l.net_precision?.id ?? 1) <= 2);
        return (
          <div className="live-in space-y-5">
            {next && now > 0 && <div aria-live="off"><Hero label={`Next launch${k ? " in this list" : ""}: ${next.name.replace(" | ", ", ")}`} value={countdown(Date.parse(next.net) - now)}>{when(next)} in your time zone, by {next.lsp_name} from {next.location}. {next.status.abbrev === "Go" ? "The time is confirmed, but launches often slip." : "The time is not final yet."}</Hero></div>}
            <Input label="Filter" value={q} onChange={(e) => setQ(e.target.value)} placeholder="SpaceX, Starlink, Florida, crew" />
            <section>
              <H>{hit.length} upcoming launches</H>
              {hit.length === 0 ? <Note>{q ? `None of the next ${up.length} launches match “${q}”.` : "No upcoming launches are listed right now."}</Note> : (
                <ol className={`divide-y divide-slate-100 ${Card}`}>{hit.map((l) => { const [rocket, mission] = l.name.split(" | "); return (
                  <li key={l.id} className="grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[11rem_minmax(0,1fr)_auto]">
                    <p className="text-sm font-semibold tabular-nums text-emerald-900">{when(l)}</p>
                    <div className="min-w-0 text-sm text-slate-600"><p className="break-words text-base font-semibold text-slate-900">{mission ?? l.mission ?? rocket}</p><p>{rocket}, {l.lsp_name}</p><p>{l.pad}, {l.location}</p>{l.mission_type && l.mission_type !== "Unknown" && <p>{l.mission_type}</p>}</div>
                    <p className="sm:text-right"><Badge l={l} /></p>
                  </li>
                ); })}</ol>
              )}
            </section>
            <p className="text-sm text-slate-600">List loaded {new Date(at).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}. It is kept for 15 minutes to respect the limits of the free service.</p>
          </div>
        );
      }}</State>
      <Source>Schedule from <A href="https://thespacedevs.com/llapi">Launch Library 2</A> by The Space Devs. All times are shown in the time zone of your device.</Source>
    </div>
  );
}
