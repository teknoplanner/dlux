"use client";
import React, { useState } from "react";
import { CopyButton, Segmented, Switch, Textarea } from "@/components/ui/form";
import { htmlEncode } from "@/lib/tools/calc3";

function decode(s: string) { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; }

export default function HtmlEntities() {
  const [mode, setMode] = useState<"enc" | "dec">("enc"), [t, setT] = useState(""), [all, setAll] = useState(false);
  const out = mode === "enc" ? htmlEncode(t, all) : decode(t);
  return (
    <div className="space-y-4">
      <Segmented value={mode} onChange={setMode} options={[["enc", "Encode"], ["dec", "Decode"]]} />
      <Textarea label={mode === "enc" ? "Text or HTML" : "Text with entities"} value={t} onChange={(e) => setT(e.target.value)} rows={6} />
      {mode === "enc" && <Switch checked={all} onChange={setAll}>Also encode non-ASCII characters (é, ü, emoji)</Switch>}
      <Textarea label="Result" value={out} readOnly rows={6} />
      <CopyButton text={out} />
    </div>
  );
}
