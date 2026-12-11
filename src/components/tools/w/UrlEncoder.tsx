"use client";
import React, { useState } from "react";
import { CopyButton, Segmented, Textarea } from "@/components/ui/form";

export default function UrlEncoder() {
  const [t, setT] = useState("name=Zoë & friends?/page 2"), [mode, setMode] = useState<"enc" | "dec">("enc"), [part, setPart] = useState<"component" | "full">("component");
  let out = "", err = "";
  try { out = mode === "enc" ? (part === "component" ? encodeURIComponent(t) : encodeURI(t)) : (part === "component" ? decodeURIComponent(t.replace(/\+/g, " ")) : decodeURI(t)); }
  catch { err = "This text has a % sign that is not followed by a valid code."; }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Mode" value={mode} onChange={setMode} options={[["enc", "Encode"], ["dec", "Decode"]]} />
        <Segmented label="Treat as" value={part} onChange={setPart} options={[["component", "Query value"], ["full", "Whole URL"]]} />
      </div>
      <Textarea label="Input" value={t} onChange={(e) => setT(e.target.value)} rows={5} spellCheck={false} />
      {err ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-800">{err}</p> : (
        <div>
          <div className="mb-1.5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-800">Result</p><CopyButton text={out} /></div>
          <output className="block min-h-[80px] break-all rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-900">{out}</output>
        </div>
      )}
    </div>
  );
}
