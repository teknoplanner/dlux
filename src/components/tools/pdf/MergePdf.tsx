"use client";
import React, { useState } from "react";
import { ArrowDown, ArrowUp, FileText, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/form";
import { kb } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib } from "./shared";

type Item = { id: string; file: File; pages: number };

export default function MergePdf() {
  const [items, setItems] = useState<Item[]>([]), [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const add = async (files: File[]) => {
    setErr("");
    const pdfs = files.filter((f) => f.type === "application/pdf" || /\.pdf$/i.test(f.name));
    if (pdfs.length < files.length) setErr("Only PDF files can be added. Other files were skipped.");
    setBusy("Reading files…");
    const next: Item[] = [];
    for (const f of pdfs) {
      try { next.push({ id: `${f.name}-${f.size}-${Math.random()}`, file: f, pages: (await loadPdfLib(await f.arrayBuffer())).getPageCount() }); }
      catch (e) { setErr(`${f.name}: ${(e as Error).message}`); }
    }
    setItems((x) => [...x, ...next]); setBusy("");
  };
  const move = (i: number, d: number) => setItems((x) => { const y = [...x]; [y[i], y[i + d]] = [y[i + d], y[i]]; return y; });
  const merge = async () => {
    setErr(""); setBusy("Merging…");
    try {
      const { PDFDocument } = await import("pdf-lib");
      const out = await PDFDocument.create();
      for (const it of items) {
        const src = await loadPdfLib(await it.file.arrayBuffer());
        (await out.copyPages(src, src.getPageIndices())).forEach((p) => out.addPage(p));
      }
      download(await out.save(), "merged.pdf");
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  const total = items.reduce((s, i) => s + i.pages, 0);

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" multiple onFiles={add} title={items.length ? "Add more PDFs" : "Choose PDF files or drop them here"} hint="Pick two or more. You can reorder them below." />
      <Err msg={err} />
      {items.length > 0 && (
        <ol className="live-in divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {items.map((it, i) => (
            <li key={it.id} className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
              <span className="w-5 text-right text-sm tabular-nums text-slate-400">{i + 1}</span>
              <FileText className="h-5 w-5 shrink-0 text-red-600" aria-hidden />
              <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-slate-900">{it.file.name}</span><span className="text-xs text-slate-500">{it.pages} page{it.pages > 1 ? "s" : ""} · {kb(it.file.size)}</span></span>
              <span className="flex shrink-0">
                <Button variant="secondary" className="px-3" aria-label={`Move ${it.file.name} up`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp className="h-4 w-4" /></Button>
                <Button variant="secondary" className="ml-1 px-3" aria-label={`Move ${it.file.name} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}><ArrowDown className="h-4 w-4" /></Button>
                <Button variant="secondary" className="ml-1 px-3" aria-label={`Remove ${it.file.name}`} onClick={() => setItems((x) => x.filter((y) => y.id !== it.id))}><Trash2 className="h-4 w-4" /></Button>
              </span>
            </li>
          ))}
        </ol>
      )}
      {busy ? <Working text={busy} /> : (
        <Button onClick={merge} disabled={items.length < 2} className="w-full sm:w-auto">
          {items.length < 2 ? "Add at least 2 PDFs" : `Merge ${items.length} files (${total} pages)`}
        </Button>
      )}
      <Private />
    </div>
  );
}
