"use client";
import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button, Input, Segmented, Select, Stat } from "@/components/ui/form";
import { money } from "@/lib/tools/client";
import { MAX, amortize, num, problem, type AmRow } from "@/lib/tools/x3";
import { download } from "../pdf/shared";
import { Answer, LineChart, Note, Problem, Table, cash, span, useFields } from "./shared";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export default function Amortization() {
  const [v, f, set] = useFields({ loan: "250000", rate: "6.25", years: "30", extra: "0", once: "0", onceAt: "12", year: "2026" }), [month, setMonth] = useState(0), [view, setView] = useState<"year" | "month">("year");
  useEffect(() => { const d = new Date(); set({ year: String(d.getFullYear()) }); setMonth(d.getMonth()); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  const n = Math.round(num(v.years) * 12), bad = problem([["Loan amount", v.loan, 0.01, MAX], ["Interest rate", v.rate, 0, 100], ["Loan term", v.years, 0.1, 50], ["Extra each month", v.extra, 0, MAX], ["One-time extra", v.once, 0, MAX], ["Payment number", v.onceAt, num(v.once) ? 1 : 0, 600], ["First payment year", v.year, 1900, 2200]]);
  const base = bad ? null : amortize(num(v.loan), num(v.rate), n), a = bad ? null : amortize(num(v.loan), num(v.rate), n, num(v.extra), num(v.once), Math.round(num(v.onceAt)));
  const date = (k: number) => { const m = month + k - 1; return `${MONTHS[m % 12]} ${Math.round(num(v.year)) + Math.floor(m / 12)}`; };
  const years: (AmRow & { label: string })[] = [];
  a?.rows.forEach((r) => { const label = date(r.n).slice(4), y = years[years.length - 1]; if (y?.label === label) { y.interest += r.interest; y.principal += r.principal; y.extra += r.extra; y.balance = r.balance; } else years.push({ ...r, label }); });
  const csv = () => download(new Blob([["Payment,Date,Payment amount,Principal,Interest,Extra,Balance", ...a!.rows.map((r) => [r.n, date(r.n), ...[r.principal + r.interest + r.extra, r.principal, r.interest, r.extra, r.balance].map((x) => x.toFixed(2))].join(","))].join("\r\n")], { type: "text/csv" }), "amortization-schedule.csv");
  const pts = base ? Array.from({ length: Math.ceil(n / 12) + 1 }, (_, y) => Math.min(n, y * 12)) : [], left = (rows: AmRow[], k: number) => (k ? rows[k - 1]?.balance ?? 0 : num(v.loan));
  const faster = a && base && a.rows.length <= base.rows.length && a.interest < base.interest - 0.005;
  const cells = (r: AmRow) => [money(r.principal), money(r.interest), money(r.extra), money(r.balance)];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <Input label="Loan amount" {...f("loan")} />
        <Input label="Interest rate" hint="per year" suffix="%" {...f("rate")} />
        <Input label="Loan term" suffix="years" {...f("years")} />
        <Input label="Extra each month" {...f("extra")} />
        <Input label="One-time extra" {...f("once")} />
        <Input label="Paid with payment number" {...f("onceAt")} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
        <Select label="First payment" value={month} onChange={setMonth} options={MONTHS.map((m, i) => [i, m] as const)} />
        <Input label="Year" {...f("year")} />
      </div>
      {!a || !base ? <Problem msg={bad} /> : (
        <>
          <Answer label="Monthly payment" value={money(a.pay)}>
            <p>Paid off in {date(a.rows.length)} after {a.rows.length} payments.{faster && ` The extra payments save ${cash(base.interest - a.interest)} in interest and ${span(base.rows.length - a.rows.length)}.`}</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Total interest" value={cash(a.interest)} />
            <Stat label="Total paid" value={cash(num(v.loan) + a.interest)} />
            <Stat label="Time to pay off" value={span(a.rows.length)} />
          </div>
          <LineChart label="Balance left" x={(i) => (pts[i] ? `After ${span(pts[i])}` : "Start")} series={[{ name: faster ? "With extra payments" : "Balance", values: pts.map((k) => left(a.rows, k)) }, ...(faster ? [{ name: "Without", values: pts.map((k) => left(base.rows, k)), dash: true }] : [])]} />
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-[14rem]"><Segmented value={view} onChange={setView} options={[["year", "By year"], ["month", "By month"]]} /></div>
              <Button variant="secondary" onClick={csv}><Download className="h-4 w-4" aria-hidden />Download CSV</Button>
            </div>
            <Table label="Amortization schedule" tall minWidth={560} head={[view === "year" ? "Year" : "Payment", "Principal", "Interest", "Extra", "Balance"]} rows={view === "year" ? years.map((r) => [r.label, ...cells(r)]) : a.rows.map((r) => [`${r.n}. ${date(r.n)}`, ...cells(r)])} />
          </div>
          <Note>Payments are not rounded to whole cents, so your lender&apos;s schedule can differ by small amounts. The CSV file has every monthly payment and is made in your browser.</Note>
        </>
      )}
    </div>
  );
}
