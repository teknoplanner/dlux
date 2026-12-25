"use client";
import React, { useEffect, useRef, useState } from "react";
import { Play, Square } from "lucide-react";
import { Button, Segmented, Slider } from "@/components/ui/form";
import { noise, type NoiseKind } from "@/lib/tools/x5";
import { clock } from "../pdf/recorder";
import { Err } from "../pdf/shared";
import { Note } from "./shared";

const KINDS: Record<NoiseKind, [string, string]> = { white: ["White", "Even hiss, like an untuned radio. Best at covering sharp sounds."], pink: ["Pink", "Softer than white, with more bass. Close to wind in leaves."], brown: ["Brown", "Deep and low, like a distant waterfall or a plane cabin."], rain: ["Rain", "Soft hiss with random drops, made on the spot, not a recording."] };
const TIMES = [["0", "Off"], ["15", "15 min"], ["30", "30 min"], ["60", "1 h"], ["480", "8 h"]] as const;
const LEN = 12; // seconds in the loop
export default function WhiteNoise() {
  const [kind, setKind] = useState<NoiseKind>("white"), [on, setOn] = useState(false), [vol, setVol] = useState(40), [mins, setMins] = useState("0"), [left, setLeft] = useState(0), [err, setErr] = useState("");
  const ctx = useRef<AudioContext | null>(null), gain = useRef<GainNode | null>(null), src = useRef<{ s: AudioBufferSourceNode; g: GainNode } | null>(null), bufs = useRef<Partial<Record<NoiseKind, AudioBuffer>>>({}), view = useRef<HTMLCanvasElement>(null), an = useRef<AnalyserNode | null>(null);
  const level = (v: number) => (v / 100) ** 2 * 2.5;
  useEffect(() => () => { ctx.current?.close(); }, []);
  const fade = (secs: number) => { const o = src.current, c = ctx.current; if (!o || !c) return; src.current = null; o.g.gain.setTargetAtTime(0, c.currentTime, secs / 4); o.s.stop(c.currentTime + secs); };
  const start = (k: NoiseKind) => {
    const c = (ctx.current ??= new AudioContext()); c.resume();
    if (!gain.current) { gain.current = c.createGain(); gain.current.gain.value = level(vol); an.current = c.createAnalyser(); an.current.fftSize = 2048; an.current.smoothingTimeConstant = 0.9; gain.current.connect(an.current); an.current.connect(c.destination); }
    let b = bufs.current[k];
    if (!b) { b = c.createBuffer(2, LEN * c.sampleRate, c.sampleRate); for (const i of [0, 1]) b.copyToChannel(noise(k, b.length, c.sampleRate), i); bufs.current[k] = b; } // different noise left and right sounds wider
    fade(0.6); const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, 0.2); s.connect(g); g.connect(gain.current); s.start(); src.current = { s, g };
  };
  const toggle = () => { setErr(""); if (on) { fade(0.6); setOn(false); return; } try { start(kind); setOn(true); } catch { setErr("This browser could not start audio. Try a current version of Chrome, Edge, Firefox or Safari."); } };
  const choose = (k: NoiseKind) => { setKind(k); if (on) start(k); };
  useEffect(() => { if (gain.current && ctx.current) gain.current.gain.setTargetAtTime(level(vol), ctx.current.currentTime, 0.05); }, [vol]);
  useEffect(() => {
    if (!on || mins === "0") return setLeft(0);
    const end = Date.now() + +mins * 60000; setLeft(+mins * 60);
    const id = setInterval(() => { const s = Math.max(0, (end - Date.now()) / 1000); setLeft(Math.ceil(s)); if (s <= 0) { clearInterval(id); fade(8); setOn(false); } }, 500);
    return () => clearInterval(id);
  }, [on, mins]);
  useEffect(() => { // spectrum bars, one per third of an octave
    const c = view.current; if (!c) return;
    if (!on || !an.current) { // at rest: the typical shape of this noise from bass to treble
      const g = c.getContext("2d")!, w = (c.width = c.offsetWidth * 2), h = (c.height = c.offsetHeight * 2); g.fillStyle = "#475569";
      for (let i = 0; i < 28; i++) { const x = i / 27, v = { white: 0.6, pink: 0.9 - 0.45 * x, brown: 0.98 - 0.9 * x, rain: 0.25 + 0.5 * Math.sin(Math.PI * Math.min(1, x + 0.1)) }[kind]; g.fillRect((i / 28) * w + 3, h - v * h, w / 28 - 6, v * h); }
      return;
    }
    const a = an.current, d = new Float32Array(a.frequencyBinCount), still = matchMedia("(prefers-reduced-motion: reduce)").matches; let raf = 0, n = 0;
    const draw = () => {
      a.getFloatFrequencyData(d); const g = c.getContext("2d")!, w = (c.width = c.offsetWidth * 2), h = (c.height = c.offsetHeight * 2), bars = 28; g.fillStyle = "#34d399";
      for (let i = 0; i < bars; i++) { const f0 = 40 * 400 ** (i / bars), f1 = 40 * 400 ** ((i + 1) / bars), hz = a.context.sampleRate / a.fftSize; let s = 0, m = 0; for (let k = Math.floor(f0 / hz); k <= Math.ceil(f1 / hz) && k < d.length; k++) { s += Math.max(-120, d[k]); m++; } const v = Math.min(1, Math.max(0.02, (s / m + 105) / 75)); g.fillRect((i / bars) * w + 3, h - v * h, w / bars - 6, v * h); }
      if (!still || ++n < 60) raf = requestAnimationFrame(draw); // reduced motion: settle, then hold
    };
    draw(); return () => cancelAnimationFrame(raf);
  }, [on, kind]);
  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-slate-900 p-5 text-white">
        <div className="flex items-center gap-5">
          <button type="button" onClick={toggle} aria-label={on ? "Stop the noise" : "Play the noise"} className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white transition-colors hover:bg-emerald-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-white">{on ? <Square className="h-8 w-8 fill-current" /> : <Play className="ml-1 h-9 w-9 fill-current" />}</button>
          <div className="min-w-0"><p className="font-display text-3xl font-bold">{KINDS[kind][0]} {kind === "rain" ? "sound" : "noise"}</p><p className="mt-1 text-sm text-slate-300" aria-live="polite">{on ? "Playing" : "Stopped"}{on && mins !== "0" && !!left && <span aria-live="off" className="tabular-nums">, stops in {left >= 3600 ? `${Math.floor(left / 3600)}:` : ""}{clock(left % 3600)}</span>}</p></div>
        </div>
        <canvas ref={view} className="mt-4 h-24 w-full" aria-hidden />
        <div className="mt-1 flex justify-between text-xs text-slate-400" aria-hidden><span>Bass</span><span>Treble</span></div>
      </div>
      <Err msg={err} />
      <Segmented label="Sound" value={kind} onChange={choose} options={(Object.keys(KINDS) as NoiseKind[]).map((k) => [k, KINDS[k][0]] as const)} />
      <p className="text-sm text-slate-700">{KINDS[kind][1]}</p>
      <div className="grid gap-5 sm:grid-cols-2"><Slider label="Volume" value={vol} onChange={setVol} min={0} max={100} format={(v) => `${v}%`} /><Segmented label="Stop after" value={mins} onChange={setMins} options={TIMES} /></div>
      <Note>Keep it at a comfortable level, quieter than normal speech, above all near a child or through earbuds overnight. A phone may stop the sound when the screen locks.</Note>
    </div>
  );
}
