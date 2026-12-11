"use client";
import React, { useState } from "react";
import { CopyButton, Segmented, Textarea } from "@/components/ui/form";

const enc = (s: string) => { const b = new TextEncoder().encode(s); let bin = ""; b.forEach((x) => (bin += String.fromCharCode(x))); return btoa(bin); };
const dec = (s: string) => { const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/").replace(/\s/g, "")); return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))); };

export default function Base64Tool() {
  const [t, setT] = useState("Hello, world!"), [mode, setMode] = useState<"enc" | "dec">("enc");
  let out = "", err = "";
  try { out = t ? (mode === "enc" ? enc(t) : dec(t)) : ""; } catch { err = "This is not valid Base64, or it is binary data rather than text."; }
  return (
    <div className="space-y-4">
      <Segmented label="Mode" value={mode} onChange={(m) => { setMode(m); if (out) setT(out); }} options={[["enc", "Encode"], ["dec", "Decode"]]} />
      <Textarea label={mode === "enc" ? "Text" : "Base64"} value={t} onChange={(e) => setT(e.target.value)} rows={6} spellCheck={false} />
      {err ? <p role="alert" className="rounded-xl bg-rose-50 p-4 text-rose-800">{err}</p> : (
        <div>
          <div className="mb-1.5 flex items-center justify-between"><p className="text-sm font-semibold text-slate-800">{mode === "enc" ? "Base64" : "Text"}</p><CopyButton text={out} /></div>
          <output className="block min-h-[100px] whitespace-pre-wrap break-all rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-sm text-slate-900">{out}</output>
        </div>
      )}
    </div>
  );
}
