"use client";
import React, { useEffect, useRef, useState } from "react";
import { Circle, Download, Square } from "lucide-react";
import { Button, Switch } from "@/components/ui/form";
import { kb } from "@/lib/tools/pdf";
import { Err, download } from "./shared";
import { clock, extFor, pickMime, stamp } from "./recorder";

export default function ScreenRecorder() {
  const [supported, setSupported] = useState(true), [mic, setMic] = useState(true), [state, setState] = useState<"idle" | "rec" | "done">("idle");
  const [secs, setSecs] = useState(0), [out, setOut] = useState<{ blob: Blob; url: string } | null>(null), [err, setErr] = useState("");
  const rec = useRef<MediaRecorder | null>(null), streams = useRef<MediaStream[]>([]), live = useRef<HTMLVideoElement>(null), t0 = useRef(0);
  useEffect(() => { setSupported(!!navigator.mediaDevices?.getDisplayMedia && typeof MediaRecorder !== "undefined"); }, []);
  useEffect(() => { if (state !== "rec") return; const id = setInterval(() => setSecs((Date.now() - t0.current) / 1000), 250); return () => clearInterval(id); }, [state]);
  useEffect(() => () => { streams.current.forEach((s) => s.getTracks().forEach((t) => t.stop())); }, []);
  useEffect(() => () => { if (out) URL.revokeObjectURL(out.url); }, [out]);

  const stopAll = () => { streams.current.forEach((s) => s.getTracks().forEach((t) => t.stop())); streams.current = []; };
  const start = async () => {
    setErr("");
    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
      streams.current = [screen];
      const tracks = [...screen.getVideoTracks()], audio: MediaStreamTrack[] = [...screen.getAudioTracks()];
      if (mic) {
        try { const m = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); streams.current.push(m); audio.push(...m.getAudioTracks()); }
        catch { setErr("Microphone was blocked, so only the screen (and tab sound, if shared) is recorded."); }
      }
      // Mix screen sound and microphone into one track.
      if (audio.length > 1) {
        const ctx = new AudioContext(), dest = ctx.createMediaStreamDestination();
        audio.forEach((a) => ctx.createMediaStreamSource(new MediaStream([a])).connect(dest));
        tracks.push(...dest.stream.getAudioTracks());
      } else tracks.push(...audio);
      const mime = pickMime("video"), chunks: Blob[] = [];
      const r = new MediaRecorder(new MediaStream(tracks), mime ? { mimeType: mime, videoBitsPerSecond: 4_000_000 } : undefined);
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      r.onstop = () => { const blob = new Blob(chunks, { type: r.mimeType || "video/webm" }); setOut({ blob, url: URL.createObjectURL(blob) }); setState("done"); stopAll(); };
      screen.getVideoTracks()[0].onended = () => r.state !== "inactive" && r.stop(); // user pressed the browser's own Stop sharing
      if (live.current) live.current.srcObject = screen;
      r.start(1000); rec.current = r; t0.current = Date.now(); setSecs(0); setOut(null); setState("rec");
    } catch (e) {
      stopAll();
      if ((e as Error).name !== "NotAllowedError") setErr("Recording could not start. Try again, or use another browser such as Chrome or Edge.");
    }
  };

  if (!supported) return <p className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">This browser cannot record the screen. Phones and tablets do not allow it from a web page; on Android and iPhone use the built-in screen recorder in the quick settings panel. On a computer, use Chrome, Edge or Firefox.</p>;

  return (
    <div className="space-y-4">
      {state !== "rec" && <Switch checked={mic} onChange={setMic}>Also record my microphone</Switch>}
      <div className="relative overflow-hidden rounded-2xl bg-slate-900">
        {state === "rec" && <video ref={live} autoPlay muted playsInline className="aspect-video w-full object-contain" />}
        {state === "done" && out && <video src={out.url} controls playsInline className="aspect-video w-full bg-black object-contain" />}
        {state === "idle" && <div className="flex aspect-video items-center justify-center p-6 text-center text-slate-300">Press Start, then choose a screen, window or browser tab to record.</div>}
        {state === "rec" && <span className="absolute left-3 top-3 flex items-center gap-2 rounded-lg bg-red-600 px-2.5 py-1 text-sm font-semibold tabular-nums text-white"><span className="h-2 w-2 animate-pulse rounded-full bg-white" aria-hidden />REC {clock(secs)}</span>}
      </div>
      <Err msg={err} />
      <div className="flex flex-wrap gap-2">
        {state === "rec"
          ? <Button onClick={() => rec.current?.stop()} className="bg-red-600 hover:bg-red-700"><Square className="h-4 w-4" />Stop recording</Button>
          : <Button onClick={start}><Circle className="h-4 w-4 fill-current" />{state === "done" ? "Record again" : "Start recording"}</Button>}
        {state === "done" && out && <Button variant="secondary" onClick={() => download(out.blob, `screen-recording-${stamp()}.${extFor(out.blob.type)}`)}><Download className="h-4 w-4" />Download ({kb(out.blob.size)}, {clock(secs)})</Button>}
      </div>
      <p className="text-xs leading-relaxed text-slate-500">The recording stays on your device; nothing is uploaded. To include sound from a video or call, choose a browser tab and tick Share tab audio.</p>
    </div>
  );
}
