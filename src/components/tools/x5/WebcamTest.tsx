"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, Download, Video, VideoOff } from "lucide-react";
import { Button, Select, Stat, Switch } from "@/components/ui/form";
import { ratioOf } from "@/lib/tools/calc2";
import { Err, download } from "../pdf/shared";
import { stamp } from "../pdf/recorder";
import { Note, canvas, toBlob } from "./shared";

const WHY: Record<string, string> = {
  NotAllowedError: "Camera access was blocked. Click the camera icon in the address bar to allow it, check your system privacy settings, then try again.",
  NotFoundError: "No camera was found. Plug one in or turn on the camera switch or cover on your laptop, then try again.",
  NotReadableError: "The camera is there but another app is using it. Close Zoom, Teams, OBS or other tabs, then try again.",
  OverconstrainedError: "That camera is no longer connected. Choose another one.",
};
export default function WebcamTest() {
  const [state, setState] = useState<"idle" | "ask" | "on">("idle"), [err, setErr] = useState(""), [devs, setDevs] = useState<MediaDeviceInfo[]>([]), [dev, setDev] = useState("default"), [mirror, setMirror] = useState(true), [fps, setFps] = useState(0), [size, setSize] = useState({ w: 0, h: 0, max: 0, top: "" }), [shot, setShot] = useState<{ url: string; blob: Blob } | null>(null);
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), job = useRef(0), light = useRef<HTMLCanvasElement | null>(null), [lum, setLum] = useState(-1);
  const stop = () => { job.current++; stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; if (video.current) video.current.srcObject = null; setState("idle"); setFps(0); };
  useEffect(() => () => { job.current++; stream.current?.getTracks().forEach((t) => t.stop()); }, []);
  useEffect(() => () => { if (shot) URL.revokeObjectURL(shot.url); }, [shot]);
  const start = async (id = dev) => {
    stop(); setErr(""); const me = ++job.current;
    if (!navigator.mediaDevices?.getUserMedia) return setErr("This browser cannot open a camera here. Use a current version of Chrome, Edge, Firefox or Safari.");
    setState("ask");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { ...(id !== "default" && { deviceId: { exact: id } }), width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 60 } } });
      if (me !== job.current) return s.getTracks().forEach((t) => t.stop());
      stream.current = s; const track = s.getVideoTracks()[0], v = video.current!; v.srcObject = s; await v.play().catch(() => {});
      track.onended = () => { if (me === job.current) { stop(); setErr("The camera was disconnected or its permission was removed."); } };
      const cap = track.getCapabilities?.(); setSize({ w: v.videoWidth, h: v.videoHeight, max: Math.round(cap?.frameRate?.max ?? 0), top: (cap?.width?.max ?? 0) > v.videoWidth ? `${cap!.width!.max} × ${cap!.height!.max}` : "" }); setState("on");
      setDevs((await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput"));
      if (id === "default") { const real = track.getSettings().deviceId; if (real) setDev(real); }
      if (!("requestVideoFrameCallback" in v)) return setFps(Math.round(track.getSettings().frameRate ?? 0));
      const times: number[] = []; let last = 0;
      const tick = (now: number) => {
        if (me !== job.current) return;
        times.push(now); while (times.length > 2 && now - times[0] > 2000) times.shift();
        if (now - last > 500 && times.length > 5) {
          last = now; setFps(Math.round(((times.length - 1) * 1000) / (now - times[0]))); setSize((o) => (o.w === v.videoWidth && o.h === v.videoHeight ? o : { ...o, w: v.videoWidth, h: v.videoHeight }));
          const c = (light.current ??= canvas(32, 18)[0]), g = c.getContext("2d", { willReadFrequently: true })!; g.drawImage(v, 0, 0, 32, 18);
          const d = g.getImageData(0, 0, 32, 18).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; setLum(sum / (d.length / 4) / 2.55);
        }
        v.requestVideoFrameCallback(tick);
      };
      v.requestVideoFrameCallback(tick);
    } catch (e) { if (me === job.current) { setState("idle"); setErr(WHY[(e as Error).name] ?? "The camera could not be started. Reload the page and try again."); } }
  };
  const snap = async () => {
    const v = video.current!, [c, g] = canvas(v.videoWidth, v.videoHeight); if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); } g.drawImage(v, 0, 0);
    const b = await toBlob(c, "image/jpeg", 0.95); if (b) setShot({ blob: b, url: URL.createObjectURL(b) });
  };
  const on = state === "on", r = size.w ? ratioOf(size.w, size.h) : null;
  return (
    <div className="space-y-5">
      <div className="relative flex aspect-video max-h-[65vh] w-full items-center justify-center overflow-hidden rounded-2xl bg-slate-900">
        <video ref={video} muted playsInline aria-label="Live camera picture" className={`h-full w-full object-contain ${mirror ? "-scale-x-100" : ""} ${on ? "" : "hidden"}`} />
        {!on && <div className="flex flex-col items-center gap-4 p-6 text-center text-slate-200"><VideoOff className="h-10 w-10 text-slate-400" aria-hidden /><p aria-live="polite">{state === "ask" ? "Waiting for permission. Choose Allow in the browser message." : "The camera is off."}</p>{state === "idle" && <Button onClick={() => start()}><Video className="h-4 w-4" />Test my camera</Button>}</div>}
        {on && <span className="absolute left-3 top-3 flex items-center gap-2 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-white"><span className="h-2 w-2 rounded-full bg-red-500" aria-hidden />Live</span>}
      </div>
      <Err msg={err} />
      {on && (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <div className="col-span-2"><Stat strong label="Resolution" value={size.w ? `${size.w} × ${size.h}` : "…"} /></div><Stat label="Frames per second" value={fps ? `${fps}${size.max > fps ? ` of ${size.max}` : ""}` : "Measuring"} />
            <Stat label="Picture shape" value={r ? `${r[0]}:${r[1]}` : "…"} /><div className="col-span-2 sm:col-span-1"><Stat label="Megapixels" value={((size.w * size.h) / 1e6).toFixed(1)} /></div>
          </div>
          <p className="text-sm text-slate-700" aria-live="polite">{lum < 0 ? "Checking the light…" : lum < 3 ? "The picture is black. Open the camera cover or shutter." : lum < 25 ? "Your camera works, but the picture is dark. Turn on a light in front of you." : lum > 85 ? "Your camera works, but the picture is very bright. Move away from the window or lamp." : "Your camera works and the light looks fine."}</p>
          <div className="flex flex-wrap items-end gap-3">
            {devs.length > 1 && <Select label="Camera" value={dev} onChange={(v) => { setDev(v); start(v); }} options={devs.map((d, i) => [d.deviceId || `c${i}`, d.label || `Camera ${i + 1}`] as const)} className="w-full sm:w-72" />}
            <Button onClick={snap}><Camera className="h-4 w-4" />Take a photo</Button><Button variant="secondary" onClick={stop}><VideoOff className="h-4 w-4" />Turn off</Button>
            <Switch checked={mirror} onChange={setMirror}>Mirror the picture</Switch>
          </div>
          {size.top && <p className="text-sm text-slate-600">This test asks for Full HD, as most apps do. Your camera reports up to {size.top}.</p>}
          {devs.length === 1 && devs[0].label && <p className="text-sm text-slate-600">Camera in use: {devs[0].label}</p>}
        </>
      )}
      {shot && <figure className="space-y-2"><img src={shot.url} alt="The photo you just took" className="max-h-72 rounded-xl border border-slate-200" /><Button variant="secondary" onClick={() => download(shot.blob, `webcam-${stamp()}.jpg`)}><Download className="h-4 w-4" />Download photo</Button></figure>}
      <Note>The video stays on your device. Nothing is recorded or uploaded, and the camera light goes off when you turn it off or leave the page.</Note>
    </div>
  );
}
