"use client";
import React, { useEffect, useState } from "react";
import { Input, Select, Slider } from "@/components/ui/form";
import { Skeleton } from "../live/shared";
import { DAY, dayOf, lmpDay, MILESTONES, trimester, type PregMode } from "@/lib/tools/x4";
import { Answer, Err, Facts, H, Note } from "./shared";

const date = (d: number, weekday = false) => new Date(d * DAY).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric", ...(weekday && { weekday: "long", month: "long" }) });
const iso = (d: number) => new Date(d * DAY).toISOString().slice(0, 10);
const LABEL: Record<PregMode, string> = { lmp: "First day of your last period", conception: "Conception date", ivf: "Embryo transfer date", due: "Due date you were given" };
const START: Record<PregMode, number> = { lmp: 100, conception: 86, ivf: 81, due: -180 };

export default function PregnancyCalculator() {
  const [mode, setMode] = useState<PregMode>("lmp"), [today, setToday] = useState(NaN), [days, setDays] = useState<Partial<Record<PregMode, string>>>({}), [cycle, setCycle] = useState(28), [emb, setEmb] = useState(5);
  // the page is prerendered, so the visitor's date is only read in the browser
  useEffect(() => { const n = new Date(), t = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / DAY; setToday(t); setDays(Object.fromEntries(Object.entries(START).map(([k, v]) => [k, iso(t - v)]))); }, []);
  if (Number.isNaN(today)) return <Skeleton className="h-96" />;
  const d = dayOf(days[mode] ?? ""), l = lmpDay(mode, d, mode === "lmp" ? cycle : emb), ga = today - l, due = l + 280, ok = ga >= 0 && ga <= 301, tri = trimester(ga), left = due - today;
  const wd = (n: number) => `${Math.floor(n / 7)} ${Math.floor(n / 7) === 1 ? "week" : "weeks"}${n % 7 ? ` ${n % 7} ${n % 7 === 1 ? "day" : "days"}` : ""}`;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="Work it out from" value={mode} onChange={setMode} options={[["lmp", "Last period"], ["conception", "Conception date"], ["ivf", "IVF transfer"], ["due", "Known due date"]]} />
        <Input label={LABEL[mode]} type="date" value={days[mode] ?? ""} onChange={(e) => setDays({ ...days, [mode]: e.target.value })} />
      </div>
      {mode === "lmp" && <Slider label="Average cycle length" value={cycle} onChange={setCycle} min={21} max={40} format={(v) => `${v} days`} />}
      {mode === "ivf" && <Select label="Embryo age at transfer" value={emb} onChange={setEmb} options={[[3, "Day 3 embryo"], [5, "Day 5 embryo (blastocyst)"], [6, "Day 6 embryo (blastocyst)"]]} />}
      {Number.isNaN(d) ? <Err>Pick a date.</Err> : !ok ? <Err>{ga < 0 ? "That date puts the start of the pregnancy in the future. Check the year." : "That date is more than 43 weeks ago for a pregnancy. Check the date."}</Err> : <>
        <Answer label="You are" sub={<>That is week {Math.floor(ga / 7) + 1} of pregnancy, in the {["first", "second", "third"][tri - 1]} trimester. {left > 0 ? `${left} ${left === 1 ? "day" : "days"} to go.` : left ? `${-left} ${left === -1 ? "day" : "days"} past the due date.` : "The due date is today."}</>}>{wd(ga)} pregnant</Answer>
        <Progress ga={ga} />
        <Facts rows={[["Estimated due date", date(due, true)], ["Usual window for birth, 37 to 42 weeks", `${date(l + 259)} to ${date(l + 294)}`], ["Estimated conception", date(l + 14)], ["Second trimester starts", date(l + 98)], ["Third trimester starts", date(l + 196)]]} />
        <div>
          <H>Milestones</H>
          <ol className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200">
            {MILESTONES.map(([a, b, name, note]) => { const past = ga > b, now = ga >= a && ga <= b; return (
              <li key={name} className={`grid gap-x-4 gap-y-0.5 px-4 py-3 sm:grid-cols-[13rem_minmax(0,1fr)_4.5rem] sm:items-baseline ${now ? "bg-emerald-50" : ""}`}>
                <span className="text-sm font-semibold tabular-nums text-slate-700">{date(l + a)}{b > a && ` to ${date(l + b)}`}</span>
                <span><strong className="font-semibold text-slate-900">{name}</strong> <span className="text-sm text-slate-600">{note}</span></span>
                <span className={`text-sm sm:text-right ${now ? "font-bold text-emerald-800" : "text-slate-600"}`}>{now ? "Now" : past ? "Passed" : ""}</span>
              </li>); })}
          </ol>
        </div>
        <details className="rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer font-semibold text-slate-900">Start date of every week</summary>
          <ol className="mt-3 grid gap-x-6 text-sm tabular-nums sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 39 }, (_, i) => i + 4).map((w) => <li key={w} className={`flex justify-between rounded px-2 py-1 ${Math.floor(ga / 7) === w ? "bg-emerald-100 font-bold text-emerald-950" : "text-slate-700"}`}><span>{w} weeks</span><span>{date(l + w * 7)}</span></li>)}</ol>
        </details>
      </>}
      <Note>This is an estimate, not medical advice. A first trimester ultrasound dates a pregnancy more accurately, and screening times differ by country. Follow the dates your midwife or doctor gives you, and call them about bleeding, pain or less movement.</Note>
    </div>
  );
}

const Progress: React.FC<{ ga: number }> = ({ ga }) => {
  const p = Math.min(100, (ga / 280) * 100);
  return (
    <div role="img" aria-label={`${Math.round(p)} percent of 40 weeks`}>
      <div className="relative h-4 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-emerald-600" style={{ width: `${p}%` }} />{[35, 70].map((x) => <span key={x} className="absolute top-0 h-full w-0.5 bg-white" style={{ left: `${x}%` }} />)}</div>
      <div className="mt-1.5 grid grid-cols-[35fr_35fr_30fr] text-xs font-medium text-slate-600"><span>First trimester</span><span>Second</span><span className="flex justify-between"><span>Third</span><span>{Math.round(p)}%</span></span></div>
    </div>
  );
};
