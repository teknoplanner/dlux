"use client";
import React, { useRef, useState } from "react";
import { Button, CopyButton, Segmented, Textarea } from "@/components/ui/form";

const M: Record<string, string> = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.", ".": ".-.-.-", ",": "--..--", "?": "..--..", "'": ".----.", "!": "-.-.--", "/": "-..-.", "(": "-.--.", ")": "-.--.-", "&": ".-...", ":": "---...", ";": "-.-.-.", "=": "-...-", "+": ".-.-.", "-": "-....-", _: "..--.-", '"': ".-..-.", $: "...-..-", "@": ".--.-." };
const R = Object.fromEntries(Object.entries(M).map(([k, v]) => [v, k]));
export const toMorse = (t: string) => t.toUpperCase().trim().split(/\s+/).map((w) => [...w].map((c) => M[c] ?? "").filter(Boolean).join(" ")).filter(Boolean).join(" / ");
export const fromMorse = (t: string) => t.trim().replace(/[•·]/g, ".").replace(/[—–_]/g, "-").split(/\s*[/|]\s*|\s{3,}/).map((w) => w.split(/\s+/).map((c) => R[c] ?? (c ? "?" : "")).join("")).join(" ");

export default function MorseCode() {
  const [mode, setMode] = useState<"to" | "from">("to"), [t, setT] = useState("SOS help"), [playing, setPlaying] = useState(false), stopRef = useRef<() => void>();
  const out = mode === "to" ? toMorse(t) : fromMorse(t), code = mode === "to" ? out : t;
  const play = () => {
    const c = new AudioContext(), u = 0.08; let at = c.currentTime + 0.05;
    const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 650; g.gain.value = 0; o.connect(g); g.connect(c.destination); o.start();
    for (const ch of code) {
      if (ch === "." || ch === "-") { const d = ch === "." ? u : 3 * u; g.gain.setValueAtTime(0.4, at); g.gain.setValueAtTime(0, at + d); at += d + u; }
      else if (ch === " ") at += 2 * u; else if (ch === "/") at += 2 * u;
    }
    o.stop(at); setPlaying(true); o.onended = () => { setPlaying(false); c.close(); };
    stopRef.current = () => { o.stop(); };
  };
  return (
    <div className="space-y-4">
      <Segmented value={mode} onChange={(m) => { setMode(m); setT(m === "to" ? fromMorse(t) : toMorse(t)); }} options={[["to", "Text to Morse"], ["from", "Morse to text"]]} />
      <Textarea label={mode === "to" ? "Text" : "Morse code (letters split by spaces, words by /)"} value={t} onChange={(e) => setT(e.target.value)} rows={4} />
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-lg break-words text-slate-900" aria-live="polite">{out || "…"}</div>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={out} />
        <Button variant="secondary" onClick={() => (playing ? stopRef.current?.() : play())} disabled={!code.trim()}>{playing ? "Stop sound" : "Play sound"}</Button>
      </div>
    </div>
  );
}
