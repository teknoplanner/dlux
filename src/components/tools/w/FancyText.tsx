"use client";
import React, { useState } from "react";
import { CopyButton, Input } from "@/components/ui/form";
import { FANCY_STYLES, fancy } from "@/lib/tools/calc4";

export default function FancyText() {
  const [t, setT] = useState("Lucky Player 99");
  return (
    <div className="space-y-4">
      <Input label="Your text" value={t} onChange={(e) => setT(e.target.value)} maxLength={200} />
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-2 sm:grid-cols-2">
        {FANCY_STYLES.map((s) => {
          const out = fancy(t, s);
          return (
            <li key={s} className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="min-w-0 flex-1"><p className="text-xs text-slate-600">{s}</p><p className="truncate text-lg text-slate-900">{out || " "}</p></div>
              <CopyButton text={out} />
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-slate-600">These are Unicode symbols, not a font, so they paste into Instagram, TikTok, game names and bios. Screen readers may read them oddly, so keep important words plain.</p>
    </div>
  );
}
