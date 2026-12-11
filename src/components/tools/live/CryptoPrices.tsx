"use client";
import React, { useEffect, useState } from "react";
import { RotateCw, Search } from "lucide-react";
import { Button, Segmented } from "@/components/ui/form";
import { getJSON, timeAgo } from "@/lib/tools/live";
import { Fade, LiveError, Skeleton, Source, useLive } from "./shared";

type Coin = { id: string; symbol: string; name: string; image: string; current_price: number; price_change_percentage_24h: number | null; market_cap: number; market_cap_rank: number; sparkline_in_7d?: { price: number[] } };
type Vs = "usd" | "idr" | "eur";

const money = (n: number, vs: Vs, compact = false) =>
  new Intl.NumberFormat("en", { style: "currency", currency: vs.toUpperCase(), notation: compact ? "compact" : "standard", maximumFractionDigits: compact ? 1 : n >= 1000 ? 0 : n >= 1 ? 2 : 6 }).format(n);

function Spark({ p, up }: { p: number[]; up: boolean }) {
  if (p.length < 2) return null;
  const lo = Math.min(...p), hi = Math.max(...p), step = Math.max(1, Math.floor(p.length / 40)), pts = p.filter((_, i) => i % step === 0);
  const d = pts.map((v, i) => `${((i / (pts.length - 1)) * 100).toFixed(1)},${(28 - ((v - lo) / (hi - lo || 1)) * 26).toFixed(1)}`).join(" ");
  return <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="h-8 w-24" aria-hidden><polyline points={d} fill="none" strokeWidth="1.6" vectorEffect="non-scaling-stroke" className={up ? "stroke-emerald-600" : "stroke-red-500"} /></svg>;
}

export default function CryptoPrices() {
  const [vs, setVs] = useState<Vs>("usd"), [q, setQ] = useState(""), [, tick] = useState(0);
  const { data, err, loading, at, reload } = useLive<Coin[]>((s) => getJSON<Coin[]>(`https://api.coingecko.com/api/v3/coins/markets?vs_currency=${vs}&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`, s), vs);
  // Refresh every 2 minutes while the tab is visible; the free API allows only a few calls a minute.
  useEffect(() => {
    const id = setInterval(() => { tick((x) => x + 1); if (document.visibilityState === "visible" && Date.now() - at > 120000) reload(); }, 5000);
    return () => clearInterval(id);
  }, [at, reload]);
  const list = (data ?? []).filter((c) => !q.trim() || `${c.name} ${c.symbol}`.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="relative min-w-0">
          <span className="sr-only">Filter coins</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter: bitcoin, sol, doge…" className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
        </label>
        <Segmented value={vs} onChange={setVs} options={[["usd", "USD"], ["idr", "IDR"], ["eur", "EUR"]]} />
      </div>
      <div className="flex items-center justify-between gap-3 text-sm text-slate-600">
        <span aria-live="polite">{loading ? "Updating prices…" : at ? `Updated ${timeAgo(at)}` : ""}</span>
        <Button variant="secondary" onClick={reload} disabled={loading}><RotateCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</Button>
      </div>
      {err && <LiveError msg={err} retry={reload} />}
      {!data && loading && <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>}
      {data && (
        <Fade key={vs}>
          {list.length === 0 ? <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">No coin in the top 50 matches “{q}”.</p> : (
            <ol className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {list.map((c) => {
                const ch = Math.round((c.price_change_percentage_24h ?? 0) * 100) / 100 || 0, up = ch >= 0;
                return (
                  <li key={c.id} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 px-3 py-3 sm:grid-cols-[2rem_minmax(0,1fr)_6rem_auto_5rem] sm:px-4">
                    <span className="text-xs tabular-nums text-slate-400">{c.market_cap_rank}</span>
                    <span className="flex min-w-0 items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={c.image} alt="" width={28} height={28} loading="lazy" className="h-7 w-7 shrink-0 rounded-full" />
                      <span className="min-w-0"><span className="block truncate font-semibold text-slate-900">{c.name}</span><span className="block text-xs uppercase text-slate-500">{c.symbol} · cap {money(c.market_cap, vs, true)}</span></span>
                    </span>
                    <span className="hidden sm:block"><Spark p={c.sparkline_in_7d?.price ?? []} up={up} /></span>
                    <span className="text-right font-semibold tabular-nums text-slate-900">{money(c.current_price, vs)}<span className={`block text-xs font-semibold sm:hidden ${up ? "text-emerald-700" : "text-red-600"}`}>{up ? "+" : ""}{ch.toFixed(2)}%</span></span>
                    <span className={`hidden rounded-lg px-2 py-1 text-right text-sm font-semibold tabular-nums sm:block ${up ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600"}`}>{up ? "+" : ""}{ch.toFixed(2)}%</span>
                  </li>
                );
              })}
            </ol>
          )}
        </Fade>
      )}
      <Source>Prices from the <a className="underline" href="https://www.coingecko.com/" target="_blank" rel="noopener">CoinGecko</a> public API. The line shows the last 7 days and the percentage the last 24 hours. Information only, not financial advice.</Source>
    </div>
  );
}
