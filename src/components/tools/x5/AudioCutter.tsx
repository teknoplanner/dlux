"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Download, Play, Square } from "lucide-react";
import { Button, Input, Slider } from "@/components/ui/form";
import { baseName, kb } from "@/lib/tools/pdf";
import { cutAudio, encodeWav, peaks } from "@/lib/tools/x5";
import { Err, FileDrop, Working, download } from "../pdf/shared";
import { Note } from "./shared";

type Clip = { name: string; chs: Float32Array[]; rate: number; dur: number };
const mmss = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, "0")}`;
/** A short made-up melody, so the tool can be tried without a file. */
function sample(): Clip {
  const rate = 44100, dur = 8, x = new Float32Array(rate * dur), notes = [262, 330, 392, 523, 440, 392, 330, 294];
  notes.forEach((f, k) => { for (let i = 0; i < rate * 1.1 && k * rate + i < x.length; i++) { const t = i / rate; x[k * rate + i] += 0.45 * Math.min(1, t * 80) * Math.exp(-t * 3.2) * (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t)); } });
  return { name: "sample", chs: [x], rate, dur };
}
export default function AudioCutter() {
  const [clip, setClip] = useState<Clip | null>(null), [a, setA] = useState(1), [b, setB] = useState(6), [fi, setFi] = useState(0), [fo, setFo] = useState(0.5), [err, setErr] = useState(""), [busy, setBusy] = useState(false), [at, setAt] = useState<number | null>(null);
  const ctx = useRef<AudioContext | null>(null), src = useRef<AudioBufferSourceNode | null>(null), raf = useRef(0), box = useRef<HTMLDivElement>(null), drag = useRef<"a" | "b" | null>(null), job = useRef(0);
  const halt = () => { cancelAnimationFrame(raf.current); if (src.current) { src.current.onended = null; try { src.current.stop(); } catch { /* ended */ } src.current = null; } setAt(null); };
  const use = (c: Clip) => { halt(); setClip(c); setA(c.name === "sample" ? 1 : 0); setB(c.name === "sample" ? 6 : c.dur); setErr(""); };
  useEffect(() => { use(sample()); return () => { job.current++; cancelAnimationFrame(raf.current); ctx.current?.close(); }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const load = async (f?: File) => {
    if (!f) return; const id = ++job.current; setErr("");
    if (f.size > 200e6) return setErr("This file is larger than 200 MB, which is too much for a browser tab. Try a shorter or compressed file.");
    halt(); setBusy(true);
    try {
      const c = (ctx.current ??= new AudioContext()), d = await c.decodeAudioData(await f.arrayBuffer()); if (id !== job.current) return;
      if (!d.length) throw 0;
      use({ name: f.name, chs: Array.from({ length: Math.min(2, d.numberOfChannels) }, (_, i) => d.getChannelData(i)), rate: d.sampleRate, dur: d.duration });
    } catch { if (id === job.current) setErr("This file could not be read as audio. Try MP3, WAV, M4A, OGG or FLAC."); } finally { if (id === job.current) setBusy(false); }
  };
  const wave = useMemo(() => (clip ? peaks(clip.chs[0], 300) : []), [clip]), top = Math.max(0.05, ...wave), dur = clip?.dur ?? 1, len = b - a, gap = Math.min(0.05, dur);
  const move = (k: "a" | "b", v: number) => { halt(); if (k === "a") setA(Math.min(b - gap, Math.max(0, v))); else setB(Math.max(a + gap, Math.min(dur, v))); };
  const time = (e: React.PointerEvent) => { const r = box.current!.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * dur; };
  const cut = () => cutAudio(clip!.chs, clip!.rate, a, b, Math.min(fi, len), Math.min(fo, len));
  const play = () => {
    if (at !== null) return halt();
    const c = (ctx.current ??= new AudioContext()), chs = cut(); c.resume();
    const buf = c.createBuffer(chs.length, chs[0].length, clip!.rate), s = c.createBufferSource(); chs.forEach((x, i) => buf.copyToChannel(x, i)); s.buffer = buf; s.connect(c.destination); s.start(); src.current = s; s.onended = halt;
    const t0 = c.currentTime, tick = () => { setAt(Math.min(b, a + c.currentTime - t0)); raf.current = requestAnimationFrame(tick); }; tick();
  };
  const save = () => { try { download(new Blob([encodeWav(cut(), clip!.rate)], { type: "audio/wav" }), `${baseName(clip!.name)}-cut.wav`); } catch { setErr("There was not enough memory to make this file. Cut a shorter part."); } };
  const pct = (v: number) => `${(v / dur) * 100}%`;
  const handle = (k: "a" | "b", v: number) => (
    <div role="slider" tabIndex={0} aria-label={k === "a" ? "Start of the cut" : "End of the cut"} aria-valuemin={0} aria-valuemax={Math.round(dur * 100) / 100} aria-valuenow={Math.round(v * 100) / 100} aria-valuetext={mmss(v)} style={{ left: pct(v) }}
      onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); e.currentTarget.focus(); box.current!.setPointerCapture(e.pointerId); drag.current = k; }}
      onKeyDown={(e) => { const s = e.shiftKey ? 1 : 0.1, n = { ArrowLeft: v - s, ArrowDown: v - s, ArrowRight: v + s, ArrowUp: v + s, Home: 0, End: dur }[e.key]; if (n === undefined) return; e.preventDefault(); move(k, n); }}
      className="group absolute inset-y-0 z-10 flex w-11 -translate-x-1/2 cursor-ew-resize touch-none justify-center focus:outline-none">
      <span className="relative h-full w-1 rounded bg-emerald-700 group-focus-visible:ring-4 group-focus-visible:ring-emerald-400"><span className={`absolute left-1/2 h-8 w-5 -translate-x-1/2 rounded-md border-2 border-white bg-emerald-700 shadow ${k === "a" ? "top-1" : "bottom-1"}`} /></span>
    </div>
  );
  return (
    <div className="space-y-5">
      <FileDrop accept="audio/*,video/mp4,.mp3,.wav,.m4a,.ogg,.flac,.aac" onFiles={(f) => load(f[0])} title={clip && clip.name !== "sample" ? clip.name : "Choose an audio file"} hint={clip && clip.name !== "sample" ? `${mmss(clip.dur)} long, ${clip.chs.length > 1 ? "stereo" : "mono"}, ${clip.rate.toLocaleString("en-US")} Hz` : "MP3, WAV, M4A, OGG or FLAC. The melody below is a sample to try."} />
      {busy && <Working text="Reading the audio…" />}
      <Err msg={err} />
      {clip && (
        <>
          <div className="rounded-2xl bg-slate-100 px-4 py-3">
            <div ref={box} className="relative h-36 touch-pan-y select-none" onPointerDown={(e) => { const t = time(e); const k = Math.abs(t - a) < Math.abs(t - b) ? "a" : "b"; e.currentTarget.setPointerCapture(e.pointerId); drag.current = k; move(k, t); }} onPointerMove={(e) => { if (drag.current) move(drag.current, time(e)); }} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
              <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" role="img" aria-label="Waveform">{wave.map((p, i) => { const h = Math.max(1, (p / top) * 92), t = ((i + 0.5) / 300) * dur, on = t >= a && t <= b; return <rect key={i} x={i + 0.15} width={0.7} y={50 - h / 2} height={h} fill={on ? "#059669" : "#94a3b8"} />; })}</svg>
              <div className="pointer-events-none absolute inset-y-0 rounded border-y-2 border-emerald-700 bg-emerald-600/10" style={{ left: pct(a), width: pct(len) }} />
              {at !== null && <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-slate-900" style={{ left: pct(at) }} />}
              {handle("a", a)}{handle("b", b)}
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-slate-600"><span>0:00</span><span>{mmss(dur)}</span></div>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <p className="text-sm font-semibold text-slate-600">Your cut<span className="block font-display text-4xl font-bold tabular-nums text-slate-900" aria-live="polite">{mmss(len)}</span></p>
            <div className="flex flex-wrap gap-2"><Button variant="secondary" onClick={play}>{at !== null ? <><Square className="h-4 w-4" />Stop</> : <><Play className="h-4 w-4" />Play the cut</>}</Button><Button onClick={save}><Download className="h-4 w-4" />Download WAV ({kb(44 + Math.round(len * clip.rate) * clip.chs.length * 2)})</Button></div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Start" type="number" suffix="s" min={0} step={0.1} value={Math.round(a * 100) / 100} onChange={(e) => move("a", +e.target.value || 0)} />
            <Input label="End" type="number" suffix="s" min={0} step={0.1} value={Math.round(b * 100) / 100} onChange={(e) => { const v = +e.target.value; if (v > a) move("b", v); }} />
            <Slider label="Fade in" value={fi} onChange={(v) => { halt(); setFi(v); }} min={0} max={5} step={0.1} format={(v) => (v ? `${v.toFixed(1)} s` : "Off")} />
            <Slider label="Fade out" value={fo} onChange={(v) => { halt(); setFo(v); }} min={0} max={5} step={0.1} format={(v) => (v ? `${v.toFixed(1)} s` : "Off")} />
          </div>
        </>
      )}
      <Note>Drag the green handles, or use the arrow keys on them (hold Shift for one second at a time). The audio stays on your device. The download is a 16-bit WAV, which is larger than an MP3 but loses nothing more.</Note>
    </div>
  );
}
