"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, ExternalLink, ImageUp, Wifi } from "lucide-react";
import { Button, CopyButton } from "@/components/ui/form";
import { parseQr } from "@/lib/tools/pdf";
import { Err } from "./shared";

// jsQR (Apache-2.0) from jsDelivr, pinned, used when the browser has no built-in BarcodeDetector.
const JSQR = "https://cdn.jsdelivr.net/npm/jsqr@1.4.0/+esm";
type Decode = (c: HTMLCanvasElement) => Promise<string | null>;
let decoder: Promise<Decode> | null = null;
function getDecoder() {
  return (decoder ??= (async () => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: object) => { detect: (s: HTMLCanvasElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (BD) { const d = new BD({ formats: ["qr_code"] }); return async (c: HTMLCanvasElement) => (await d.detect(c))[0]?.rawValue ?? null; }
    const jsQR = (await import(/* webpackIgnore: true */ JSQR)).default as (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null;
    return async (c: HTMLCanvasElement) => { const g = c.getContext("2d", { willReadFrequently: true })!; return jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height)?.data ?? null; };
  })());
}

export default function QrScanner() {
  const [on, setOn] = useState(false), [result, setResult] = useState(""), [history, setHistory] = useState<string[]>([]), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), raf = useRef(0);

  const found = (v: string) => { setResult(v); setHistory((h) => [v, ...h.filter((x) => x !== v)].slice(0, 8)); navigator.vibrate?.(60); };
  const stop = () => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); };
  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async () => {
    setErr(""); setResult("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } });
      stream.current = s; setOn(true);
      const v = video.current!; v.srcObject = s; await v.play();
      const decode = await getDecoder(), c = document.createElement("canvas");
      let last = 0;
      const tick = async (t: number) => {
        if (!stream.current) return;
        if (t - last > 200 && v.videoWidth) {
          last = t; c.width = v.videoWidth; c.height = v.videoHeight; c.getContext("2d", { willReadFrequently: true })!.drawImage(v, 0, 0);
          const r = await decode(c).catch(() => null);
          if (r) { found(r); stop(); return; }
        }
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    } catch (e) {
      stop();
      setErr((e as Error).name === "NotAllowedError" ? "Camera access was blocked. Allow it in the address bar, or scan a picture instead." : "No camera was found. Scan a picture of the QR code instead.");
    }
  };
  const fromImage = async (f?: File) => {
    if (!f) return;
    setErr(""); setResult(""); setBusy(true);
    try {
      const bmp = await createImageBitmap(f), c = document.createElement("canvas"), s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
      c.getContext("2d", { willReadFrequently: true })!.drawImage(bmp, 0, 0, c.width, c.height);
      const r = await (await getDecoder())(c);
      if (r) found(r); else setErr("No QR code was found in this picture. Crop closer to the code and try again.");
    } catch { setErr("This picture could not be read. Try a JPG or PNG."); }
    setBusy(false);
  };
  const q = result ? parseQr(result) : null;

  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-2xl bg-slate-900">
        <video ref={video} playsInline muted className={`aspect-square w-full object-cover sm:aspect-video ${on ? "" : "hidden"}`} />
        {on && <span className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-3xl border-4 border-white/80 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" aria-hidden />}
        {!on && <div className="flex aspect-square flex-col items-center justify-center gap-2 p-6 text-center text-slate-300 sm:aspect-video"><Camera className="h-10 w-10" aria-hidden />Point your camera at a QR code, or scan a picture or screenshot.</div>}
      </div>
      <div className="flex flex-wrap gap-2">
        {on ? <Button variant="secondary" onClick={stop}><CameraOff className="h-4 w-4" />Stop camera</Button> : <Button onClick={start}><Camera className="h-4 w-4" />Scan with camera</Button>}
        <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-900 transition-colors hover:bg-slate-50 focus-within:ring-4 focus-within:ring-emerald-600/15">
          <ImageUp className="h-4 w-4" />{busy ? "Reading…" : "Scan a picture"}
          <input type="file" accept="image/*" className="sr-only" onChange={(e) => { fromImage(e.target.files?.[0]); e.target.value = ""; }} />
        </label>
      </div>
      <Err msg={err} />
      {result && q && (
        <section className="live-in space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4" aria-live="polite">
          <h3 className="font-semibold text-emerald-900">QR code found</h3>
          {q.kind === "wifi" ? (
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
              <dt className="flex items-center gap-1.5 text-slate-600"><Wifi className="h-4 w-4" aria-hidden />Network</dt><dd className="font-semibold text-slate-900">{q.ssid}</dd>
              <dt className="text-slate-600">Password</dt><dd className="break-all font-mono text-slate-900">{q.pass || "None"}</dd>
              <dt className="text-slate-600">Security</dt><dd className="text-slate-900">{q.type}</dd>
            </dl>
          ) : <p className="break-all font-mono text-sm text-slate-900">{result}</p>}
          <div className="flex flex-wrap gap-2">
            <CopyButton text={q.kind === "wifi" ? q.pass : result} label={q.kind === "wifi" ? "Copy password" : "Copy"} />
            {q.kind === "url" && <a href={q.url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 text-sm font-bold text-white hover:bg-emerald-800"><ExternalLink className="h-4 w-4" />Open {q.host}</a>}
          </div>
          {q.kind === "url" && <p className="text-xs text-slate-600">Check the address before opening. QR codes on posters and parking meters are sometimes swapped for scam links.</p>}
        </section>
      )}
      {history.length > 1 && (
        <section>
          <h3 className="mb-2 font-semibold text-slate-900">Scanned this session</h3>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
            {history.slice(1).map((h) => <li key={h}><button type="button" onClick={() => setResult(h)} className="block min-h-[44px] w-full truncate px-3 text-left text-sm text-slate-700 hover:bg-slate-50">{h}</button></li>)}
          </ul>
        </section>
      )}
      <p className="text-xs leading-relaxed text-slate-500">Scanning happens on your device. The camera image is never uploaded or saved.</p>
    </div>
  );
}
