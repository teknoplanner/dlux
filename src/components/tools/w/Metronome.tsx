"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Segmented, Slider } from "@/components/ui/form";

export default function Metronome() {
  const [bpm, setBpm] = useState(100), [beats, setBeats] = useState<"2" | "3" | "4" | "6">("4"), [on, setOn] = useState(false), [beat, setBeat] = useState(-1);
  const ctx = useRef<AudioContext>(), taps = useRef<number[]>([]), cfg = useRef({ bpm, beats: 4 });
  cfg.current = { bpm, beats: +beats };
  useEffect(() => {
    if (!on) { setBeat(-1); return; }
    const c = (ctx.current ??= new AudioContext()); c.resume();
    // Schedule a little ahead on the audio clock so the beat stays steady even when the tab is busy.
    let next = c.currentTime + 0.05, n = 0;
    const id = setInterval(() => {
      while (next < c.currentTime + 0.12) {
        const o = c.createOscillator(), g = c.createGain(), first = n % cfg.current.beats === 0, at = next, idx = n % cfg.current.beats;
        o.frequency.value = first ? 1500 : 1000; o.connect(g); g.connect(c.destination);
        g.gain.setValueAtTime(0.5, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.05); o.start(at); o.stop(at + 0.06);
        setTimeout(() => setBeat(idx), Math.max(0, (at - c.currentTime) * 1000));
        next += 60 / cfg.current.bpm; n++;
      }
    }, 25);
    return () => clearInterval(id);
  }, [on]);
  const tap = () => {
    const now = performance.now(); taps.current = [...taps.current.filter((t) => now - t < 2500), now].slice(-6);
    if (taps.current.length > 1) setBpm(Math.min(240, Math.max(30, Math.round(60000 / ((now - taps.current[0]) / (taps.current.length - 1))))));
  };
  return (
    <div className="space-y-5">
      <p className="text-center font-display text-6xl font-bold text-slate-900">{bpm}<span className="ml-2 text-xl font-semibold text-slate-600">BPM</span></p>
      <div className="flex justify-center gap-2" aria-hidden>
        {Array.from({ length: +beats }, (_, i) => <span key={i} className={`h-5 w-5 rounded-full transition-colors ${beat === i ? (i === 0 ? "bg-emerald-600" : "bg-slate-800") : "bg-slate-200"}`} />)}
      </div>
      <Slider label="Tempo" value={bpm} onChange={setBpm} min={30} max={240} format={(v) => `${v} BPM`} />
      <Segmented label="Beats per bar" value={beats} onChange={setBeats} options={[["2", "2/4"], ["3", "3/4"], ["4", "4/4"], ["6", "6/8"]]} />
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => setOn((v) => !v)}>{on ? "Stop" : "Start"}</Button>
        <Button variant="secondary" onClick={tap}>Tap tempo</Button>
      </div>
    </div>
  );
}
