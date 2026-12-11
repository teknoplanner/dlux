"use client";
import React, { useEffect, useRef, useState } from "react";
import { Download, Mic, Pause, Play, Square, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/form";
import { kb } from "@/lib/tools/pdf";
import { Err, download } from "./shared";
import { clock, extFor, pickMime, stamp } from "./recorder";

type Take = { id: number; blob: Blob; url: string; secs: number };

export default function VoiceRecorder() {
  const [state, setState] = useState<"idle" | "rec" | "paused">("idle"), [secs, setSecs] = useState(0), [takes, setTakes] = useState<Take[]>([]), [err, setErr] = useState("");
  const rec = useRef<MediaRecorder | null>(null), stream = useRef<MediaStream | null>(null), canvas = useRef<HTMLCanvasElement>(null), raf = useRef(0);
  const acc = useRef(0), since = useRef(0), n = useRef(1);
  useEffect(() => { if (state !== "rec") return; const id = setInterval(() => setSecs(acc.current + (Date.now() - since.current) / 1000), 200); return () => clearInterval(id); }, [state]);
  useEffect(() => () => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); }, []);

  // Live waveform so people can see the mic is picking them up.
  const scope = (s: MediaStream) => {
    const ctx = new AudioContext(), an = ctx.createAnalyser(); an.fftSize = 1024;
    ctx.createMediaStreamSource(s).connect(an);
    const buf = new Uint8Array(an.fftSize);
    const draw = () => {
      const c = canvas.current; if (!c) return;
      const g = c.getContext("2d")!, w = (c.width = c.offsetWidth * 2), h = (c.height = c.offsetHeight * 2);
      an.getByteTimeDomainData(buf);
      g.clearRect(0, 0, w, h); g.lineWidth = 4; g.strokeStyle = "#047857"; g.beginPath();
      for (let i = 0; i < buf.length; i++) { const x = (i / (buf.length - 1)) * w, y = (buf[i] / 255) * h; i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); raf.current = requestAnimationFrame(draw);
    };
    draw();
    return ctx;
  };

  const start = async () => {
    setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      stream.current = s;
      const ctx = scope(s), mime = pickMime("audio"), chunks: Blob[] = [];
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => {
        const blob = new Blob(chunks, { type: r.mimeType || "audio/webm" }), total = acc.current;
        setTakes((t) => [{ id: n.current++, blob, url: URL.createObjectURL(blob), secs: total }, ...t]);
        cancelAnimationFrame(raf.current); ctx.close(); s.getTracks().forEach((t) => t.stop()); setState("idle");
      };
      r.start(1000); rec.current = r; acc.current = 0; since.current = Date.now(); setSecs(0); setState("rec");
    } catch (e) {
      setErr((e as Error).name === "NotAllowedError" ? "Microphone access was blocked. Allow it in the address bar, then try again." : "No microphone was found, or this browser cannot record audio.");
    }
  };
  const pause = () => { rec.current?.pause(); acc.current += (Date.now() - since.current) / 1000; setSecs(acc.current); setState("paused"); };
  const resume = () => { rec.current?.resume(); since.current = Date.now(); setState("rec"); };
  const stop = () => { if (state === "rec") acc.current += (Date.now() - since.current) / 1000; rec.current?.stop(); };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-900 p-5 text-center text-white">
        <p className="font-display text-5xl font-bold tabular-nums">{clock(secs)}</p>
        <p className="mt-1 text-sm text-slate-300">{state === "rec" ? "Recording" : state === "paused" ? "Paused" : "Ready"}</p>
        <canvas ref={canvas} className={`mt-3 h-16 w-full transition-opacity ${state === "idle" ? "opacity-0" : ""}`} aria-hidden />
      </div>
      <Err msg={err} />
      <div className="flex flex-wrap justify-center gap-2">
        {state === "idle" && <Button onClick={start} className="min-w-[10rem]"><Mic className="h-4 w-4" />Start recording</Button>}
        {state === "rec" && <Button variant="secondary" onClick={pause}><Pause className="h-4 w-4" />Pause</Button>}
        {state === "paused" && <Button variant="secondary" onClick={resume}><Play className="h-4 w-4" />Resume</Button>}
        {state !== "idle" && <Button onClick={stop} className="bg-red-600 hover:bg-red-700"><Square className="h-4 w-4" />Stop and save</Button>}
      </div>
      {takes.length > 0 && (
        <ol className="live-in divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
          {takes.map((t) => (
            <li key={t.id} className="space-y-2 p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">Recording {t.id} <span className="font-normal text-slate-500">· {clock(t.secs)} · {kb(t.blob.size)}</span></span>
                <span className="flex gap-1">
                  <Button variant="secondary" className="px-3" aria-label={`Download recording ${t.id}`} onClick={() => download(t.blob, `voice-${stamp()}.${extFor(t.blob.type)}`)}><Download className="h-4 w-4" /></Button>
                  <Button variant="secondary" className="px-3" aria-label={`Delete recording ${t.id}`} onClick={() => { URL.revokeObjectURL(t.url); setTakes((x) => x.filter((y) => y.id !== t.id)); }}><Trash2 className="h-4 w-4" /></Button>
                </span>
              </div>
              <audio src={t.url} controls className="w-full" />
            </li>
          ))}
        </ol>
      )}
      <p className="text-xs leading-relaxed text-slate-500">Recordings stay in this tab on your device until you download them; nothing is uploaded. Closing the tab deletes them.</p>
    </div>
  );
}
