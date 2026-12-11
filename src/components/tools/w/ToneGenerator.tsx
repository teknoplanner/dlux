"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Input, Segmented, Slider } from "@/components/ui/form";

type Wave = OscillatorType;
const NOTES: [string, number][] = [["A4 (tuning)", 440], ["C4 (middle C)", 261.63], ["50 Hz hum", 50], ["1 kHz test", 1000], ["10 kHz", 10000]];

export default function ToneGenerator() {
  const [hz, setHz] = useState(440), [wave, setWave] = useState<Wave>("sine"), [vol, setVol] = useState(30), [on, setOn] = useState(false);
  const ctx = useRef<AudioContext>(), osc = useRef<OscillatorNode>(), gain = useRef<GainNode>();
  useEffect(() => {
    if (!on) return;
    const c = (ctx.current ??= new AudioContext()); c.resume();
    const o = c.createOscillator(), g = c.createGain(); o.type = wave; o.frequency.value = hz; g.gain.value = 0;
    g.gain.linearRampToValueAtTime((vol / 100) ** 2, c.currentTime + 0.05); o.connect(g); g.connect(c.destination); o.start();
    osc.current = o; gain.current = g;
    return () => { g.gain.linearRampToValueAtTime(0, c.currentTime + 0.05); o.stop(c.currentTime + 0.06); };
  }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (osc.current && ctx.current) osc.current.frequency.setTargetAtTime(hz, ctx.current.currentTime, 0.01); }, [hz]);
  useEffect(() => { if (osc.current) osc.current.type = wave; }, [wave]);
  useEffect(() => { if (gain.current && ctx.current) gain.current.gain.setTargetAtTime((vol / 100) ** 2, ctx.current.currentTime, 0.02); }, [vol]);
  // Log-scale slider: 20 Hz to 20 kHz.
  const pos = Math.log10(hz / 20) / 3;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Slider label="Frequency" value={Math.round(pos * 1000)} onChange={(v) => setHz(Math.round(20 * 10 ** ((v / 1000) * 3)))} min={0} max={1000} format={() => `${hz} Hz`} />
        <Input label="Exact frequency" type="number" suffix="Hz" min={1} max={22000} value={hz} onChange={(e) => setHz(Math.min(22000, Math.max(1, Number(e.target.value) || 1)))} />
      </div>
      <div className="flex flex-wrap gap-2">
        {NOTES.map(([l, f]) => <button key={l} type="button" onClick={() => setHz(f)} className="min-h-[44px] rounded-xl border border-slate-300 px-3 text-sm font-semibold hover:bg-slate-50">{l}</button>)}
      </div>
      <Segmented label="Waveform" value={wave} onChange={setWave} options={[["sine", "Sine"], ["square", "Square"], ["sawtooth", "Sawtooth"], ["triangle", "Triangle"]]} />
      <Slider label="Volume" value={vol} onChange={setVol} min={0} max={100} format={(v) => `${v}%`} />
      <Button onClick={() => setOn((v) => !v)} className="w-full">{on ? "Stop" : "Play"}</Button>
      <p className="text-sm text-slate-600">Start quietly. High tones and square waves can be unpleasant on headphones.</p>
    </div>
  );
}
