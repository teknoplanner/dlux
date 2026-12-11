"use client";
import React, { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button, Input } from "@/components/ui/form";
import { baseName, formatRanges, kb, parseRanges } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib, openPdf, renderPage } from "./shared";

export default function SplitPdf() {
  const [file, setFile] = useState<File | null>(null), [bytes, setBytes] = useState<ArrayBuffer | null>(null);
  const [thumbs, setThumbs] = useState<string[]>([]), [total, setTotal] = useState(0);
  const [sel, setSel] = useState<number[]>([]), [range, setRange] = useState(""), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const job = useRef(0);

  const load = async (f?: File) => {
    if (!f) return;
    const id = ++job.current;
    setErr(""); setThumbs([]); setSel([]); setRange(""); setTotal(0); setBusy("Opening PDF…");
    try {
      const b = await f.arrayBuffer(), doc = await openPdf(b);
      setFile(f); setBytes(b); setTotal(doc.numPages); setBusy("");
      for (let i = 0; i < doc.numPages && id === job.current; i++) {
        const c = await renderPage(doc, i, 150, 1.5);
        const url = c.toDataURL("image/jpeg", 0.7);
        if (id === job.current) setThumbs((t) => [...t, url]);
      }
    } catch (e) { setErr((e as Error).message); setBusy(""); }
  };
  useEffect(() => () => { job.current++; }, []);

  const toggle = (i: number) => setSel((s) => { const n = s.includes(i) ? s.filter((x) => x !== i) : [...s, i].sort((a, b) => a - b); setRange(formatRanges(n)); return n; });
  const typed = (v: string) => { setRange(v); try { setSel(parseRanges(v, total)); setErr(""); } catch (e) { if (v.trim()) setErr((e as Error).message); } };

  const build = async (pages: number[], name: string) => {
    const { PDFDocument } = await import("pdf-lib");
    const src = await loadPdfLib(bytes!), out = await PDFDocument.create();
    (await out.copyPages(src, pages)).forEach((p) => out.addPage(p));
    download(await out.save(), name);
  };
  const run = async (mode: "extract" | "remove" | "each") => {
    setErr(""); setBusy(mode === "each" ? "Splitting…" : "Building PDF…");
    const name = baseName(file!.name);
    try {
      if (mode === "extract") await build(sel, `${name}-pages-${formatRanges(sel).replace(/[, ]+/g, "_")}.pdf`);
      if (mode === "remove") await build([...Array(total).keys()].filter((i) => !sel.includes(i)), `${name}-edited.pdf`);
      if (mode === "each") for (const i of sel) { await build([i], `${name}-page-${i + 1}.pdf`); await new Promise((r) => setTimeout(r, 350)); }
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => load(f[0])} title={file ? file.name : "Choose a PDF or drop it here"} hint={file ? `${total} pages · ${kb(file.size)}. Tap pages to select them.` : "Then tap the pages you want, or type a range."} />
      <Err msg={err} />
      {total > 0 && (
        <div className="live-in space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <Input label="Pages" placeholder="e.g. 1-3, 5, 8-" value={range} onChange={(e) => typed(e.target.value)} />
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => { const a = [...Array(total).keys()]; setSel(a); setRange(formatRanges(a)); }}>All</Button>
              <Button variant="secondary" onClick={() => { setSel([]); setRange(""); }}>None</Button>
            </div>
          </div>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {Array.from({ length: total }, (_, i) => {
              const on = sel.includes(i);
              return (
                <li key={i}>
                  <button type="button" onClick={() => toggle(i)} aria-pressed={on} aria-label={`Page ${i + 1}`}
                    className={`relative block w-full overflow-hidden rounded-xl border-2 bg-white transition focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/20 ${on ? "border-emerald-600 shadow-md" : "border-slate-200 hover:border-slate-400"}`}>
                    {thumbs[i] ? <img src={thumbs[i]} alt="" className="thumb-in aspect-[3/4] w-full object-contain" /> : <span className="block aspect-[3/4] w-full animate-pulse bg-slate-100" />}
                    <span className={`absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 ${on ? "border-emerald-600 bg-emerald-600 text-white" : "border-slate-300 bg-white/90"}`}>{on && <Check className="h-3.5 w-3.5" />}</span>
                    <span className="block border-t border-slate-100 py-1 text-xs tabular-nums text-slate-600">{i + 1}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {busy ? <Working text={busy} /> : (
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button onClick={() => run("extract")} disabled={!sel.length}>{sel.length ? `Extract ${sel.length} page${sel.length > 1 ? "s" : ""}` : "Select pages first"}</Button>
              <Button variant="secondary" onClick={() => run("remove")} disabled={!sel.length || sel.length === total}>Delete selected, keep the rest</Button>
              <Button variant="secondary" onClick={() => run("each")} disabled={!sel.length || sel.length > 30}>One file per page</Button>
            </div>
          )}
        </div>
      )}
      {!total && busy && <Working text={busy} />}
      <Private />
    </div>
  );
}
