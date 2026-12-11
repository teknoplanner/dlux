"use client";
import React, { useState } from "react";
import { CopyButton, Segmented, Textarea } from "@/components/ui/form";
import { binaryToText, textToBinary } from "@/lib/tools/calc4";

export default function TextToBinary() {
  const [mode, setMode] = useState<"to" | "from">("to"), [t, setT] = useState("Hello");
  const out = mode === "to" ? textToBinary(t) : binaryToText(t);
  return (
    <div className="space-y-4">
      <Segmented value={mode} onChange={(m) => { setMode(m); setT(m === "from" ? textToBinary(t) : binaryToText(t) ?? ""); }} options={[["to", "Text to binary"], ["from", "Binary to text"]]} />
      <Textarea label={mode === "to" ? "Text" : "Binary (8 bits per byte)"} value={t} onChange={(e) => setT(e.target.value)} rows={4} className={mode === "from" ? "font-mono" : ""} />
      {out === null ? <p role="alert" className="text-sm text-rose-700">Use only 0 and 1, in groups of 8 bits.</p> : (
        <>
          <div className="break-words rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-slate-900" aria-live="polite">{out || "…"}</div>
          <CopyButton text={out} />
        </>
      )}
    </div>
  );
}
