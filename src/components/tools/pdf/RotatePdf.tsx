"use client";
import React, { useState } from "react";
import { RotateCcw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/form";
import { baseName, kb } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib, usePdf } from "./shared";

export default function RotatePdf() {
  const pdf = usePdf(150);
  const [turn, setTurn] = useState<Record<number, number>>({}), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const spin = (i: number, d: number) => setTurn((t) => ({ ...t, [i]: ((t[i] ?? 0) + d + 360) % 360 }));
  const all = (d: number) => setTurn((t) => Object.fromEntries(Array.from({ length: pdf.total }, (_, i) => [i, ((t[i] ?? 0) + d + 360) % 360])));
  const changed = Object.values(turn).some(Boolean);

  const save = async () => {
    setErr(""); setBusy(true);
    try {
      const { degrees } = await import("pdf-lib");
      const doc = await loadPdfLib(pdf.bytes!);
      doc.getPages().forEach((p, i) => { if (turn[i]) p.setRotation(degrees((p.getRotation().angle + turn[i]) % 360)); });
      download(await doc.save(), `${baseName(pdf.file!.name)}-rotated.pdf`);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => { setTurn({}); pdf.load(f[0]); }} title={pdf.file ? pdf.file.name : "Choose a PDF or drop it here"} hint={pdf.file ? `${pdf.total} pages · ${kb(pdf.file.size)}` : "Fix sideways or upside-down scans, page by page or all at once."} />
      <Err msg={pdf.err || err} />
      {pdf.opening && <Working text="Opening PDF…" />}
      {pdf.total > 0 && (
        <div className="live-in space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => all(-90)}><RotateCcw className="h-4 w-4" />All left</Button>
            <Button variant="secondary" onClick={() => all(90)}><RotateCw className="h-4 w-4" />All right</Button>
            {changed && <Button variant="secondary" onClick={() => setTurn({})}>Reset</Button>}
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {Array.from({ length: pdf.total }, (_, i) => (
              <li key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex aspect-square items-center justify-center bg-slate-50 p-2">
                  {pdf.thumbs[i]
                    ? <img src={pdf.thumbs[i]} alt={`Page ${i + 1}`} className="max-h-full max-w-full shadow-sm transition-transform duration-300" style={{ transform: `rotate(${turn[i] ?? 0}deg)` }} />
                    : <span className="h-3/4 w-1/2 animate-pulse rounded bg-slate-200" />}
                </div>
                <div className="flex items-center border-t border-slate-100">
                  <button type="button" aria-label={`Rotate page ${i + 1} left`} onClick={() => spin(i, -90)} className="flex h-11 flex-1 items-center justify-center text-slate-600 hover:bg-slate-50"><RotateCcw className="h-4 w-4" /></button>
                  <span className="text-xs tabular-nums text-slate-500">{i + 1}</span>
                  <button type="button" aria-label={`Rotate page ${i + 1} right`} onClick={() => spin(i, 90)} className="flex h-11 flex-1 items-center justify-center text-slate-600 hover:bg-slate-50"><RotateCw className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>
          {busy ? <Working text="Saving…" /> : <Button onClick={save} disabled={!changed} className="w-full sm:w-auto">{changed ? "Download rotated PDF" : "Rotate a page first"}</Button>}
        </div>
      )}
      <Private />
    </div>
  );
}
