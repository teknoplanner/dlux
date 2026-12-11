"use client";
import React, { useState } from "react";
import { Button, Checkbox, CopyButton, Segmented, Slider } from "@/components/ui/form";
import { lorem } from "@/lib/tools/calc2";

export default function LoremIpsum() {
  const [kind, setKind] = useState<"paragraphs" | "sentences" | "words">("paragraphs"), [n, setN] = useState(3), [classic, setClassic] = useState(true), [seed, setSeed] = useState(1);
  const out = lorem(kind, n, classic, seed);
  return (
    <div className="space-y-4">
      <Segmented label="Generate" value={kind} onChange={(k) => { setKind(k); setN(k === "words" ? 50 : 3); }} options={[["paragraphs", "Paragraphs"], ["sentences", "Sentences"], ["words", "Words"]]} />
      <Slider label="How many" value={n} onChange={setN} min={1} max={kind === "words" ? 500 : 20} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Checkbox checked={classic} onChange={setClassic}>Start with “Lorem ipsum dolor sit amet”</Checkbox>
        <div className="flex gap-2"><Button variant="secondary" onClick={() => setSeed((s) => s + 1)}>New text</Button><CopyButton text={out} /></div>
      </div>
      <output className="block max-h-[420px] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-[15px] leading-relaxed text-slate-900">{out}</output>
    </div>
  );
}
