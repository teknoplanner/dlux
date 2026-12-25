"use client";
import React, { useMemo, useState } from "react";
import { RotateCw } from "lucide-react";
import { Button, Input, Segmented, Select, Stat } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { GRAMS, TROY, metalValue } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, H, Hero, State, useKeyed } from "./shared";

const PURITY = {
  XAU: [["24", "24K (999 fine)", 0.999], ["22", "22K (916)", 22 / 24], ["21", "21K (875)", 0.875], ["18", "18K (750)", 0.75], ["14", "14K (585)", 14 / 24], ["10", "10K (417)", 10 / 24], ["9", "9K (375)", 0.375]],
  XAG: [["999", "Fine silver (999)", 0.999], ["958", "Britannia (958)", 0.958], ["925", "Sterling (925)", 0.925], ["900", "Coin silver (900)", 0.9], ["800", "800 silver", 0.8]],
} as const;
const POPULAR = ["USD", "EUR", "GBP", "INR", "IDR", "AED", "SAR", "MYR", "SGD", "AUD", "CAD", "PHP", "TRY", "PKR"];

export default function GoldPrice() {
  const [metal, setMetal] = useState<"XAU" | "XAG">("XAU"), [cur, setCur] = useState("USD"), [w, setW] = useState("10"), [unit, setUnit] = useState("g"), [k, setK] = useState("18");
  const spot = useKeyed(async (s) => { const d = await getJSON<{ price: number; updatedAt: string }>(`https://api.gold-api.com/price/${metal}`, s); if (!(d.price > 0)) throw new Error("The price service sent no price. Try again shortly."); return d; }, metal);
  const fx = useKeyed((s) => getJSON<{ rates: Record<string, number> }>("https://open.er-api.com/v6/latest/USD", s).then((d) => d.rates), "usd");
  const names = useMemo(() => new Intl.DisplayNames(["en"], { type: "currency" }), []);
  const codes = Object.keys(fx.data ?? {}).sort(), opts = (codes.length ? [...POPULAR.filter((c) => codes.includes(c)), ...codes.filter((c) => !POPULAR.includes(c))] : ["USD"]).map((c) => { let n = ""; try { n = names.of(c) ?? ""; } catch { /* code unknown to this browser */ } return [c, `${c}  ${n}`] as const; });
  const list = PURITY[metal], p = list.find((x) => x[0] === k) ?? list[0], rate = cur === "USD" ? 1 : fx.data?.[cur] ?? NaN;
  const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: n >= 100000 ? 0 : 2, minimumFractionDigits: n >= 100000 ? 0 : 2 }).format(n);
  const weight = Number(w.replace(",", ".")), ok = w.trim() !== "" && weight > 0 && weight <= 1e7;

  return (
    <div className="space-y-5">
      <Segmented label="Metal" value={metal} onChange={(m) => { setMetal(m); setK(m === "XAU" ? "18" : "925"); }} options={[["XAU", "Gold"], ["XAG", "Silver"]]} />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Input label="Weight" inputMode="decimal" value={w} onChange={(e) => setW(e.target.value)} aria-invalid={!ok} />
        <Select label="Unit" value={unit} onChange={setUnit} options={[["g", "Grams"], ["ozt", "Troy ounces"], ["dwt", "Pennyweight"], ["tola", "Tola"]]} />
        <Select label="Purity" value={p[0] as string} onChange={setK} options={list.map((x) => [x[0] as string, x[1]] as const)} />
        <Select label="Currency" value={cur} onChange={setCur} options={opts} />
      </div>
      {fx.err && <p className="text-sm text-amber-800">Exchange rates did not load, so prices are in US dollars only.</p>}
      <State r={spot} sk="h-80">{(d) => {
        const oz = d.price * rate;
        return (
          <div className="live-in space-y-5">
            {ok ? <Hero label={`Metal value of ${weight.toLocaleString("en")} ${unit} of ${p[1]} ${metal === "XAU" ? "gold" : "silver"}`} value={money(metalValue(oz, weight, unit, p[2]))}>Contains {(weight * GRAMS[unit] * p[2]).toLocaleString("en", { maximumFractionDigits: 2 })} g of pure metal. Buyers usually pay less than this, because they still have to test, melt and resell it.</Hero>
              : <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Type a weight above 0.</p>}
            <div className="grid grid-cols-2 gap-3"><Stat label="Spot price per troy ounce" value={money(oz)} /><Stat label="Pure metal per gram" value={money(oz / TROY)} /></div>
            <section>
              <H>Price by purity</H>
              <div className={Card}>
                <table className="w-full text-sm tabular-nums">
                  <thead className="bg-slate-100 text-slate-700"><tr><th className="px-3 py-2.5 text-left sm:px-4">Purity</th><th className="px-2 text-right">1 gram</th><th className="px-3 text-right sm:px-4">1 troy oz</th></tr></thead>
                  <tbody>{list.map((x) => <tr key={x[0]} className={`border-t border-slate-100 ${x[0] === p[0] ? "bg-emerald-50 font-semibold" : ""}`}><td className="px-3 py-2.5 text-slate-900 sm:px-4">{x[1]}</td><td className="px-2 text-right text-slate-800">{money(metalValue(oz, 1, "g", x[2]))}</td><td className="px-3 text-right text-slate-800 sm:px-4">{money(metalValue(oz, 1, "ozt", x[2]))}</td></tr>)}</tbody>
                </table>
              </div>
            </section>
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600"><span>Spot price from {new Date(d.updatedAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</span><Button variant="secondary" onClick={spot.reload} disabled={spot.loading}><RotateCw className="h-4 w-4" />Refresh</Button></div>
          </div>
        );
      }}</State>
      <Source>Spot prices from <A href="https://gold-api.com/">gold-api.com</A>. <A href="https://www.exchangerate-api.com">Rates By Exchange Rate API</A>, updated once a day. An estimate for reference, not an offer or financial advice.</Source>
    </div>
  );
}
