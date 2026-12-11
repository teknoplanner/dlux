"use client";
import React, { useEffect, useRef, useState } from "react";
import { Eraser, Trash2 } from "lucide-react";
import { Button, Input, Segmented, Slider } from "@/components/ui/form";
import { baseName } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib, openPdf, renderPage } from "./shared";

type Sig = { url: string; ratio: number }; // ratio = height / width
type Mark = { id: number; page: number; x: number; y: number; w: number; sig: Sig }; // x, y, w as fractions of the page width/height

const INKS = [["#0f172a", "Black"], ["#1d4ed8", "Blue"]] as const;

// Crop the transparent edges so the signature sits tight in its box.
function trim(c: HTMLCanvasElement): Sig | null {
  const g = c.getContext("2d")!, { width: w, height: h } = c, d = g.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const p = 6, o = document.createElement("canvas");
  o.width = x1 - x0 + p * 2; o.height = y1 - y0 + p * 2;
  o.getContext("2d")!.drawImage(c, x0 - p, y0 - p, o.width, o.height, 0, 0, o.width, o.height);
  return { url: o.toDataURL("image/png"), ratio: o.height / o.width };
}

function SignaturePad({ ink, onDone }: { ink: string; onDone: (s: Sig | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), last = useRef<[number, number] | null>(null);
  useEffect(() => { const c = ref.current!; c.width = c.offsetWidth * 2; c.height = c.offsetHeight * 2; }, []);
  const pt = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [(e.clientX - r.left) * 2, (e.clientY - r.top) * 2]; };
  const draw = (e: React.PointerEvent) => {
    if (!last.current) return;
    const g = ref.current!.getContext("2d")!, p = pt(e);
    g.strokeStyle = ink; g.lineWidth = 5; g.lineCap = "round"; g.lineJoin = "round";
    g.beginPath(); g.moveTo(...last.current); g.lineTo(...p); g.stroke(); last.current = p;
  };
  return (
    <div className="space-y-2">
      <canvas ref={ref} aria-label="Signature drawing area" className="h-40 w-full touch-none rounded-xl border-2 border-dashed border-slate-300 bg-white"
        onPointerDown={(e) => { ref.current!.setPointerCapture(e.pointerId); last.current = pt(e); draw(e); }}
        onPointerMove={draw} onPointerUp={() => { last.current = null; onDone(trim(ref.current!)); }} />
      <Button variant="secondary" onClick={() => { const c = ref.current!; c.getContext("2d")!.clearRect(0, 0, c.width, c.height); onDone(null); }}><Eraser className="h-4 w-4" />Clear</Button>
    </div>
  );
}

function typed(text: string, ink: string): Sig | null {
  if (!text.trim()) return null;
  const c = document.createElement("canvas"); c.width = 1200; c.height = 300;
  const g = c.getContext("2d")!;
  g.font = "italic 150px 'Segoe Script', 'Brush Script MT', 'Snell Roundhand', 'Apple Chancery', cursive";
  g.fillStyle = ink; g.textBaseline = "middle"; g.fillText(text.trim(), 20, 150, 1160);
  return trim(c);
}

export default function SignPdf() {
  const [file, setFile] = useState<File | null>(null), [bytes, setBytes] = useState<ArrayBuffer | null>(null), [pages, setPages] = useState<string[]>([]);
  const [mode, setMode] = useState<"draw" | "type">("draw"), [ink, setInk] = useState<string>(INKS[0][0]), [name, setName] = useState("");
  const [drawn, setDrawn] = useState<Sig | null>(null), [marks, setMarks] = useState<Mark[]>([]), [active, setActive] = useState<number | null>(null);
  const [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const drag = useRef<{ id: number; dx: number; dy: number; el: HTMLElement } | null>(null), nextId = useRef(1);
  const sig = mode === "draw" ? drawn : typed(name, ink);

  const load = async (f?: File) => {
    if (!f) return;
    setErr(""); setPages([]); setMarks([]); setBusy("Opening PDF…");
    try {
      const b = await f.arrayBuffer(), doc = await openPdf(b), out: string[] = [];
      for (let i = 0; i < doc.numPages; i++) { setBusy(`Loading page ${i + 1} of ${doc.numPages}…`); out.push((await renderPage(doc, i, 700, 1.5)).toDataURL("image/jpeg", 0.85)); }
      setFile(f); setBytes(b); setPages(out);
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };

  const place = (page: number, e: React.MouseEvent<HTMLDivElement>) => {
    if (!sig || drag.current) return;
    const r = e.currentTarget.getBoundingClientRect(), w = 0.3;
    const x = Math.min(1 - w, Math.max(0, (e.clientX - r.left) / r.width - w / 2));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height - (w * sig.ratio * r.width) / r.height / 2));
    const id = nextId.current++;
    setMarks((m) => [...m, { id, page, x, y, w, sig }]); setActive(id);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const r = d.el.parentElement!.getBoundingClientRect();
    setMarks((m) => m.map((k) => k.id === d.id ? { ...k, x: Math.min(1 - k.w, Math.max(0, (e.clientX - r.left) / r.width - d.dx)), y: Math.min(0.99, Math.max(0, (e.clientY - r.top) / r.height - d.dy)) } : k));
  };

  const save = async () => {
    setErr(""); setBusy("Signing…");
    try {
      const doc = await loadPdfLib(bytes!), cache = new Map<string, Awaited<ReturnType<typeof doc.embedPng>>>();
      for (const m of marks) {
        const img = cache.get(m.sig.url) ?? await doc.embedPng(m.sig.url);
        cache.set(m.sig.url, img);
        const p = doc.getPage(m.page), box = p.getCropBox(), w = m.w * box.width, h = w * m.sig.ratio;
        p.drawImage(img, { x: box.x + m.x * box.width, y: box.y + box.height - m.y * box.height - h, width: w, height: h });
      }
      download(await doc.save(), `${baseName(file!.name)}-signed.pdf`);
    } catch (e) { setErr((e as Error).message); }
    setBusy("");
  };
  const act = marks.find((m) => m.id === active);

  return (
    <div className="space-y-5">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => load(f[0])} title={file ? file.name : "Choose the PDF to sign"} hint={file ? `${pages.length} pages. Choose another file to start over.` : "Then create your signature and tap where it goes."} />
      <Err msg={err} />
      {busy && <Working text={busy} />}
      {pages.length > 0 && (
        <div className="live-in space-y-5">
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold text-slate-900">1. Your signature</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Segmented value={mode} onChange={setMode} options={[["draw", "Draw"], ["type", "Type"]]} />
              <Segmented value={ink} onChange={setInk} options={INKS} />
            </div>
            {mode === "draw" ? <SignaturePad key={ink} ink={ink} onDone={setDrawn} /> : (
              <>
                <Input label="Your name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Type your name" maxLength={40} />
                {sig && <img src={sig.url} alt="Typed signature preview" className="h-16 max-w-full rounded-lg border border-slate-200 bg-white object-contain p-2" />}
              </>
            )}
          </section>

          <section className="space-y-3">
            <h3 className="font-semibold text-slate-900">2. Tap the page where it goes</h3>
            <p className="text-sm text-slate-600">{sig ? "Tap to add it. Drag a signature to move it; select it to resize or delete." : "Draw or type your signature first."}</p>
            {act && (
              <div className="live-in sticky top-20 z-10 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-md">
                <div className="min-w-[12rem] flex-1"><Slider label="Size" value={Math.round(act.w * 100)} min={8} max={80} onChange={(v) => setMarks((m) => m.map((k) => k.id === act.id ? { ...k, w: v / 100, x: Math.min(k.x, 1 - v / 100) } : k))} format={(v) => `${v}%`} /></div>
                <Button variant="secondary" onClick={() => { setMarks((m) => m.filter((k) => k.id !== act.id)); setActive(null); }}><Trash2 className="h-4 w-4" />Delete</Button>
              </div>
            )}
            <ol className="space-y-4">
              {pages.map((src, i) => (
                <li key={i}>
                  <div className={`relative mx-auto max-w-[700px] select-none overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm ${sig ? "cursor-crosshair" : ""}`} onClick={(e) => place(i, e)} onPointerMove={move} onPointerUp={() => setTimeout(() => { drag.current = null; }, 0)}>
                    <img src={src} alt={`Page ${i + 1}`} className="block w-full" draggable={false} />
                    {marks.filter((m) => m.page === i).map((m) => (
                      <img key={m.id} src={m.sig.url} alt="Signature" draggable={false}
                        className={`absolute cursor-move touch-none rounded ${m.id === active ? "outline outline-2 outline-emerald-600" : "hover:outline hover:outline-1 hover:outline-slate-400"}`}
                        style={{ left: `${m.x * 100}%`, top: `${m.y * 100}%`, width: `${m.w * 100}%` }}
                        onClick={(e) => e.stopPropagation()}
                        onPointerDown={(e) => {
                          e.stopPropagation(); setActive(m.id);
                          const r = e.currentTarget.parentElement!.getBoundingClientRect();
                          e.currentTarget.parentElement!.setPointerCapture(e.pointerId);
                          drag.current = { id: m.id, el: e.currentTarget, dx: (e.clientX - r.left) / r.width - m.x, dy: (e.clientY - r.top) / r.height - m.y };
                        }} />
                    ))}
                  </div>
                  <p className="mt-1 text-center text-xs tabular-nums text-slate-500">Page {i + 1}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="sticky bottom-3 z-10">
            {busy ? <Working text={busy} /> : <Button onClick={save} disabled={!marks.length} className="w-full shadow-lg">{marks.length ? `Download signed PDF (${marks.length} signature${marks.length > 1 ? "s" : ""})` : "Add a signature to a page"}</Button>}
          </div>
        </div>
      )}
      <Private />
    </div>
  );
}
