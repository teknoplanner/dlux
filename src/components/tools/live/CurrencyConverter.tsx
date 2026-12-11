"use client";
import React, { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";
import { Button, Input, Select } from "@/components/ui/form";
import { convert, getJSON } from "@/lib/tools/live";
import { Fade, LiveError, Skeleton, Source, useLive } from "./shared";

type R = { result: string; time_last_update_unix: number; rates: Record<string, number> };
const POPULAR = ["USD", "EUR", "IDR", "GBP", "JPY", "SGD", "MYR", "AUD", "CNY", "KRW", "SAR", "INR", "THB", "PHP"];

const fmt = (n: number, cur: string) => {
  if (!isFinite(n)) return "n/a";
  const digits = Math.abs(n) >= 100000 ? 0 : Math.abs(n) >= 100 ? 2 : Math.abs(n) >= 1 ? 4 : 6;
  try { return new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: digits, minimumFractionDigits: Math.min(2, digits) }).format(n); }
  catch { return `${n.toLocaleString("en", { maximumFractionDigits: digits })} ${cur}`; }
};

export default function CurrencyConverter() {
  const { data, err, loading, reload } = useLive<R>((s) => getJSON<R>("https://open.er-api.com/v6/latest/USD", s), "usd");
  const [amount, setAmount] = useState("100"), [from, setFrom] = useState("USD"), [to, setTo] = useState("IDR");
  const names = useMemo(() => { try { return new Intl.DisplayNames(["en"], { type: "currency" }); } catch { return null; } }, []);
  const codes = useMemo(() => {
    const all = Object.keys(data?.rates ?? {}).sort();
    return [...POPULAR.filter((c) => all.includes(c)), ...all.filter((c) => !POPULAR.includes(c))];
  }, [data]);
  const opts = codes.map((c) => [c, `${c}  ${names?.of(c) ?? ""}`.trim()] as const);
  const a = parseFloat(amount.replace(/,/g, "")) || 0;
  const rates = data?.rates ?? {};
  const out = convert(a, from, to, rates);

  return (
    <div className="space-y-5" aria-live="polite">
      {err && <LiveError msg={err} retry={reload} />}
      {!data && loading && <Skeleton className="h-56" />}
      {data && (
        <Fade className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-end">
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-2">
              <Input label="Amount" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
              <Select label="From" value={from} onChange={setFrom} options={opts} />
            </div>
            <Button variant="secondary" aria-label="Swap currencies" className="justify-self-center" onClick={() => { setFrom(to); setTo(from); }}><ArrowUpDown className="h-4 w-4 sm:-rotate-90" /></Button>
            <Select label="To" value={to} onChange={setTo} options={opts} />
          </div>

          <section className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
            <p className="text-sm text-slate-300">{fmt(a, from)} is</p>
            <p key={`${from}${to}${a}`} className="live-in break-words font-display text-3xl font-bold tabular-nums sm:text-5xl">{fmt(out, to)}</p>
            <p className="mt-3 text-sm text-slate-300 tabular-nums">1 {from} = {fmt(convert(1, from, to, rates), to)} · 1 {to} = {fmt(convert(1, to, from, rates), from)}</p>
          </section>

          <section>
            <h3 className="mb-2 font-semibold text-slate-900">{fmt(a, from)} in other currencies</h3>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {POPULAR.filter((c) => c !== from && rates[c]).slice(0, 10).map((c) => (
                <li key={c}>
                  <button type="button" onClick={() => setTo(c)} className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 text-left text-sm transition-colors hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/15 ${c === to ? "border-emerald-600 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                    <span className="min-w-0 truncate text-slate-600"><strong className="font-semibold text-slate-900">{c}</strong> {names?.of(c)}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-slate-900">{fmt(convert(a, from, c, rates), c)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <p className="text-sm text-slate-600">Rates updated {new Date(data.time_last_update_unix * 1000).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}. Banks and money changers add their own margin, so the rate you get will differ a little.</p>
        </Fade>
      )}
      <Source><a className="underline" href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a>, updated once a day. For reference, not for trading.</Source>
    </div>
  );
}
