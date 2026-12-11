"use client";
import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { Button, Input, Segmented, Select, Slider, Textarea } from "@/components/ui/form";

type Kind = "url" | "text" | "wifi" | "email";

export default function QrCodeGenerator() {
  const [kind, setKind] = useState<Kind>("url"), [url, setUrl] = useState("https://dluckyx.cloud/"), [text, setText] = useState("");
  const [ssid, setSsid] = useState(""), [pass, setPass] = useState(""), [sec, setSec] = useState<"WPA" | "WEP" | "nopass">("WPA");
  const [mail, setMail] = useState(""), [subject, setSubject] = useState("");
  const [size, setSize] = useState(320), [ecl, setEcl] = useState<"L" | "M" | "Q" | "H">("M"), [fg, setFg] = useState("#0f172a"), [bg, setBg] = useState("#ffffff");
  const canvas = useRef<HTMLCanvasElement>(null), [err, setErr] = useState("");
  const esc = (s: string) => s.replace(/([\;,:"])/g, "\\$1");
  const data = kind === "url" ? url : kind === "text" ? text : kind === "wifi" ? (ssid ? `WIFI:T:${sec};S:${esc(ssid)};${sec === "nopass" ? "" : `P:${esc(pass)};`};` : "") : mail ? `mailto:${mail}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}` : "";
  useEffect(() => {
    if (!canvas.current) return;
    if (!data) { canvas.current.getContext("2d")?.clearRect(0, 0, canvas.current.width, canvas.current.height); return; }
    QRCode.toCanvas(canvas.current, data, { width: size, margin: 2, errorCorrectionLevel: ecl, color: { dark: fg, light: bg } }).then(() => setErr(""), (e: Error) => setErr(e.message));
  }, [data, size, ecl, fg, bg]);
  const download = async (type: "png" | "svg") => {
    const a = document.createElement("a");
    a.href = type === "png" ? canvas.current!.toDataURL("image/png") : "data:image/svg+xml;charset=utf-8," + encodeURIComponent(await QRCode.toString(data, { type: "svg", margin: 2, errorCorrectionLevel: ecl, color: { dark: fg, light: bg } }));
    a.download = `qr-code.${type}`; a.click();
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <Segmented label="QR code for" value={kind} onChange={setKind} options={[["url", "Link"], ["text", "Text"], ["wifi", "Wi-Fi"], ["email", "Email"]]} />
        {kind === "url" && <Input label="Link" type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />}
        {kind === "text" && <Textarea label="Text" value={text} onChange={(e) => setText(e.target.value)} rows={4} />}
        {kind === "wifi" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Network name (SSID)" value={ssid} onChange={(e) => setSsid(e.target.value)} />
            <Input label="Password" value={pass} onChange={(e) => setPass(e.target.value)} disabled={sec === "nopass"} />
            <Select label="Security" value={sec} onChange={setSec} options={[["WPA", "WPA / WPA2 / WPA3"], ["WEP", "WEP"], ["nopass", "None"]]} className="sm:col-span-2" />
          </div>
        )}
        {kind === "email" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email address" type="email" value={mail} onChange={(e) => setMail(e.target.value)} />
            <Input label="Subject" hint="optional" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
        )}
        <Slider label="Size" value={size} onChange={setSize} min={160} max={1000} step={20} format={(v) => `${v} px`} />
        <div className="grid gap-4 sm:grid-cols-3">
          <Select label="Error correction" value={ecl} onChange={setEcl} options={[["L", "Low (7%)"], ["M", "Medium (15%)"], ["Q", "Quartile (25%)"], ["H", "High (30%)"]]} />
          <label className="text-sm font-semibold text-slate-800">Colour<input type="color" value={fg} onChange={(e) => setFg(e.target.value)} className="mt-1.5 block h-[46px] w-full cursor-pointer rounded-xl border border-slate-300" /></label>
          <label className="text-sm font-semibold text-slate-800">Background<input type="color" value={bg} onChange={(e) => setBg(e.target.value)} className="mt-1.5 block h-[46px] w-full cursor-pointer rounded-xl border border-slate-300" /></label>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 lg:w-[340px]">
        <canvas ref={canvas} className="h-auto w-full max-w-[320px] rounded-xl border border-slate-200 bg-white" aria-label="QR code preview" />
        {!data && <p className="text-sm text-slate-600">Fill in the fields to see the code.</p>}
        {err && <p role="alert" className="text-sm text-rose-700">{err}</p>}
        <div className="grid w-full max-w-[320px] grid-cols-2 gap-2">
          <Button onClick={() => download("png")} disabled={!data || !!err}>PNG</Button>
          <Button variant="secondary" onClick={() => download("svg")} disabled={!data || !!err}>SVG</Button>
        </div>
      </div>
    </div>
  );
}
