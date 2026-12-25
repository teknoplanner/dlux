"use client";
import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button, Input, Select, Stat } from "@/components/ui/form";
import { fmt } from "@/lib/tools/client";
import { FT, FT2, num, problem, shapeArea, type Rule, type Shape } from "@/lib/tools/x3";
import { Answer, H, Note, Parts, Problem, RemoveButton, Table, cash } from "./shared";

type Room = { name: string; shape: Shape; a: string; b: string; c: string; d: string };
const UNIT: Record<string, [string, number]> = { ft: ["Feet", FT], in: ["Inches", FT / 12], yd: ["Yards", FT * 3], m: ["Meters", 1], cm: ["Centimeters", 0.01] };
const FIELDS: Record<Shape, string[]> = { rect: ["Length", "Width"], tri: ["Base", "Height"], circle: ["Diameter"], l: ["Full length", "Full width", "Cut-out length", "Cut-out width"] };
const KEYS = ["a", "b", "c", "d"] as const;

function Sketch({ r }: { r: Room }) { // to scale
  const a = num(r.a), b = r.shape === "circle" ? a : num(r.b), k = 60 / Math.max(a, b), w = a * k, h = b * k, c = num(r.c) * k, d = num(r.d) * k, p = { fill: "#d1fae5", stroke: "#047857", strokeWidth: 1.5 };
  return (
    <svg viewBox="-2 -2 64 64" className="h-16 w-16 shrink-0" aria-hidden><g transform={`translate(${(60 - w) / 2} ${(60 - h) / 2})`}>
      {r.shape === "rect" ? <rect width={w} height={h} {...p} /> : r.shape === "circle" ? <circle cx="30" cy="30" r="30" {...p} /> : r.shape === "tri" ? <path d={`M0 ${h}H${w}L${w * 0.35} 0z`} {...p} /> : <path d={`M0 0H${w - c}V${d}H${w}V${h}H0z`} {...p} />}
    </g></svg>
  );
}

export default function SquareFootage() {
  const [unit, setUnit] = useState("ft"), [price, setPrice] = useState(""), [per, setPer] = useState<"ft" | "m">("ft");
  const [rooms, setRooms] = useState<Room[]>([{ name: "Living room", shape: "l", a: "20", b: "15", c: "6", d: "5" }, { name: "Bedroom", shape: "rect", a: "12", b: "11", c: "", d: "" }]);
  const set = (i: number, p: Partial<Room>) => setRooms(rooms.map((r, j) => (j === i ? { ...r, ...p } : r))), name = (i: number) => rooms[i].name.trim() || `Area ${i + 1}`;
  const check = (r: Room, i: number) => problem(FIELDS[r.shape].map((l, j): Rule => [`${name(i)}, ${l.toLowerCase()}`, r[KEYS[j]], 0.0001, 1e6])) || (r.shape === "l" && (num(r.c) >= num(r.a) || num(r.d) >= num(r.b)) ? `${name(i)}: the cut-out must be smaller than the full length and width.` : "");
  const bads = rooms.map(check), bad = bads.find(Boolean) || problem([["Price", price, 0, 1e12]]);
  const k = UNIT[unit][1] ** 2, m2 = rooms.map((r) => shapeArea(r.shape, num(r.a), num(r.b), num(r.c), num(r.d)) * k), total = m2.reduce((a, b) => a + b, 0), sq = total / FT2, cost = num(price) * (per === "ft" ? sq : total);
  return (
    <div className="space-y-6">
      <Select label="I measured in" value={unit} onChange={setUnit} options={Object.entries(UNIT).map(([u, [l]]) => [u, l] as const)} />
      <div className="space-y-3">
        {rooms.map((r, i) => (
          <fieldset key={i} className="space-y-3 rounded-xl border border-slate-200 p-3 sm:p-4">
            <legend className="sr-only">{name(i)}</legend>
            <div className="flex items-end gap-3">
              {bads[i] ? <span className="h-16 w-16 shrink-0" /> : <Sketch r={r} />}
              <Input className="min-w-0 flex-1" label="Name" value={r.name} onChange={(e) => set(i, { name: e.target.value })} />
              <RemoveButton label={`Remove ${name(i)}`} disabled={rooms.length < 2} onClick={() => setRooms(rooms.filter((_, j) => j !== i))} />
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Select className="col-span-2 lg:col-span-1" label="Shape" value={r.shape} onChange={(shape) => set(i, { shape })} options={[["rect", "Rectangle"], ["l", "L shape"], ["tri", "Triangle"], ["circle", "Circle"]]} />
              {FIELDS[r.shape].map((l, j) => <Input key={l} label={l} type="number" step="any" suffix={unit} value={r[KEYS[j]]} onChange={(e) => set(i, { [KEYS[j]]: e.target.value })} />)}
            </div>
          </fieldset>
        ))}
        <Button variant="secondary" disabled={rooms.length >= 40} onClick={() => setRooms([...rooms, { name: "", shape: "rect", a: "10", b: "10", c: "", d: "" }])}><Plus className="h-4 w-4" aria-hidden />Add area</Button>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Price" hint="optional" type="number" step="any" value={price} onChange={(e) => setPrice(e.target.value)} />
        <Select label="Per" value={per} onChange={setPer} options={[["ft", "sq ft"], ["m", "m²"]]} />
      </div>
      {bad ? <Problem msg={bad} /> : (
        <>
          <Answer label="Total area" value={`${fmt(sq)} sq ft`}><p>{fmt(total)} m².{num(price) > 0 && ` At ${cash(num(price))} per square ${per === "ft" ? "foot" : "meter"} that is ${cash(cost)}.`}</p></Answer>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Square meters" value={fmt(total)} />
            <Stat label="Square yards" value={fmt(sq / 9)} />
            {num(price) > 0 ? <Stat label="Total cost" value={cash(cost)} /> : <Stat label="Acres" value={fmt(sq / 43560, 4)} />}
          </div>
          <div className="space-y-2"><H>Each area</H><Table label="Size of each area" head={["Area", "Sq ft", "m²", ...(num(price) > 0 ? ["Cost"] : [])]} rows={rooms.map((_, i) => [name(i), fmt(m2[i] / FT2), fmt(m2[i]), ...(num(price) > 0 ? [cash((cost * m2[i]) / total)] : [])])} /></div>
          {rooms.length > 1 && rooms.length < 6 && <Parts label="Share of the total" format={(n) => `${fmt(n / FT2, 0)} sq ft`} parts={m2.map((m, i) => [name(i), m])} />}
          <Note>Measure at floor level, wall to wall. For an odd room, split it into rectangles and triangles and add each one. Sketches are to scale.</Note>
        </>
      )}
    </div>
  );
}
