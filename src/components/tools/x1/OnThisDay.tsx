"use client";
import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, Input, Segmented, Select } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { Source } from "../live/shared";
import { A, Card, H, Note, State, useKeyed } from "./shared";

type Ev = { text: string; year?: number; pages?: { content_urls?: { desktop?: { page?: string } }; thumbnail?: { source: string }; description?: string }[] };
type Kind = "events" | "births" | "deaths" | "holidays";
const MONTHS = Array.from({ length: 12 }, (_, i) => [i + 1, new Date(2024, i, 1).toLocaleDateString("en", { month: "long" })] as const);
const https = (u?: string) => (u?.startsWith("https://") ? u : undefined);

export default function OnThisDay() {
  const [md, setMd] = useState<[number, number] | null>(null), [kind, setKind] = useState<Kind>("events"), [q, setQ] = useState(""), [n, setN] = useState(30);
  useEffect(() => { const d = new Date(); setMd([d.getMonth() + 1, d.getDate()]); }, []);
  useEffect(() => setN(30), [md, kind, q]);
  const [m, d] = md ?? [1, 1], days = new Date(2024, m, 0).getDate(), p2 = (x: number) => String(x).padStart(2, "0");
  const step = (by: number) => { const x = new Date(2024, m - 1, d + by); setMd([x.getMonth() + 1, x.getDate()]); };
  const r = useKeyed(md ? (s) => getJSON<Record<Kind, Ev[]>>(`https://en.wikipedia.org/api/rest_v1/feed/onthisday/${kind}/${p2(m)}/${p2(d)}`, s).then((j) => { if (!Array.isArray(j[kind])) throw new Error("Wikipedia sent no list for this date. Try again shortly."); return j[kind]; }) : null, md ? `${kind}${m}-${d}` : "");
  const year = new Date().getFullYear();
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[auto_minmax(0,1fr)_6rem_auto]">
        <Button variant="secondary" className="order-1 min-h-[46px] sm:order-none" onClick={() => step(-1)}><ChevronLeft className="h-4 w-4" />Previous<span className="sr-only"> day</span></Button>
        <Select label="Month" value={m} onChange={(v) => setMd([v, Math.min(d, new Date(2024, v, 0).getDate())])} options={MONTHS} />
        <Select label="Day" value={d} onChange={(v) => setMd([m, v])} options={Array.from({ length: days }, (_, i) => [i + 1, String(i + 1)] as const)} />
        <Button variant="secondary" className="order-1 min-h-[46px] sm:order-none" onClick={() => step(1)}>Next<span className="sr-only"> day</span><ChevronRight className="h-4 w-4" /></Button>
      </div>
      <div className="[&_[role=radio]]:px-1.5"><Segmented value={kind} onChange={setKind} options={[["events", "Events"], ["births", "Births"], ["deaths", "Deaths"], ["holidays", "Holidays"]]} /></div>
      <Input label="Filter by word or year" value={q} onChange={(e) => setQ(e.target.value)} placeholder="1969, footballer, Indonesia" />
      <State r={r} sk="h-[480px]">{(all) => {
        const k = q.trim().toLowerCase(), list = all.filter((e) => !k || `${e.year ?? ""} ${e.text}`.toLowerCase().includes(k));
        return (
          <div className="live-in space-y-3">
            <H>{MONTHS[m - 1][1]} {d}: {list.length} {list.length === 1 ? kind.replace(/s$/, "") : kind}</H>
            {list.length === 0 ? <Note>Nothing matches “{q}”. Clear the filter or choose another date.</Note> : (
              <ol className={`divide-y divide-slate-100 ${Card}`}>
                {list.slice(0, n).map((e, i) => { const pg = e.pages?.[0], href = https(pg?.content_urls?.desktop?.page), img = https(pg?.thumbnail?.source); return (
                  <li key={i} className="flex items-start gap-3 px-4 py-3">
                    {e.year != null && <div className="w-14 shrink-0"><p className="font-display text-lg font-bold tabular-nums text-emerald-800">{e.year < 0 ? `${-e.year} BC` : e.year}</p>{kind !== "deaths" && year > e.year && e.year > 0 && <p className="text-xs text-slate-600">{year - e.year} years</p>}</div>}
                    <div className="min-w-0 flex-1 text-[15px] leading-relaxed text-slate-800">{kind === "holidays" ? e.text.replace(/:?\s*\n+/g, ": ") : e.text}{href && <a href={href} target="_blank" rel="noopener noreferrer" className="block w-fit py-1 text-sm font-semibold text-emerald-800 underline" aria-label={`Read more: ${e.text.slice(0, 80)}`}>Read more</a>}</div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {img && <img src={img} alt="" loading="lazy" width={64} height={64} onError={(x) => { x.currentTarget.style.display = "none"; }} className="h-12 w-12 shrink-0 sm:h-16 sm:w-16 rounded-lg bg-slate-100 object-cover object-top" />}
                  </li>
                ); })}
              </ol>
            )}
            {list.length > n && <Button variant="secondary" className="w-full" onClick={() => setN(n + 40)}>Show more ({list.length - n} left)</Button>}
          </div>
        );
      }}</State>
      <Source>Text and pictures from <A href="https://en.wikipedia.org/wiki/Wikipedia:On_this_day/Today">Wikipedia</A> contributors, CC BY-SA 4.0. Pictures can have their own license; see the article.</Source>
    </div>
  );
}
