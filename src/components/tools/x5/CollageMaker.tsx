"use client";
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, Trash2 } from "lucide-react";
import { Button, Segmented, Select, Slider } from "@/components/ui/form";
import { LAYOUTS, cellRect, cover } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { ColorField, Note, canvas, readImage, samplePhoto, toBlob, type Pic } from "./shared";

type Shot = Pic & { id: number; fx: number; fy: number };
const RATIOS = { "1": "1:1", "0.8": "4:5", "1.7778": "16:9", "0.5625": "9:16", "1.5": "3:2" }, MAX = 9;
export default function CollageMaker() {
  const [shots, setShots] = useState<Shot[]>([]), [sample, setSample] = useState(true), [lay, setLay] = useState(0), [ratio, setRatio] = useState("1"), [gap, setGap] = useState(15), [radius, setRadius] = useState(10), [bg, setBg] = useState("#ffffff");
  const [size, setSize] = useState(3000), [sel, setSel] = useState(0), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const view = useRef<HTMLCanvasElement>(null), next = useRef(1), all = useRef<string[]>([]), alive = useRef(true);
  const layouts = LAYOUTS[Math.max(1, shots.length)], cells = layouts[lay] ?? layouts[0], cur = shots[sel], r = +ratio;
  const add = async (files: Blob[], isSample = false) => {
    const room = MAX - (sample ? 0 : shots.length), got: Shot[] = []; let bad = 0;
    for (const f of files.slice(0, room)) try { const p = await readImage(f, f instanceof File ? f.name : "Sample"); all.current.push(p.url); got.push({ ...p, id: next.current++, fx: 0.5, fy: 0.5 }); } catch { bad++; }
    if (!alive.current) return got.forEach((p) => URL.revokeObjectURL(p.url));
    setErr([bad && `${bad} file${bad > 1 ? "s" : ""} could not be opened as an image.`, files.length > room && `A collage holds up to ${MAX} photos, so the rest was skipped.`].filter(Boolean).join(" "));
    if (!got.length) return;
    setShots((s) => (sample ? got : [...s, ...got].slice(0, MAX))); setSample(isSample); setLay(0); setSel(0);
  };
  useEffect(() => {
    alive.current = true; Promise.all([0, 1, 2, 3].map(samplePhoto)).then((b) => { if (alive.current) add(b.filter((x): x is Blob => !!x), true); });
    return () => { alive.current = false; all.current.forEach((u) => URL.revokeObjectURL(u)); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const draw = (long: number) => {
    const W = r >= 1 ? long : long * r, H = r >= 1 ? long / r : long, [c, g] = canvas(W, H), k = long / 1000; g.fillStyle = bg; g.fillRect(0, 0, W, H);
    shots.forEach((s, i) => {
      const b = cellRect(cells[i], W, H, gap * k), q = cover(s.w, s.h, b.w, b.h, s.fx, s.fy), rad = Math.min(radius * k * 2, b.w / 2, b.h / 2);
      g.save(); g.beginPath(); g.moveTo(b.x + rad, b.y); g.arcTo(b.x + b.w, b.y, b.x + b.w, b.y + b.h, rad); g.arcTo(b.x + b.w, b.y + b.h, b.x, b.y + b.h, rad); g.arcTo(b.x, b.y + b.h, b.x, b.y, rad); g.arcTo(b.x, b.y, b.x + b.w, b.y, rad); g.closePath(); g.clip();
      g.drawImage(s.img, q.x, q.y, q.w, q.h, b.x, b.y, b.w, b.h); g.restore();
    });
    return c;
  };
  useEffect(() => { const v = view.current; if (!v || !shots.length) return; const c = draw(1000); v.width = c.width; v.height = c.height; v.getContext("2d")!.drawImage(c, 0, 0); });
  const swap = (d: number) => { const to = sel + d; if (to < 0 || to >= shots.length) return; setShots((s) => { const a = [...s]; [a[sel], a[to]] = [a[to], a[sel]]; return a; }); setSel(to); };
  const focus = (k: "fx" | "fy") => (v: number) => setShots((s) => s.map((x, i) => (i === sel ? { ...x, [k]: v / 100 } : x)));
  const hit = (e: React.MouseEvent) => { const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height, i = cells.findIndex(([a, c, w, h]) => x >= a && x < a + w && y >= c && y < c + h); if (i >= 0) setSel(i); };
  const save = () => { setBusy(true); setTimeout(async () => { const b = await toBlob(draw(size), "image/jpeg", 0.93); setBusy(false); if (b) download(b, "collage.jpg"); else setErr("Your browser could not create a file this large. Pick a smaller size."); }, 50); };
  const o = cur && cells[sel] ? (() => { const b = cellRect(cells[sel], r >= 1 ? 1000 : 1000 * r, r >= 1 ? 1000 / r : 1000, gap), q = cover(cur.w, cur.h, b.w, b.h); return { x: q.w < cur.w - 1, y: q.h < cur.h - 1 }; })() : null;
  return (
    <div className="space-y-5">
      <FileDrop accept="image/*" multiple onFiles={(f) => add(f)} title={sample ? "Choose photos" : `${shots.length} photo${shots.length === 1 ? "" : "s"} added`} hint={sample ? "Up to 9 photos. The pictures below are samples." : "Add more photos, up to 9."} />
      <Err msg={err} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="space-y-4">
          <div className="flex justify-center rounded-2xl bg-slate-200 p-3"><canvas ref={view} role="img" aria-label={`Collage of ${shots.length} photos`} onClick={hit} className="block max-h-[65vh] max-w-full cursor-pointer" /></div>
          <div>
            <p className="mb-1.5 text-sm font-semibold text-slate-800">Photos <span className="font-normal text-slate-600">(select one to move or adjust it)</span></p>
            <div className="flex flex-wrap gap-2">
              {shots.map((s, i) => <button key={s.id} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === sel} onClick={() => setSel(i)} className={`relative h-14 w-14 overflow-hidden rounded-lg border-2 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 ${i === sel ? "border-emerald-700" : "border-transparent"}`}><img src={s.url} alt="" className="h-full w-full object-cover" /><span className="absolute bottom-0 right-0 rounded-tl bg-slate-900/80 px-1 text-[11px] font-bold text-white">{i + 1}</span></button>)}
            </div>
          </div>
          {cur && (
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-sm font-semibold text-slate-800">Photo {sel + 1}</p>
                <Button variant="secondary" className="px-3" aria-label="Move photo earlier" disabled={!sel} onClick={() => swap(-1)}><ArrowLeft className="h-4 w-4" /></Button>
                <Button variant="secondary" className="px-3" aria-label="Move photo later" disabled={sel >= shots.length - 1} onClick={() => swap(1)}><ArrowRight className="h-4 w-4" /></Button>
                <Button variant="secondary" className="px-3" aria-label="Remove photo" disabled={shots.length < 2} onClick={() => { setShots((s) => s.filter((_, i) => i !== sel)); setSel(0); setLay(0); }}><Trash2 className="h-4 w-4" /></Button>
              </div>
              {o?.x && <Slider label="Show left or right part" value={Math.round(cur.fx * 100)} onChange={focus("fx")} min={0} max={100} format={(v) => `${v}%`} />}
              {o?.y && <Slider label="Show upper or lower part" value={Math.round(cur.fy * 100)} onChange={focus("fy")} min={0} max={100} format={(v) => `${v}%`} />}
            </div>
          )}
        </div>
        <div className="space-y-5">
          <div>
            <p className="mb-1.5 text-sm font-semibold text-slate-800">Layout</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Layout">
              {layouts.map((l, i) => <button key={i} type="button" aria-label={`Layout ${i + 1}`} aria-pressed={l === cells} onClick={() => setLay(i)} className={`h-14 w-14 rounded-xl border-2 p-1.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 ${l === cells ? "border-emerald-700 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-400 hover:border-slate-400"}`}>
                <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>{l.map(([x, y, w, h], k) => <rect key={k} x={x * 100 + 2} y={y * 100 + 2} width={w * 100 - 4} height={h * 100 - 4} rx={4} fill="currentColor" />)}</svg></button>)}
            </div>
          </div>
          <Segmented label="Shape" value={ratio} onChange={setRatio} options={["1", "0.8", "1.5", "1.7778", "0.5625"].map((k) => [k, RATIOS[k as keyof typeof RATIOS]] as const)} />
          <Slider label="Gap" value={gap} onChange={setGap} min={0} max={60} format={(v) => (v ? String(v) : "None")} />
          <Slider label="Round corners" value={radius} onChange={setRadius} min={0} max={60} format={(v) => (v ? String(v) : "Square")} />
          <ColorField label="Background" value={bg} onChange={setBg} />
          <Select label="Download size" value={size} onChange={setSize} options={[1500, 2160, 3000, 4000].map((s) => [s, `${Math.round(r >= 1 ? s : s * r)} × ${Math.round(r >= 1 ? s / r : s)} px`] as const)} />
          <Button onClick={save} disabled={busy || !shots.length} className="w-full"><Download className="h-4 w-4" />{busy ? "Saving…" : "Download collage"}</Button>
          <Note>Photos stay on your device. No watermark.</Note>
        </div>
      </div>
    </div>
  );
}
