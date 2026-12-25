"use client";
import React, { useEffect, useRef, useState } from "react";
import { Speaker, Square, Waves } from "lucide-react";
import { Button, Segmented, Slider } from "@/components/ui/form";
import { Err } from "../pdf/shared";
import { Note } from "./shared";

type Side = "left" | "right" | "both";
const SWEEP = 12; // seconds from 20 Hz to 20 kHz
export default function SpeakerTest() {
  const [play, setPlay] = useState<Side | "sweep" | "walk" | null>(null), [side, setSide] = useState<Side | null>(null), [vol, setVol] = useState(40), [hz, setHz] = useState(0), [sound, setSound] = useState<"chime" | "tone" | "noise">("chime"), [err, setErr] = useState("");
  const ctx = useRef<AudioContext | null>(null), master = useRef<GainNode | null>(null), timers = useRef<ReturnType<typeof setTimeout>[]>([]), nodes = useRef<AudioScheduledSourceNode[]>([]), raf = useRef(0);
  const halt = () => { timers.current.forEach(clearTimeout); timers.current = []; cancelAnimationFrame(raf.current); nodes.current.forEach((n) => { try { n.stop(); } catch { /* already ended */ } }); nodes.current = []; };
  const stop = () => { halt(); setPlay(null); setSide(null); setHz(0); };
  useEffect(() => () => { halt(); ctx.current?.close(); }, []);
  useEffect(() => { if (master.current && ctx.current) master.current.gain.setTargetAtTime((vol / 100) ** 2, ctx.current.currentTime, 0.02); }, [vol]);
  const audio = () => {
    if (!ctx.current) { const c = new AudioContext(); ctx.current = c; master.current = c.createGain(); master.current.gain.value = (vol / 100) ** 2; master.current.connect(c.destination); }
    ctx.current.resume(); return ctx.current;
  };
  // Each side feeds only its own channel, so a sound in the wrong ear means swapped or mono wiring.
  const out = (c: AudioContext, s: Side) => { if (s === "both") return master.current!; const m = c.createChannelMerger(2), g = c.createGain(); g.connect(m, 0, s === "left" ? 0 : 1); m.connect(master.current!); return g; };
  const ping = (s: Side) => {
    const c = audio(), t = c.currentTime + 0.03, to = out(c, s); setSide(s);
    if (sound === "noise") { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.35; const n = c.createBufferSource(); n.buffer = b; n.connect(to); n.start(t); nodes.current.push(n); return; }
    (sound === "tone" ? [440] : s === "right" ? [659, 880] : [523, 659]).forEach((f, i, a) => {
      const o = c.createOscillator(), g = c.createGain(), at = t + i * 0.28, len = a.length > 1 ? 0.7 : 1; o.frequency.value = f; o.connect(g); g.connect(to);
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.7, at + 0.02); if (a.length > 1) g.gain.exponentialRampToValueAtTime(0.001, at + len); else { g.gain.setValueAtTime(0.7, at + len - 0.05); g.gain.linearRampToValueAtTime(0, at + len); }
      o.start(at); o.stop(at + len); nodes.current.push(o);
    });
  };
  const run = (f: () => void) => { halt(); setErr(""); try { f(); } catch { stop(); setErr("This browser could not start audio. Try a current version of Chrome, Edge, Firefox or Safari."); } };
  const one = (s: Side) => run(() => { setPlay(s); ping(s); timers.current.push(setTimeout(stop, 1200)); });
  const walk = () => run(() => { setPlay("walk"); (["left", "right", "both"] as Side[]).forEach((s, i) => timers.current.push(setTimeout(() => ping(s), i * 1400))); timers.current.push(setTimeout(stop, 4300)); });
  const sweep = () => run(() => {
    const c = audio(), t = c.currentTime + 0.05, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(20, t); o.frequency.exponentialRampToValueAtTime(20000, t + SWEEP);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.1); g.gain.setValueAtTime(0.5, t + SWEEP - 0.1); g.gain.linearRampToValueAtTime(0, t + SWEEP); o.connect(g); g.connect(master.current!); o.start(t); o.stop(t + SWEEP); nodes.current.push(o);
    setPlay("sweep"); setSide("both"); const tick = () => { const p = (c.currentTime - t) / SWEEP; if (p >= 1) return stop(); setHz(20 * 1000 ** Math.max(0, p)); raf.current = requestAnimationFrame(tick); }; tick();
  });
  const box = (s: "left" | "right", label: string) => { const live = side === s || side === "both"; return (
    <button type="button" onClick={() => one(s)} className={`flex min-h-[11rem] flex-col items-center justify-center gap-3 rounded-2xl border-2 p-4 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 ${live ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-600"}`}>
      <Speaker className="h-14 w-14" strokeWidth={1.5} aria-hidden /><span className="font-display text-xl font-bold sm:text-2xl">{label}</span><span className={`text-sm ${live ? "text-emerald-50" : "text-slate-600"}`}>{live ? "Playing" : "Press to play"}</span>
    </button>); };
  const pos = hz ? Math.log10(hz / 20) / 3 : 0;
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">{box("left", "Left")}{box("right", "Right")}</div>
      <p className="sr-only" aria-live="polite">{side ? `Playing ${side === "both" ? "both speakers" : `${side} speaker`}` : ""}</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={walk}>Left, right, both</Button><Button variant="secondary" onClick={() => one("both")}>Both at once</Button><Button variant="secondary" onClick={sweep}><Waves className="h-4 w-4" />Sweep 20 Hz to 20 kHz</Button>
        {play && <Button variant="dark" onClick={stop}><Square className="h-4 w-4" />Stop</Button>}
      </div>
      <Err msg={err} />
      <div className="rounded-xl border border-slate-200 p-4">
        <p className="flex items-baseline justify-between text-sm font-semibold text-slate-800">Frequency sweep<span className="font-display text-2xl font-bold tabular-nums text-emerald-800">{hz ? (hz < 1000 ? `${Math.round(hz)} Hz` : `${(hz / 1000).toFixed(1)} kHz`) : "Ready"}</span></p>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100"><div className="h-full bg-emerald-600" style={{ width: `${pos * 100}%` }} /></div>
        <div className="mt-1 flex justify-between text-xs text-slate-600"><span>20 Hz bass</span><span>630 Hz voice</span><span>20 kHz treble</span></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-2"><Slider label="Volume" value={vol} onChange={setVol} min={5} max={100} step={5} format={(v) => `${v}%`} /><Segmented label="Test sound" value={sound} onChange={setSound} options={[["chime", "Chime"], ["tone", "Tone"], ["noise", "Noise"]]} /></div>
      <Note>Start quietly, above all with headphones. It is normal for small speakers to be silent below about 100 Hz and for adults not to hear the last part of the sweep.</Note>
    </div>
  );
}
