"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { ratioOf } from "@/lib/tools/calc2";
import { fmt } from "@/lib/tools/client";

const PRESETS = [["16:9", "16:9"], ["9:16", "9:16"], ["4:3", "4:3"], ["1:1", "1:1"], ["4:5", "4:5"], ["21:9", "21:9"]] as const;

export default function AspectRatio() {
  const [w, setW] = useState("1920"), [h, setH] = useState("1080"), [nw, setNw] = useState("1280");
  const r = ratioOf(Math.round(+w), Math.round(+h));
  const setPreset = (p: string) => { const [a, b] = p.split(":").map(Number); setH(String(Math.round((+w * b) / a))); };
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Width" type="number" suffix="px" value={w} onChange={(e) => setW(e.target.value)} />
        <Input label="Height" type="number" suffix="px" value={h} onChange={(e) => setH(e.target.value)} />
      </div>
      <Segmented label="Or keep the width and use a common ratio" value={(r ? `${r[0]}:${r[1]}` : "") as string} onChange={setPreset} options={PRESETS} />
      <Input label="Resize to width" type="number" suffix="px" value={nw} onChange={(e) => setNw(e.target.value)} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Aspect ratio" value={r ? `${r[0]}:${r[1]}` : "–"} strong />
        <Stat label="As a decimal" value={fmt(+w / +h, 4)} />
        <Stat label={`Height at ${nw || 0} px wide`} value={`${fmt((+nw * +h) / +w, 0)} px`} />
      </div>
    </div>
  );
}
