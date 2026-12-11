"use client";
import React, { useEffect, useState } from "react";
import { CopyButton, Segmented, Textarea } from "@/components/ui/form";

const ALGS = ["SHA-1", "SHA-256", "SHA-384", "SHA-512"] as const;
const hex = (b: ArrayBuffer) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

export default function HashGenerator() {
  const [t, setT] = useState("hello"), [file, setFile] = useState<File | null>(null), [src, setSrc] = useState<"text" | "file">("text"), [out, setOut] = useState<Record<string, string>>({});
  useEffect(() => {
    let live = true;
    (async () => {
      const data = src === "file" ? (file ? await file.arrayBuffer() : null) : new TextEncoder().encode(t);
      if (!data) return setOut({});
      const r: Record<string, string> = {};
      for (const a of ALGS) r[a] = hex(await crypto.subtle.digest(a, data));
      if (live) setOut(r);
    })();
    return () => { live = false; };
  }, [t, file, src]);
  return (
    <div className="space-y-4">
      <Segmented value={src} onChange={setSrc} options={[["text", "Text"], ["file", "File"]]} />
      {src === "text" ? <Textarea label="Text" value={t} onChange={(e) => setT(e.target.value)} rows={4} /> : (
        <label className="flex min-h-[6rem] cursor-pointer items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 text-center font-semibold hover:border-emerald-600 focus-within:border-emerald-600">
          {file ? `${file.name} (${Math.round(file.size / 1024)} KB)` : "Choose a file to check its checksum"}
          <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
      )}
      <ul className="space-y-2">
        {ALGS.map((a) => (
          <li key={a} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-slate-800">{a}</span>{out[a] && <CopyButton text={out[a]} />}</div>
            <p className="mt-1 break-all font-mono text-sm text-slate-700">{out[a] ?? "–"}</p>
          </li>
        ))}
      </ul>
      <p className="text-sm text-slate-600">MD5 is not offered: it is broken for security and browsers do not include it. Use SHA-256.</p>
    </div>
  );
}
