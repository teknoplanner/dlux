"use client";
import React, { useId, useState } from "react";
import { Input, Segmented, Select, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { FT, num, problem, tiles } from "@/lib/tools/x3";
import { Answer, Note, Problem, cash, useFields } from "./shared";

function Layout({ l, w, tl, tw, gap, brick }: { l: number; w: number; tl: number; tw: number; gap: number; brick: boolean }) {
  const id = useId().replace(/:/g, ""), k = 100 / l, H = w * k, a = (tl + gap) * k, b = (tw + gap) * k, line = Math.max(gap * k, Math.min(0.18, a / 2, b / 2)), x = a - line, y = b - line;
  return (
    <svg viewBox={`0 0 100 ${H}`} style={{ maxWidth: `calc(26rem * ${l / w})` }} className="mx-auto w-full rounded border border-slate-400" role="img" aria-label={brick ? "Tile layout with every second row shifted by half a tile" : "Tile layout in a straight grid"}>
      <defs>
        <pattern id={id} width={a} height={b * 2} patternUnits="userSpaceOnUse">
          <rect width={a} height={b * 2} fill="#64748b" />
          <rect width={x} height={y} fill="#d1fae5" />
          {brick ? <><rect x={-a / 2} y={b} width={x} height={y} fill="#a7f3d0" /><rect x={a / 2} y={b} width={x} height={y} fill="#a7f3d0" /></> : <rect y={b} width={x} height={y} fill="#d1fae5" />}
        </pattern>
      </defs>
      <rect width="100" height={H} fill={`url(#${id})`} />
    </svg>
  );
}

export default function Tile() {
  const [unit, setUnit] = useState<"cm" | "in">("cm"), [pattern, setPattern] = useState<"grid" | "brick">("grid"), [waste, setWaste] = useState(10), [v, f, set] = useFields({ l: "3.2", w: "2.4", tl: "60", tw: "30", gap: "3", box: "6", price: "" });
  const metric = unit === "cm", U = metric ? "m" : "ft", s = metric ? "cm" : "in", big = metric ? 100 : 12, gap = num(v.gap) * (metric ? 0.1 : 1);
  const swap = (u: "cm" | "in") => { if (u === unit) return; const c = u === "in" ? 1 / FT : FT; setUnit(u); set({ l: String(+(num(v.l) * c || 0).toFixed(2)), w: String(+(num(v.w) * c || 0).toFixed(2)), ...(u === "in" ? { tl: "24", tw: "12", gap: "0.125" } : { tl: "60", tw: "30", gap: "3" }) }); };
  const bad = problem([["Area length", v.l, 0.01, 10000], ["Area width", v.w, 0.01, 10000], ["Tile length", v.tl, 0.1, 1000], ["Tile width", v.tw, 0.1, 1000], ["Gap", v.gap, 0, metric ? 100 : 4], ["Tiles per box", v.box, 0, 10000], ["Price per box", v.price, 0, 1e9]]);
  const l = num(v.l) * big, w = num(v.w) * big, tl = num(v.tl), tw = num(v.tw), r = tiles(l, w, tl, tw, gap, waste), box = Math.round(num(v.box)), boxes = box ? Math.ceil(r.order / box) : 0, whole = r.cols * r.rows;
  return (
    <div className="space-y-6">
      <Segmented label="Units" value={unit} onChange={swap} options={[["cm", "Meters and cm"], ["in", "Feet and inches"]]} />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Input label="Area length" suffix={U} {...f("l")} />
        <Input label="Area width" suffix={U} {...f("w")} />
        <Input label="Tile length" suffix={s} {...f("tl")} />
        <Input label="Tile width" suffix={s} {...f("tw")} />
        <Input label="Grout gap" suffix={metric ? "mm" : "in"} {...f("gap")} />
        <Input label="Tiles per box" {...f("box")} />
        <Input label={box ? "Price per box" : "Price per tile"} placeholder="Optional" {...f("price")} />
        <Select label="Extra for cuts" value={waste} onChange={setWaste} options={[0, 5, 10, 15, 20].map((p) => [p, `${p}%`] as const)} />
      </div>
      <Segmented label="Layout" value={pattern} onChange={setPattern} options={[["grid", "Straight grid"], ["brick", "Brick (half offset)"]]} />
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label={box ? "Order" : "Tiles to buy"} value={box ? `${fmt(boxes, 0)} ${boxes === 1 ? "box" : "boxes"}` : `${fmt(r.order, 0)} tiles`}>
            <p>{fmt(r.order, 0)} tiles with {waste}% extra{box ? `, so ${fmt(boxes * box, 0)} tiles in full boxes` : ""}. The bare area takes {fmt(r.exact, 1)} tiles.{num(v.price) > 0 && ` Cost: ${cash((box ? boxes : r.order) * num(v.price))}.`}</p>
          </Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Area" value={metric ? `${fmt((l * w) / 10000)} m²` : `${fmt((l * w) / 144)} sq ft`} />
            <Stat label="Rows × tiles in a row" value={`${fmt(r.rows, 0)} × ${fmt(r.cols, 0)}`} />
            <Stat label="If no offcut is reused" value={`${fmt(whole, 0)} tiles`} />
          </div>
          {r.exact > 4000 ? <p className="text-sm text-slate-700">The layout has too many tiles to draw clearly.</p> : (
            <figure className="space-y-2">
              <figcaption className="text-sm font-semibold text-slate-800">Layout, starting from the top left corner</figcaption>
              <Layout l={l} w={w} tl={tl} tw={tw} gap={gap} brick={pattern === "brick"} />
              <p className="text-sm text-slate-700">{pattern === "grid" && (r.cutCol ? `The last tile in each row is cut to ${fmt(r.cutCol, 1)} ${s}. ` : "Rows end on a full tile. ")}{r.cutRow ? `The last row is cut to ${fmt(r.cutRow, 1)} ${s}.` : "The last row is full height."}{((pattern === "grid" && r.cutCol && r.cutCol < tl / 3) || (r.cutRow && r.cutRow < tw / 3)) ? " Thin strips look odd and break easily, so shift the start point to have wider cuts on both sides." : ""}</p>
            </figure>
          )}
          <Note>Measure the area in two places and use the larger figure. Buy all boxes from one batch, since color can differ between batches, and keep a few spare tiles for repairs.</Note>
        </>
      )}
    </div>
  );
}
