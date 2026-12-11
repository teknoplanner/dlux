"use client";
import React, { useEffect, useState } from "react";
import { ExternalLink, LocateFixed, Search, Waves } from "lucide-react";
import { Button, Segmented, Select, Stat } from "@/components/ui/form";
import { distanceKm, getJSON, magBand, timeAgo } from "@/lib/tools/live";
import { Fade, LiveError, Skeleton, Source, useLive } from "./shared";

type Q = { id: string; properties: { mag: number | null; place: string | null; time: number; url: string; tsunami: number; felt: number | null }; geometry: { coordinates: [number, number, number] } };
const FEEDS = [["4.5_day", "M4.5+ past day"], ["2.5_day", "M2.5+ past day"], ["4.5_week", "M4.5+ past week"], ["significant_month", "Significant, past 30 days"]] as const;
type Feed = (typeof FEEDS)[number][0];

export default function EarthquakeTracker() {
  const [feed, setFeed] = useState<Feed>("4.5_week"), [q, setQ] = useState(""), [sort, setSort] = useState<"new" | "big" | "near">("new");
  const [me, setMe] = useState<[number, number] | null>(null), [geoMsg, setGeoMsg] = useState(""), [, tick] = useState(0);
  const { data, err, loading, reload } = useLive<Q[]>((s) => getJSON<{ features: Q[] }>(`https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${feed}.geojson`, s).then((d) => d.features), feed);
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 30000); return () => clearInterval(id); }, []);
  const locate = () => navigator.geolocation?.getCurrentPosition(
    (p) => { setMe([p.coords.latitude, p.coords.longitude]); setSort("near"); setGeoMsg(""); },
    () => setGeoMsg("Location is blocked, so distances cannot be shown."),
    { timeout: 10000, maximumAge: 600000 },
  );

  const dist = (e: Q) => (me ? distanceKm(me[0], me[1], e.geometry.coordinates[1], e.geometry.coordinates[0]) : 0);
  const list = (data ?? [])
    .filter((e) => !q.trim() || (e.properties.place ?? "").toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => sort === "big" ? (b.properties.mag ?? 0) - (a.properties.mag ?? 0) : sort === "near" && me ? dist(a) - dist(b) : b.properties.time - a.properties.time);
  const strongest = list.reduce<Q | null>((m, e) => (!m || (e.properties.mag ?? 0) > (m.properties.mag ?? 0) ? e : m), null);
  const shown = list.slice(0, 60);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Select label="Earthquakes" value={feed} onChange={setFeed} options={FEEDS} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-slate-800">Filter by place</span>
          <span className="relative block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Indonesia, Japan, Chile…" className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
          </span>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Segmented value={sort} onChange={(v) => (v === "near" && !me ? locate() : setSort(v))} options={[["new", "Newest"], ["big", "Strongest"], ["near", "Nearest"]]} />
        {!me && <Button variant="secondary" onClick={locate}><LocateFixed className="h-4 w-4" />Distance from me</Button>}
      </div>
      {geoMsg && <p className="text-sm text-slate-600">{geoMsg}</p>}

      <div aria-live="polite" className="space-y-4">
        {err && <LiveError msg={err} retry={reload} />}
        {!data && loading && <><Skeleton className="h-24" />{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16" />)}</>}
        {data && (
          <Fade key={feed} className={`space-y-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
            <div className="grid grid-cols-2 gap-3">
              <Stat label="Earthquakes found" value={list.length} />
              <Stat label="Strongest" value={strongest ? `M${strongest.properties.mag?.toFixed(1)}` : "None"} strong />
            </div>
            {shown.length === 0 ? <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No earthquakes match. Try a wider time range or clear the filter.</p> : (
              <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
                {shown.map((e) => {
                  const m = e.properties.mag ?? 0, depth = e.geometry.coordinates[2];
                  return (
                    <li key={e.id}>
                      <a href={e.properties.url} target="_blank" rel="noopener" className="grid min-h-[64px] grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:bg-emerald-50 sm:px-4">
                        <span className={`flex h-11 w-12 items-center justify-center rounded-xl font-display text-lg font-bold tabular-nums ${magBand(m)}`}>{m.toFixed(1)}</span>
                        <span className="min-w-0">
                          <span className="block line-clamp-2 font-semibold leading-snug text-slate-900">{e.properties.place ?? "Unknown location"}</span>
                          <span className="block text-xs text-slate-500">
                            {timeAgo(e.properties.time)} · depth {Math.round(depth)} km{me ? ` · ${Math.round(dist(e)).toLocaleString("en")} km from you` : ""}
                            {e.properties.tsunami ? <span className="ml-1.5 inline-flex items-center gap-1 font-semibold text-sky-700"><Waves className="h-3 w-3" aria-hidden />tsunami bulletin</span> : null}
                          </span>
                        </span>
                        <ExternalLink className="h-4 w-4 text-slate-400" aria-label="Open details on USGS" />
                      </a>
                    </li>
                  );
                })}
              </ol>
            )}
            {list.length > shown.length && <p className="text-sm text-slate-600">Showing the first {shown.length} of {list.length}. Use the filter to narrow it down.</p>}
          </Fade>
        )}
      </div>
      <Source>Data from the <a className="underline" href="https://earthquake.usgs.gov/earthquakes/feed/" target="_blank" rel="noopener">USGS Earthquake Hazards Program</a>, refreshed every few minutes. A tsunami bulletin flag means one was issued, not that a tsunami happened. For warnings in Indonesia, follow BMKG.</Source>
    </div>
  );
}
