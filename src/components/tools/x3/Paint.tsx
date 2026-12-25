"use client";
import React, { useState } from "react";
import { Checkbox, Input, Segmented, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { FT, FT2, GAL, gallonsQuarts, num, paintArea, problem } from "@/lib/tools/x3";
import { Answer, Note, Problem, cash, useFields } from "./shared";

export default function Paint() {
  const [unit, setUnit] = useState<"m" | "ft">("m"), [ceiling, setCeiling] = useState(false), [v, f, set] = useFields({ l: "4", w: "3.5", h: "2.5", doors: "1", windows: "2", coats: "2", door: "1.9", window: "1.4", cover: "10", price: "" });
  const metric = unit === "m", k = metric ? 1 : FT, k2 = metric ? 1 : FT2, U = metric ? "m" : "ft", A = metric ? "m²" : "sq ft";
  const swap = (u: "m" | "ft") => {
    if (u === unit) return;
    const c = u === "ft" ? 1 / FT : FT, r = (x: string) => (x.trim() && Number.isFinite(num(x)) ? String(+(num(x) * c).toFixed(2)) : x);
    setUnit(u); set({ l: r(v.l), w: r(v.w), h: r(v.h), ...(u === "ft" ? { door: "20", window: "15", cover: "350" } : { door: "1.9", window: "1.4", cover: "10" }) });
  };
  const doors = Math.round(num(v.doors)), windows = Math.round(num(v.windows)), openings = doors * num(v.door) + windows * num(v.window), a = paintArea(num(v.l), num(v.w), num(v.h), openings, ceiling);
  const bad = problem([["Room length", v.l, 0.01, 10000], ["Room width", v.w, 0.01, 10000], ["Wall height", v.h, 0.01, 1000], ["Doors", v.doors, 0, 500], ["Windows", v.windows, 0, 500], ["Coats", v.coats, 1, 10], ["Door size", v.door, 0, 1000], ["Window size", v.window, 0, 1000], ["Coverage", v.cover, 0.01, 10000], ["Paint price", v.price, 0, 1e9]]) || (openings > a.walls ? "The doors and windows are larger than the walls. Check the sizes." : "");
  const coats = Math.round(num(v.coats)), amount = (a.net * coats) / num(v.cover), liters = metric ? amount : amount * GAL, gal = liters / GAL, buy = gallonsQuarts(gal), up = Math.ceil(liters * 2 - 1e-9) / 2;
  const tins = [buy.gallons && `${buy.gallons} gal`, buy.quarts && `${buy.quarts} qt`].filter(Boolean).join(" + ");
  const L = num(v.l), W = num(v.w), H = num(v.h), scale = 100 / (2 * (L + W)), hh = Math.min(45, Math.max(8, H * scale)), walls = [L, W, L, W], dw = 0.85 / k, dh = 2.1 / k, ww = 1.2 / k, wh = 1.1 / k;
  // Spread openings over the walls just for the sketch, 60 of each at most.
  const some = (n: number) => Math.max(0, Math.min(60, n || 0)), spots: { x: number; w: number; h: number; y: number; door: boolean }[] = [];
  let left = 0;
  walls.forEach((len, i) => {
    const mine = [...Array(some(doors)).fill(true).filter((_, j) => j % 4 === i), ...Array(some(windows)).fill(false).filter((_, j) => (j + 1) % 4 === i)] as boolean[];
    mine.forEach((door, j) => { const w = Math.min(door ? dw : ww, (len / mine.length) * 0.8), h = Math.min(door ? dh : wh, H * 0.9); spots.push({ door, w: w * scale, h: (h / H) * hh, x: (left + (len * (j + 0.5)) / mine.length - w / 2) * scale, y: door ? hh - (h / H) * hh : hh * 0.25 }); });
    left += len;
  });
  return (
    <div className="space-y-6">
      <Segmented label="Units" value={unit} onChange={swap} options={[["m", "Metric"], ["ft", "Feet, gallons"]]} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Input label="Room length" suffix={U} {...f("l")} />
        <Input label="Room width" suffix={U} {...f("w")} />
        <Input label="Wall height" suffix={U} {...f("h")} />
        <Input label="Doors" {...f("doors")} />
        <Input label="Windows" {...f("windows")} />
        <Input label="Coats" {...f("coats")} />
      </div>
      <Checkbox checked={ceiling} onChange={setCeiling}>Paint the ceiling with the same paint</Checkbox>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Input label="One door" suffix={A} {...f("door")} />
        <Input label="One window" suffix={A} {...f("window")} />
        <Input label="Coverage" suffix={metric ? "m²/L" : "sq ft/gal"} className="[&_input]:pr-20" {...f("cover")} />
        <Input label={metric ? "Price per liter" : "Price per gallon"} placeholder="Optional" {...f("price")} />
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={`Paint for ${coats} ${coats === 1 ? "coat" : "coats"}`} value={metric ? `${fmt(liters, 1)} liters` : `${fmt(gal)} gallons`}><p>{metric ? `Buy at least ${fmt(up, 1)} liters. That is ${fmt(gal)} US gallons.` : `Buy ${tins}. That is ${fmt(liters, 1)} liters.`}{num(v.price) > 0 && ` Cost: about ${cash((metric ? up : buy.gallons + buy.quarts / 4) * num(v.price))}.`}</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="All four walls" value={`${fmt(a.walls, 1)} ${A}`} />
            <Stat label="Doors and windows" value={`${openings ? "-" : ""}${fmt(openings, 1)} ${A}`} />
            <Stat label={ceiling ? "To paint, with ceiling" : "To paint"} value={`${fmt(a.net, 1)} ${A}`} />
          </div>
          <figure className="space-y-2">
            <figcaption className="text-sm font-semibold text-slate-800">The four walls, unfolded</figcaption>
            <svg viewBox={`0 0 100 ${hh}`} className="w-full rounded-lg" role="img" aria-label={`Four walls, ${doors} doors and ${windows} windows`}>
              <rect width="100" height={hh} fill="#a7f3d0" />
              {spots.map((s, i) => <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} fill="#fff" stroke="#475569" strokeWidth="0.3" />)}
              {[L, L + W, 2 * L + W].map((x) => <line key={x} x1={x * scale} x2={x * scale} y1="0" y2={hh} stroke="#047857" strokeWidth="0.3" strokeDasharray="1 0.7" />)}
            </svg>
            <div className="flex text-xs text-slate-600" aria-hidden>{walls.map((w, i) => <span key={i} className="text-center" style={{ width: `${w * scale}%` }}>{fmt(w, 1)} {U}</span>)}</div>
          </figure>
          <Note>Coverage of about 10 m² per liter (350 to 400 sq ft per gallon) is typical for smooth, primed walls. Bare plaster, rough walls and strong color changes need more, so use the figure on your tin. {k2 !== 1 && "Tins are US gallons and quarts. "}Opening sizes are averages you can change; the sketch places them only as an example.</Note>
        </>
      )}
    </div>
  );
}
