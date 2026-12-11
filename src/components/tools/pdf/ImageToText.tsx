"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Select, Textarea } from "@/components/ui/form";
import { Err, FileDrop, Private, download } from "./shared";

// Tesseract.js is loaded from jsDelivr at first use (pinned version), so it never weighs on the page bundle.
const TESS = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.esm.min.js";
type Worker = { recognize: (i: File | HTMLCanvasElement) => Promise<{ data: { text: string; confidence: number } }>; terminate: () => Promise<void> };
type Tess = { createWorker: (lang: string, oem: number, o: { logger: (m: { status: string; progress: number }) => void }) => Promise<Worker> };

const LANGS = [
  ["eng", "English"], ["ind", "Indonesian"], ["eng+ind", "English + Indonesian"], ["msa", "Malay"], ["spa", "Spanish"], ["fra", "French"], ["deu", "German"],
  ["por", "Portuguese"], ["ita", "Italian"], ["nld", "Dutch"], ["rus", "Russian"], ["tur", "Turkish"], ["vie", "Vietnamese"], ["tha", "Thai"],
  ["jpn", "Japanese"], ["kor", "Korean"], ["chi_sim", "Chinese (Simplified)"], ["chi_tra", "Chinese (Traditional)"], ["ara", "Arabic"], ["hin", "Hindi"],
] as const;
const STATUS: Record<string, string> = { "loading tesseract core": "Loading the text engine", "initializing tesseract": "Starting up", "loading language traineddata": "Downloading language data", "initializing api": "Starting up", "recognizing text": "Reading text" };

export default function ImageToText() {
  const [file, setFile] = useState<File | null>(null), [url, setUrl] = useState(""), [lang, setLang] = useState("eng");
  const [text, setText] = useState(""), [conf, setConf] = useState(0), [prog, setProg] = useState<[string, number] | null>(null), [err, setErr] = useState("");
  const worker = useRef<{ lang: string; w: Promise<Worker> } | null>(null);
  useEffect(() => () => { worker.current?.w.then((w) => w.terminate()); }, []);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  // Paste a screenshot straight from the clipboard.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => { const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith("image/")); if (f) pick(f); };
    window.addEventListener("paste", onPaste); return () => window.removeEventListener("paste", onPaste);
  });

  const getWorker = (l: string) => {
    if (worker.current?.lang !== l) {
      worker.current?.w.then((w) => w.terminate());
      worker.current = { lang: l, w: import(/* webpackIgnore: true */ TESS).then((m) => ((m.default ?? m) as Tess).createWorker(l, 1, { logger: (m) => setProg([STATUS[m.status] ?? "Working", m.progress]) })) };
      worker.current.w.catch(() => { worker.current = null; });
    }
    return worker.current.w;
  };
  const run = async (f = file, l = lang) => {
    if (!f) return;
    setErr(""); setText(""); setProg(["Loading the text engine", 0]);
    try {
      const { data } = await (await getWorker(l)).recognize(f);
      setText(data.text.trim()); setConf(Math.round(data.confidence));
      if (!data.text.trim()) setErr("No text was found. Try a sharper, well-lit image, or pick the right language.");
    } catch { setErr("The text engine could not start. Check your connection and try again."); }
    setProg(null);
  };
  const pick = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErr("Choose an image file: JPG, PNG, WebP or a screenshot."); return; }
    setFile(f); setUrl(URL.createObjectURL(f)); run(f);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="image/*" onFiles={(f) => pick(f[0])} title={file ? file.name : "Choose an image, drop it, or paste a screenshot"} hint="Photos of documents, screenshots, receipts, signs. Ctrl+V or ⌘V pastes from the clipboard." />
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <Select label="Language in the image" value={lang} onChange={(v) => { setLang(v); if (file) run(file, v); }} options={LANGS} />
        {file && !prog && <Button variant="secondary" onClick={() => run()}>Read again</Button>}
      </div>
      <Err msg={err} />
      {prog && (
        <div className="space-y-1.5" aria-live="polite">
          <div className="flex justify-between text-sm text-slate-600"><span>{prog[0]}…</span><span className="tabular-nums">{Math.round(prog[1] * 100)}%</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="live-bar h-full rounded-full bg-emerald-600" style={{ width: `${Math.max(4, prog[1] * 100)}%` }} /></div>
          <p className="text-xs text-slate-500">The first run downloads the engine and language data (a few MB). After that it is much faster.</p>
        </div>
      )}
      {file && (
        <div className="grid gap-4 md:grid-cols-2">
          <img src={url} alt="Your image" className="max-h-96 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain" />
          <div className="space-y-2">
            <Textarea label={text ? `Text found${conf ? ` (confidence ${conf}%)` : ""}` : "Text found"} rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder={prog ? "Reading…" : "The text appears here. You can edit it."} />
            <div className="flex gap-2">
              <CopyButton text={text} />
              <Button variant="secondary" disabled={!text} onClick={() => download(new Blob([text], { type: "text/plain" }), `${file.name.replace(/\.[^.]+$/, "")}.txt`)}><Download className="h-4 w-4" />.txt</Button>
            </div>
          </div>
        </div>
      )}
      <Private />
    </div>
  );
}
