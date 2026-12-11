"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, LocateFixed, MapPin, Moon, RotateCw, Search, Sun } from "lucide-react";
import { Button } from "@/components/ui/form";
import { friendly, getJSON, type Sky } from "@/lib/tools/live";

// Fetch state for one request; reruns when key changes, aborts stale requests.
export function useLive<T>(load: ((s: AbortSignal) => Promise<T>) | null, key: string) {
  const [data, setData] = useState<T | null>(null), [err, setErr] = useState(""), [loading, setLoading] = useState(false), [at, setAt] = useState(0);
  const [n, setN] = useState(0);
  const fn = useRef(load); fn.current = load;
  useEffect(() => {
    if (!fn.current) return;
    const c = new AbortController();
    setLoading(true); setErr("");
    fn.current(c.signal)
      .then((d) => { setData(d); setAt(Date.now()); })
      .catch((e) => { if ((e as Error).name !== "AbortError") setErr(friendly(e)); })
      .finally(() => { if (!c.signal.aborted) setLoading(false); });
    return () => c.abort();
  }, [key, n]);
  return { data, err, loading, at, reload: useCallback(() => setN((x) => x + 1), []) };
}

export const Skeleton: React.FC<{ className?: string }> = ({ className = "h-24" }) => <div className={`animate-pulse rounded-xl bg-slate-100 ${className}`} />;

export const LiveError: React.FC<{ msg: string; retry: () => void }> = ({ msg, retry }) => (
  <div role="alert" className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-sm text-red-800">{msg}</p>
    <Button variant="secondary" onClick={retry}><RotateCw className="h-4 w-4" />Try again</Button>
  </div>
);

export const Source: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="text-xs leading-relaxed text-slate-500">{children}</p>;

export const Fade: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => <div className={`live-in ${className}`}>{children}</div>;

const SKY: Record<Sky, React.ComponentType<{ className?: string }>> = { clear: Sun, partly: CloudSun, cloudy: Cloud, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, snow: CloudSnow, storm: CloudLightning };
export const SkyIcon: React.FC<{ sky: Sky; night?: boolean; className?: string }> = ({ sky, night, className }) => {
  const I = night && sky === "clear" ? Moon : SKY[sky];
  return <I className={className} aria-hidden />;
};

export type Place = { name: string; lat: number; lon: number };
const DEFAULT: Place = { name: "Jakarta, Indonesia", lat: -6.2088, lon: 106.8456 };
type Geo = { results?: { name: string; latitude: number; longitude: number; country?: string; admin1?: string }[] };

// City search (Open-Meteo geocoding) plus device location. Remembers the last place.
export function usePlace() {
  const [place, setPlace] = useState<Place | null>(null);
  useEffect(() => { try { setPlace(JSON.parse(localStorage.getItem("live-place") || "null") || DEFAULT); } catch { setPlace(DEFAULT); } }, []);
  const pick = (p: Place) => { setPlace(p); localStorage.setItem("live-place", JSON.stringify(p)); };
  return [place, pick] as const;
}

export function PlacePicker({ place, onPick }: { place: Place | null; onPick: (p: Place) => void }) {
  const [q, setQ] = useState(""), [list, setList] = useState<Place[]>([]), [msg, setMsg] = useState(""), [locating, setLocating] = useState(false);
  useEffect(() => {
    if (q.trim().length < 2) { setList([]); setMsg(""); return; }
    const c = new AbortController();
    const t = setTimeout(() => {
      getJSON<Geo>(`https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&name=${encodeURIComponent(q.trim())}`, c.signal)
        .then((d) => { const r = (d.results ?? []).map((x) => ({ name: [x.name, x.admin1 !== x.name ? x.admin1 : "", x.country].filter(Boolean).join(", "), lat: x.latitude, lon: x.longitude })).filter((p, i, all) => all.findIndex((o) => o.name === p.name) === i); setList(r); setMsg(r.length ? "" : "No place found. Try another spelling."); })
        .catch((e) => { if ((e as Error).name !== "AbortError") setMsg(friendly(e)); });
    }, 300);
    return () => { clearTimeout(t); c.abort(); };
  }, [q]);
  const locate = () => {
    if (!navigator.geolocation) { setMsg("This browser cannot share your location."); return; }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setLocating(false); onPick({ name: "Your location", lat: +p.coords.latitude.toFixed(3), lon: +p.coords.longitude.toFixed(3) }); },
      () => { setLocating(false); setMsg("Location is blocked. Search for your city instead."); },
      { timeout: 10000, maximumAge: 600000 },
    );
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Search a city</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a city" className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
        </label>
        <Button variant="secondary" onClick={locate} disabled={locating} aria-label="Use my location"><LocateFixed className="h-4 w-4" /><span className="hidden sm:inline">{locating ? "Locating…" : "My location"}</span></Button>
      </div>
      {list.length > 0 && (
        <ul className="live-in overflow-hidden rounded-xl border border-slate-200 bg-white">
          {list.map((p) => (
            <li key={`${p.lat},${p.lon}`}>
              <button type="button" onClick={() => { onPick(p); setQ(""); }} className="flex min-h-[44px] w-full items-center gap-2 px-3.5 text-left text-sm text-slate-800 transition-colors hover:bg-emerald-50 focus:bg-emerald-50 focus:outline-none">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden /><span className="truncate">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {msg && <p className="text-sm text-slate-600">{msg}</p>}
      {place && <p className="flex items-center gap-1.5 text-sm text-slate-600"><MapPin className="h-4 w-4 text-emerald-700" aria-hidden />Showing <strong className="font-semibold text-slate-900">{place.name}</strong></p>}
    </div>
  );
}
