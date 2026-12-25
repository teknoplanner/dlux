"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Pause, Play } from "lucide-react";
import { Input, Select, Slider } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { Source } from "../live/shared";
import { A, Card, Chips, Note, State, useKeyed } from "./shared";

type St = { stationuuid: string; name: string; url_resolved: string; tags: string; country: string; countrycode: string; codec: string; bitrate: number; hls: number };
const GENRES = ["All", "Pop", "Rock", "Jazz", "Classical", "News", "Electronic", "Lofi", "Country", "Hip hop", "Oldies", "Reggae", "Talk", "Islamic", "Christian", "Dangdut"];
// Public mirrors of the same directory: use the next one when a mirror is down.
async function radio<T>(path: string, s?: AbortSignal): Promise<T> {
  let last: unknown;
  for (const h of ["de1", "fi1", "all"]) try { return await getJSON<T>(`https://${h}.api.radio-browser.info/json/${path}`, s); } catch (e) { if (s?.aborted) throw e; last = e; }
  throw last;
}

export default function InternetRadio() {
  const [q, setQ] = useState(""), [name, setName] = useState(""), [cc, setCc] = useState("-"), [genre, setGenre] = useState("All");
  const [cur, setCur] = useState<St | null>(null), [st, setSt] = useState<"idle" | "loading" | "playing" | "error">("idle"), [vol, setVol] = useState(80);
  const audio = useRef<HTMLAudioElement | null>(null), timer = useRef<ReturnType<typeof setTimeout>>();
  const region = useMemo(() => new Intl.DisplayNames(["en"], { type: "region" }), []);
  useEffect(() => { const t = setTimeout(() => setName(q.trim()), 400); return () => clearTimeout(t); }, [q]);
  const countries = useKeyed((s) => radio<{ iso_3166_1: string; stationcount: number }[]>("countries?hidebroken=true", s), "c");
  const r = useKeyed((s) => radio<St[]>(`stations/search?limit=80&hidebroken=true&is_https=true&order=clickcount&reverse=true${name ? `&name=${encodeURIComponent(name)}` : ""}${cc !== "-" ? `&countrycode=${cc}` : ""}${genre !== "All" ? `&tag=${encodeURIComponent(genre.toLowerCase())}` : ""}`, s)
    .then((d) => d.filter((x) => /^https:\/\//.test(x.url_resolved) && !x.hls && x.name.trim()).filter((x, i, a) => a.findIndex((y) => y.url_resolved === x.url_resolved) === i).slice(0, 40)), `${name}|${cc}|${genre}`);

  const stop = () => { clearTimeout(timer.current); const a = audio.current; audio.current = null; if (a) { a.onplaying = a.onerror = a.onwaiting = a.onpause = a.onended = null; a.pause(); a.removeAttribute("src"); a.load(); } setSt("idle"); };
  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (audio.current) audio.current.volume = vol / 100; }, [vol]);
  const play = (x: St) => {
    stop(); setCur(x); setSt("loading");
    const a = new Audio(x.url_resolved), fail = () => { if (audio.current === a) { stop(); setSt("error"); } };
    audio.current = a; a.volume = vol / 100;
    a.onplaying = () => { clearTimeout(timer.current); setSt("playing"); };
    a.onwaiting = () => { setSt("loading"); clearTimeout(timer.current); timer.current = setTimeout(fail, 20000); };
    a.onerror = fail; a.onended = fail;
    a.onpause = () => { if (audio.current === a) stop(); };
    timer.current = setTimeout(fail, 20000);
    a.play().catch(fail);
    // The directory asks players to report a play so popular stations rank higher.
    getJSON(`https://de1.api.radio-browser.info/json/url/${encodeURIComponent(x.stationuuid)}`).catch(() => {});
  };
  const cName = (c: string) => { try { return region.of(c) ?? c; } catch { return c; } };
  const copts = [["-", "All countries"] as const, ...(countries.data ?? []).filter((c) => /^[A-Z]{2}$/.test(c.iso_3166_1)).map((c) => [c.iso_3166_1, cName(c.iso_3166_1)] as const).sort((a, b) => a[1].localeCompare(b[1]))];
  const on = st === "playing" || st === "loading";

  return (
    <div className="space-y-5">
      <section className="space-y-4 rounded-2xl bg-slate-900 p-5 text-white">
        <div className="flex items-center gap-4">
          <button type="button" disabled={!cur && !r.data?.length} onClick={() => (on ? stop() : cur ? play(cur) : r.data?.[0] && play(r.data[0]))} aria-label={on ? "Stop" : "Play"} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-emerald-600 transition-colors hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/70 disabled:opacity-50">
            {st === "loading" ? <Loader2 className="h-6 w-6 animate-spin motion-reduce:animate-none" /> : on ? <Pause className="h-6 w-6" /> : <Play className="ml-0.5 h-6 w-6" />}
          </button>
          <div className="min-w-0 flex-1" aria-live="polite">
            <p className="break-words font-display text-xl font-bold sm:text-2xl">{cur?.name.trim() ?? "Pick a station"}</p>
            <p className="text-sm text-slate-300">{st === "loading" ? "Connecting…" : st === "playing" ? `Live${cur?.countrycode ? `, ${cName(cur.countrycode)}` : ""}` : st === "error" ? "This station is not answering. It may be off air or blocked in your country. Try another one." : cur ? "Stopped" : "Press play for the first station in the list."}</p>
          </div>
        </div>
        <div className="rounded-xl bg-white px-4 py-2"><Slider label="Volume" value={vol} onChange={setVol} min={0} max={100} format={(v) => `${v}%`} /></div>
      </section>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Station name" value={q} onChange={(e) => setQ(e.target.value)} placeholder="BBC, KEXP, Capital" />
        <Select label="Country" value={cc} onChange={setCc} options={copts} />
      </div>
      <Chips items={GENRES} active={genre} onPick={setGenre} />
      <State r={r} sk="h-96">{(list) => list.length === 0 ? <Note>No station with a secure stream matches. Try a shorter name, another genre or all countries.</Note> : (
        <ul className={`live-in divide-y divide-slate-100 ${Card}`}>
          {list.map((x) => { const me = cur?.stationuuid === x.stationuuid, live = me && on; return (
            <li key={x.stationuuid}>
              <button type="button" onClick={() => (live ? stop() : play(x))} aria-pressed={live} className={`grid min-h-[60px] w-full grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-3 px-3 py-2.5 text-left transition-colors hover:bg-emerald-50 focus:outline-none focus-visible:bg-emerald-100 sm:px-4 ${me ? "bg-emerald-50" : ""}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full ${live ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-700"}`}>{live ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="ml-0.5 h-4 w-4" aria-hidden />}</span>
                <span className="min-w-0"><span className="block truncate font-semibold text-slate-900">{x.name.trim()}</span><span className="block truncate text-xs text-slate-600">{[x.countrycode && cName(x.countrycode), x.bitrate > 0 && `${x.bitrate} kbps`, x.tags.split(",").slice(0, 3).join(", ")].filter(Boolean).join(" · ")}</span></span>
              </button>
            </li>
          ); })}
        </ul>
      )}</State>
      <Source>Station list from the community directory <A href="https://www.radio-browser.info/">Radio Browser</A>. Your search goes there, and audio comes straight from the station. Streams use mobile data: about 60 MB an hour at 128 kbps.</Source>
    </div>
  );
}
