"use client";
import React, { useState } from "react";
import { Input, Segmented, Select, Stat } from "@/components/ui/form";
import { addTax, removeTax } from "@/lib/tools/calc2";
import { fmt, money } from "@/lib/tools/client";
import { MAX, num, problem } from "@/lib/tools/x3";
import { Answer, H, Note, Problem, Table, useFields } from "./shared";

const RATES = [["uk", "United Kingdom, standard 20%", 20], ["uk5", "United Kingdom, reduced 5%", 5], ["de", "Germany, standard 19%", 19], ["de7", "Germany, reduced 7%", 7], ["fr", "France, standard 20%", 20], ["fr55", "France, reduced 5.5%", 5.5], ["es", "Spain, standard 21%", 21], ["it", "Italy, standard 22%", 22], ["nl", "Netherlands, standard 21%", 21], ["ie", "Ireland, standard 23%", 23], ["ae", "United Arab Emirates, standard 5%", 5], ["ph", "Philippines, standard 12%", 12]] as const;

export default function Vat() {
  const [mode, setMode] = useState<"add" | "remove" | "find">("add"), [v, f, set] = useFields({ amount: "250", rate: "20", gross: "300" }), [pick, setPick] = useState("uk");
  const find = mode === "find", a = num(v.amount), g = num(v.gross);
  const bad = problem([[mode === "remove" ? "Price with VAT" : "Price without VAT", v.amount, 0.01, MAX], find ? ["Price with VAT", v.gross, 0.01, MAX] : ["VAT rate", v.rate, 0, 200]]) || (find && g < a ? "The price with VAT must be at least the price without it." : "");
  const rate = find ? (g / a - 1) * 100 : num(v.rate), r = (mode === "remove" ? removeTax : addTax)(a, rate), k = fmt(1 + rate / 100, 4), rates = [...new Set([5, 7, 10, 12, 15, 19, 20, 21, 23, 25, rate])].sort((x, y) => x - y);
  return (
    <div className="space-y-6">
      <Segmented label="What do you need?" value={mode} onChange={setMode} options={[["add", "Add"], ["remove", "Remove"], ["find", "Find rate"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={mode === "remove" ? "Price with VAT" : "Price without VAT"} {...f("amount")} />
        {find ? <Input label="Price with VAT" {...f("gross")} /> : <Input label="VAT rate" suffix="%" {...f("rate")} onChange={(e) => { set({ rate: e.target.value }); setPick("own"); }} />}
        {!find && <Select className="sm:col-span-2" label="Example rates (check the current one)" value={pick} onChange={(p) => { setPick(p); const x = RATES.find((q) => q[0] === p); if (x) set({ rate: String(x[2]) }); }} options={[["own", "My own rate"], ...RATES.map((q) => [q[0], q[1]] as [string, string])]} />}
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={find ? "VAT rate" : mode === "add" ? "Price with VAT" : "Price without VAT"} value={find ? `${fmt(rate)}%` : money(mode === "add" ? r.gross : r.net)}>
            <p className="tabular-nums">{find ? `${money(g)} ÷ ${money(a)} = ${k}` : mode === "add" ? `${money(a)} × ${k} = ${money(r.gross)}` : `${money(a)} ÷ ${k} = ${money(r.net)}`}</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Without VAT (net)" value={money(r.net)} />
            <Stat label="VAT" value={money(r.tax)} />
            <Stat label="With VAT (gross)" value={money(r.gross)} />
          </div>
          {!find && (
            <div className="space-y-2">
              <H>{money(a)} at other rates</H>
              <Table label="The same amount at other VAT rates" head={["Rate", "Net", "VAT", "Gross"]} mark={rates.indexOf(rate)} rows={rates.map((x) => { const t = (mode === "remove" ? removeTax : addTax)(a, x); return [`${fmt(x)}%`, money(t.net), money(t.tax), money(t.gross)]; })} />
            </div>
          )}
          <Note>The country rates are examples to save typing. Rates change, and many goods have a reduced or zero rate, so confirm with the tax authority before you invoice.</Note>
        </>
      )}
    </div>
  );
}
