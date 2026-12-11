"use client";
import React, { useEffect, useState } from "react";
import { Button, Select, Slider, Textarea } from "@/components/ui/form";

export default function TextToSpeech() {
  const [t, setT] = useState("Hello! Type anything here and press Speak to hear it read aloud."), [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [v, setV] = useState(""), [rate, setRate] = useState(1), [pitch, setPitch] = useState(1), [speaking, setSpeaking] = useState(false), [ok, setOk] = useState(true);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return setOk(false);
    const load = () => { const l = speechSynthesis.getVoices(); setVoices(l); setV((cur) => cur || l.find((x) => x.default)?.voiceURI || l[0]?.voiceURI || ""); };
    load(); speechSynthesis.addEventListener("voiceschanged", load);
    return () => { speechSynthesis.removeEventListener("voiceschanged", load); speechSynthesis.cancel(); };
  }, []);
  const speak = () => {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t); const voice = voices.find((x) => x.voiceURI === v);
    if (voice) { u.voice = voice; u.lang = voice.lang; }
    u.rate = rate; u.pitch = pitch; u.onend = u.onerror = () => setSpeaking(false);
    setSpeaking(true); speechSynthesis.speak(u);
  };
  if (!ok) return <p role="alert" className="text-rose-700">Your browser does not support speech. Try Chrome, Edge or Safari.</p>;
  return (
    <div className="space-y-4">
      <Textarea label="Text" value={t} onChange={(e) => setT(e.target.value)} rows={6} />
      <Select label="Voice" value={v} onChange={setV} options={voices.length ? voices.map((x) => [x.voiceURI, `${x.name} (${x.lang})`] as const) : [["", "Loading voices…"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Speed" value={rate} onChange={setRate} min={0.5} max={2} step={0.1} format={(x) => `${x.toFixed(1)}×`} />
        <Slider label="Pitch" value={pitch} onChange={setPitch} min={0.5} max={2} step={0.1} format={(x) => x.toFixed(1)} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button onClick={speak} disabled={!t.trim()}>Speak</Button>
        <Button variant="secondary" onClick={() => { speechSynthesis.cancel(); setSpeaking(false); }} disabled={!speaking}>Stop</Button>
      </div>
      <p className="text-sm text-slate-600">Voices come from your device, so the list differs between phones and computers.</p>
    </div>
  );
}
