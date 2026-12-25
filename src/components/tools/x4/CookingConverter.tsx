"use client";
import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button, CopyButton, Input, Segmented, Select, Tabs, Textarea } from "@/components/ui/form";
import { amount, c2f, cook, f2c, FOODS, kitchen, nice, num, OVEN, scaleLine, VOL_ML } from "@/lib/tools/x4";
import { Source } from "../live/shared";
import { Answer, Err, H, Note, Table, td } from "./shared";

const UNITS: [string, string][] = [["cup", "US cups"], ["tbsp", "Tablespoons (US)"], ["tsp", "Teaspoons (US)"], ["fl oz", "Fluid ounces (US)"], ["metric cup", "Metric cups (250 ml)"], ["pint", "Pints (US)"], ["quart", "Quarts (US)"], ["ml", "Milliliters"], ["l", "Liters"], ["g", "Grams"], ["kg", "Kilograms"], ["oz", "Ounces (weight)"], ["lb", "Pounds"]];
const spoon = ["cup", "tbsp", "tsp", "metric cup", "pint", "quart"];
const show = (v: number, u: string) => (spoon.includes(u) ? kitchen(v) : nice(+v.toPrecision(v >= 100 ? 4 : 3)));
const lab = (u: string, v: number) => (["cup", "metric cup", "pint", "quart"].includes(u) && v > 1.001 ? `${u}s` : u);

export default function CookingConverter() {
  return <Tabs tabs={[{ value: "u", label: "Units", content: <Convert /> }, { value: "o", label: "Oven", content: <Oven /> }, { value: "s", label: "Scale a recipe", content: <Scale /> }]} />;
}

function Convert() {
  const [s, setS] = useState("1 1/2"), [from, setFrom] = useState("cup"), [to, setTo] = useState("g"), [food, setFood] = useState(2), v = amount(s), ok = v > 0 && v <= 1e6, g = FOODS[food][1], r = cook(v, from, to, g), mixed = from in VOL_ML !== to in VOL_ML;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="Amount" hint="1.5, 3/4 or 1 1/2" value={s} autoComplete="off" onChange={(e) => setS(e.target.value)} />
        <Select label="Ingredient" value={food} onChange={setFood} options={FOODS.map(([n], i) => [i, n] as const)} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_2.75rem_minmax(0,1fr)] items-end gap-2">
        <Select label="From" value={from} onChange={setFrom} options={UNITS} />
        <Button variant="secondary" className="mb-px !px-0" aria-label="Swap units" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="h-4 w-4" /></Button>
        <Select label="To" value={to} onChange={setTo} options={UNITS} />
      </div>
      {!ok ? <Err>Enter an amount above zero, such as 2, 0.75 or 1 1/2.</Err> : <>
        <Answer label={`${s.trim()} ${lab(from, v)} of ${FOODS[food][0].toLowerCase()} is about`} sub={mixed ? `Based on ${g} g per US cup (${nice(g / 236.588, 2)} g per ml).` : "Same kind of unit, so the ingredient makes no difference."}>{show(r, to)} {lab(to, r)}</Answer>
        <Table label="The same amount in every unit" head={["Unit", "Amount"]}>{UNITS.filter(([u]) => u !== from).map(([u, n]) => { const x = cook(v, from, u, g); return <tr key={u} className={u === to ? "bg-emerald-50" : ""}><td className={td}>{n}</td><td className={`${td} font-semibold`}>{x < 0.01 ? "under 0.01" : show(x, u)}</td></tr>; })}</Table>
      </>}
      <details className="rounded-xl border border-slate-200 p-4"><summary className="cursor-pointer font-semibold text-slate-900">Grams per cup used for each ingredient</summary>
        <div className="mt-3"><Table label="Densities" head={["Ingredient", "1 cup", "1 tbsp", "1 tsp"]}>{FOODS.map(([n, d]) => <tr key={n}><td className={td}>{n}</td><td className={td}>{d} g</td><td className={td}>{nice(d / 16, 1)} g</td><td className={td}>{nice(d / 48, 1)} g</td></tr>)}</Table></div>
      </details>
      <Source>Densities: King Arthur Baking ingredient weight chart, except water and milk (weight of 236.6 ml). Flour is spooned into the cup and leveled. Scooping straight from the bag can pack in 20% more or beyond, so weigh when it matters.</Source>
    </div>
  );
}

function Oven() {
  const [u, setU] = useState<"F" | "C">("F"), [s, setS] = useState("350"), v = num(s), c = u === "F" ? f2c(v) : v, f = u === "F" ? v : c2f(v), ok = c >= 30 && c <= 550;
  const near = OVEN.reduce((a, x) => (Math.abs(x[1] - f) < Math.abs(a[1] - f) ? x : a));
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><Input label="Oven temperature" type="number" suffix={`°${u}`} value={s} onChange={(e) => setS(e.target.value)} /><Segmented label="Scale" value={u} onChange={(x) => { if (x !== u && ok) setS(String(Math.round(x === "F" ? f : c))); setU(x); }} options={[["F", "Fahrenheit"], ["C", "Celsius"]]} /></div>
      {!ok ? <Err>Enter an oven temperature between 86 and 1022 °F (30 to 550 °C).</Err> : <Answer label={u === "F" ? "In Celsius" : "In Fahrenheit"} sub={<>For a fan (convection) oven, start about 20 °C or 25 °F lower: {Math.round(c - 20)} °C or {Math.round(f - 25)} °F.{f >= 240 && f <= 485 ? ` Gas mark ${near[3]}, ${near[0].toLowerCase()}.` : ""}</>}>{u === "F" ? `${Math.round(c)} °C` : `${Math.round(f)} °F`}</Answer>}
      <Table label="Oven temperature chart" head={["Heat", "°F", "°C", "Fan °C", "Gas mark"]}>{OVEN.map((x) => <tr key={x[1]} className={ok && x === near && Math.abs(x[1] - f) <= 12.5 ? "bg-emerald-50" : ""}><td className={td}>{x[0]}</td><td className={`${td} font-semibold`}>{x[1]}</td><td className={`${td} font-semibold`}>{x[2]}</td><td className={td}>{x[2] - 20}</td><td className={td}>{x[3]}</td></tr>)}</Table>
      <Note>The chart uses the rounded values printed in most cookbooks, so 350 °F is listed as 180 °C although the exact figure is 177 °C.</Note>
    </div>
  );
}

function Scale() {
  const [a, setA] = useState("4"), [b, setB] = useState("6"), [t, setT] = useState("2 cups all-purpose flour\n1 1/2 tsp baking powder\n1/2 tsp salt\n250 g butter\n3/4 cup sugar\n2-3 eggs\nVanilla to taste"), k = num(b) / num(a), ok = num(a) > 0 && num(b) > 0 && k >= 0.01 && k <= 100;
  const out = ok ? t.split("\n").map((l) => scaleLine(l, k)) : [];
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4"><Input label="Recipe serves" type="number" min={0} step="any" value={a} onChange={(e) => setA(e.target.value)} /><Input label="You want" type="number" min={0} step="any" value={b} onChange={(e) => setB(e.target.value)} /></div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Textarea rows={9} label="Ingredients" hint="One per line, amount first" value={t} maxLength={6000} onChange={(e) => setT(e.target.value)} />
        <div>
          <H>{ok ? `Scaled by ${nice(k, 3)}` : "Scaled recipe"}</H>
          {ok ? <><ul aria-live="polite" className="mt-2 space-y-1.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[15px] font-medium text-emerald-950">{out.map((l, i) => <li key={i} className="min-h-[1.4rem] break-words">{l}</li>)}</ul><CopyButton text={out.join("\n")} label="Copy recipe" className="mt-3" /></> : <div className="mt-2"><Err>Enter servings above zero, at most 100 times larger or smaller.</Err></div>}
        </div>
      </div>
      <Note>Amounts are rounded to the nearest measuring spoon or cup fraction, and to whole grams from 10 g up. Baking times and pan sizes do not scale the same way: check early, and taste salt and spices as you go.</Note>
    </div>
  );
}
