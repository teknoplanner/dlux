"use client";
import React, { useState } from "react";
import { Textarea, Segmented, CopyButton } from "@/components/ui/form";
import { convertCase } from "@/lib/tools/calc";

const MODES = [["sentence", "Sentence case"], ["lower", "lowercase"], ["upper", "UPPERCASE"], ["title", "Title Case"], ["capitalized", "Capitalize Each"], ["alternating", "aLtErNaTiNg"], ["inverse", "iNVERSE"], ["camel", "camelCase"], ["snake", "snake_case"], ["kebab", "kebab-case"]] as const;

export default function CaseConverter() {
  const [t, setT] = useState("");
  const [mode, setMode] = useState<(typeof MODES)[number][0]>("title");
  const out = convertCase(t, mode);
  return (
    <div className="space-y-5">
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} placeholder="Paste text to convert" rows={6} />
      <Segmented label="Convert to" value={mode} onChange={setMode} options={MODES} />
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-800">Result</p>
          <CopyButton text={out} />
        </div>
        <output className="block min-h-[120px] whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-slate-50 p-4 text-[15px] text-slate-900">{out || <span className="text-slate-500">The converted text appears here.</span>}</output>
      </div>
    </div>
  );
}
