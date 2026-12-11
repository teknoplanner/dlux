"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Select } from "@/components/ui/form";

export default function MicTest() {
  const [on, setOn] = useState(false), [lvl, setLvl] = useState(0), [peak, setPeak] = useState(0), [err, setErr] = useState(""), [devs, setDevs] = useState<MediaDeviceInfo[]>([]), [dev, setDev] = useState("");
  const [rec, setRec] = useState<string | null>(null), [recording, setRecording] = useState(false);
  const stream = useRef<MediaStream>(), raf = useRef(0), mr = useRef<MediaRecorder>();
  const stop = () => { cancelAnimationFrame(raf.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = undefined; setOn(false); setLvl(0); };
  useEffect(() => stop, []);
  const start = async (id = dev) => {
    stop(); setErr("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: id ? { deviceId: { exact: id } } : true });
      stream.current = s; setOn(true); setPeak(0);
      const list = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "audioinput"); setDevs(list);
      const c = new AudioContext(), a = c.createAnalyser(); a.fftSize = 1024; c.createMediaStreamSource(s).connect(a);
      const buf = new Float32Array(a.fftSize);
      const tick = () => { a.getFloatTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v)); const p = Math.min(100, Math.round(m * 100)); setLvl(p); setPeak((x) => Math.max(x, p)); raf.current = requestAnimationFrame(tick); };
      tick();
    } catch (e) {
      setErr((e as Error).name === "NotAllowedError" ? "Microphone access was blocked. Allow it from the icon in your address bar, then try again." : (e as Error).name === "NotFoundError" ? "No microphone was found. Plug one in and try again." : "The microphone could not be started.");
    }
  };
  const record = () => {
    if (!stream.current) return;
    const chunks: Blob[] = [], m = new MediaRecorder(stream.current); mr.current = m;
    m.ondataavailable = (e) => chunks.push(e.data); m.onstop = () => { setRec((old) => { if (old) URL.revokeObjectURL(old); return URL.createObjectURL(new Blob(chunks, { type: m.mimeType })); }); setRecording(false); };
    m.start(); setRecording(true); setTimeout(() => m.state === "recording" && m.stop(), 5000);
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => (on ? stop() : start())}>{on ? "Stop microphone" : "Test my microphone"}</Button>
        {on && <Button variant="secondary" onClick={record} disabled={recording}>{recording ? "Recording 5 s…" : "Record 5 seconds"}</Button>}
      </div>
      {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
      {devs.length > 1 && <Select label="Microphone" value={dev} onChange={(v) => { setDev(v); start(v); }} options={[["", "Default"], ...devs.map((d, i) => [d.deviceId, d.label || `Microphone ${i + 1}`] as const)]} />}
      <div>
        <div className="h-8 overflow-hidden rounded-full bg-slate-100" role="meter" aria-label="Input level" aria-valuenow={lvl} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full transition-[width] duration-75 ${lvl > 90 ? "bg-rose-600" : "bg-emerald-600"}`} style={{ width: `${lvl}%` }} />
        </div>
        <p className="mt-2 text-sm text-slate-700">{on ? (peak < 3 ? "No sound yet. Say something." : `Your microphone works. Peak level ${peak}%${peak > 90 ? ", which is close to clipping: lower the input volume." : "."}`) : "Press the button and allow microphone access. Nothing is uploaded."}</p>
      </div>
      {rec && <audio controls src={rec} className="w-full" />}
    </div>
  );
}
