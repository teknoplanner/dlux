"use client";
import React, { useRef, useState } from "react";
import { ArrowLeftRight, Plus, Trash2 } from "lucide-react";
import { Button, CopyButton, Segmented, Select, Slider, Switch } from "@/components/ui/form";
import { hexToRgb, rgbToHex } from "@/lib/tools/calc";
import { gradientCss, type Stop } from "@/lib/tools/x5";
import { CodeBox, ColorField } from "./shared";

type S = Stop & { id: number };
const PRESETS: [string, string[]][] = [["Meadow", ["#047857", "#a7f3d0"]], ["Sunset", ["#7f1d1d", "#ea580c", "#fde68a"]], ["Sea glass", ["#134e4a", "#5eead4"]], ["Slate", ["#0f172a", "#94a3b8"]], ["Peach", ["#fecaca", "#fdba74"]], ["Citrus", ["#65a30d", "#facc15", "#fb923c"]]];
const AT = [["50% 50%", "Center"], ["0% 0%", "Top left"], ["100% 0%", "Top right"], ["0% 100%", "Bottom left"], ["100% 100%", "Bottom right"], ["50% 0%", "Top"], ["50% 100%", "Bottom"]] as const;
const spread = (c: string[]) => c.map((color, i) => ({ id: i, color, pos: Math.round((i / (c.length - 1)) * 100) }));
export default function GradientGenerator() {
  const [type, setType] = useState<"linear" | "radial" | "conic">("linear"), [angle, setAngle] = useState(135), [stops, setStops] = useState<S[]>(spread(PRESETS[1][1])), [shape, setShape] = useState<"circle" | "ellipse">("circle"), [at, setAt] = useState<string>("50% 50%"), [rep, setRep] = useState(false), id = useRef(100);
  const css = gradientCss(type, angle, stops, shape, at, rep), sorted = [...stops].sort((a, b) => a.pos - b.pos), code = `background-color: ${sorted[0].color};\nbackground-image: ${css};`;
  const set = (i: number, p: Partial<S>) => setStops((s) => s.map((x) => (x.id === i ? { ...x, ...p } : x)));
  const add = () => { // halfway in the widest gap, with the color in between
    let k = 1; sorted.forEach((s, i) => { if (i && s.pos - sorted[i - 1].pos > sorted[k].pos - sorted[k - 1].pos) k = i; });
    const [a, b] = [sorted[k - 1], sorted[k]], m = hexToRgb(a.color)!.map((v, i) => (v + hexToRgb(b.color)![i]) / 2) as [number, number, number];
    setStops([...stops, { id: id.current++, color: rgbToHex(...m), pos: Math.round((a.pos + b.pos) / 2) }]);
  };
  return (
    <div className="space-y-6">
      <div className="h-56 rounded-2xl border border-slate-200 sm:h-72" role="img" aria-label="Preview of the gradient" style={{ background: css }} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <Segmented label="Type" value={type} onChange={setType} options={[["linear", "Linear"], ["radial", "Radial"], ["conic", "Conic"]]} />
          {type !== "radial" && <Slider label="Angle" value={angle} onChange={setAngle} min={0} max={360} step={5} format={(v) => `${v}°`} />}
          {type === "radial" && <Segmented label="Shape" value={shape} onChange={setShape} options={[["circle", "Circle"], ["ellipse", "Ellipse"]]} />}
          {type !== "linear" && <Select label="Center" value={at} onChange={setAt} options={AT} />}
          <Switch checked={rep} onChange={setRep}>Repeat (move the last stop below 100% to see it)</Switch>
          <div><p className="mb-1.5 text-sm font-semibold text-slate-800">Start from</p><div className="grid grid-cols-3 gap-2">{PRESETS.map(([n, c]) => <button key={n} type="button" onClick={() => setStops(spread(c))} className="overflow-hidden rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 hover:border-emerald-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40"><span className="block h-9" style={{ background: gradientCss("linear", 90, spread(c)) }} /><span className="block py-1.5">{n}</span></button>)}</div></div>
        </div>
        <div className="space-y-4">
          {stops.map((s, i) => (
            <div key={s.id} className="grid gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[11rem_1fr]">
              <ColorField label={`Color ${i + 1}`} value={s.color} onChange={(color) => set(s.id, { color })} />
              <div className="flex items-end gap-2"><div className="min-w-0 flex-1"><Slider label="Position" value={s.pos} onChange={(pos) => set(s.id, { pos })} min={0} max={100} format={(v) => `${v}%`} /></div>
                <Button variant="secondary" className="px-3" aria-label={`Remove color ${i + 1}`} disabled={stops.length < 3} onClick={() => setStops(stops.filter((x) => x.id !== s.id))}><Trash2 className="h-4 w-4" /></Button></div>
            </div>
          ))}
          <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={add} disabled={stops.length >= 8}><Plus className="h-4 w-4" />Add color</Button><Button variant="secondary" onClick={() => setStops(stops.map((s) => ({ ...s, pos: 100 - s.pos })))}><ArrowLeftRight className="h-4 w-4" />Reverse</Button></div>
        </div>
      </div>
      <div className="space-y-2"><div className="flex items-center justify-between gap-2"><h3 className="text-sm font-semibold text-slate-800">CSS</h3><CopyButton text={code} label="Copy CSS" /></div><CodeBox code={code} label="CSS code" /></div>
    </div>
  );
}
