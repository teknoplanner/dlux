"use client";
import React, { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { ExternalLink } from "lucide-react";
import { Button, CopyButton, Input, Textarea } from "@/components/ui/form";
import { waLink, waNumber } from "@/lib/tools/x2";
import { download } from "../pdf/shared";
import { linkButton } from "./shared";

const QR = { margin: 2, errorCorrectionLevel: "M", color: { dark: "#0f172a", light: "#ffffff" } } as const;

export default function WhatsappLink() {
  const [phone, setPhone] = useState("+1 555 123 4567"), [msg, setMsg] = useState("Hi! I saw your page and have a question."), [qrErr, setQrErr] = useState(""), canvas = useRef<HTMLCanvasElement>(null);
  const { digits, error } = waNumber(phone), link = error || (!digits && !msg.trim()) ? "" : waLink(digits, msg);
  useEffect(() => {
    const c = canvas.current; if (!c) return;
    if (!link) { c.getContext("2d")?.clearRect(0, 0, c.width, c.height); setQrErr(""); return; }
    QRCode.toCanvas(c, link, { ...QR, width: 640 }).then(() => { c.removeAttribute("style"); setQrErr(""); }, () => setQrErr("The message is too long for a QR code. The link still works."));
  }, [link]);
  const png = () => canvas.current?.toBlob((b) => b && download(b, "whatsapp-qr.png"));
  const svg = async () => download(new Blob([await QRCode.toString(link, { ...QR, type: "svg" })], { type: "image/svg+xml" }), "whatsapp-qr.svg");
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0 space-y-4">
        <Input label="Phone number" hint="with country code" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+62 812 3456 7890" aria-invalid={!!error} />
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
        <Textarea label="Message" hint={`${[...msg].length} characters`} value={msg} onChange={(e) => setMsg(e.target.value)} rows={4} maxLength={2000} className="[&_textarea]:min-h-[120px]" />
        <div aria-live="polite" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-semibold text-slate-600">Your link</p>
          <p className="mt-1 max-h-40 overflow-y-auto break-all font-mono text-[15px] font-semibold text-emerald-950">{link || "Fix the number to get a link."}</p>
          {link && <div className="mt-4 flex flex-wrap gap-2"><CopyButton text={link} label="Copy link" /><a href={link} target="_blank" rel="noopener noreferrer" className={`${linkButton} bg-emerald-700 text-white hover:bg-emerald-800`}>Test it<ExternalLink className="h-4 w-4" /></a></div>}
        </div>
      </div>
      <div className="mx-auto w-full max-w-[300px] space-y-3">
        <canvas ref={canvas} role="img" aria-label="QR code that opens the WhatsApp chat" className={`h-auto w-full rounded-xl border border-slate-200 bg-white ${link && !qrErr ? "" : "opacity-20"}`} />
        {!qrErr && link.length > 300 && <p className="text-sm text-amber-900">This message makes a very dense code. Shorten it so phones can scan it from a distance.</p>}
        {qrErr && <p role="alert" className="text-sm text-rose-700">{qrErr}</p>}
        <div className="grid grid-cols-2 gap-2"><Button onClick={png} disabled={!link || !!qrErr}>PNG</Button><Button variant="secondary" onClick={svg} disabled={!link || !!qrErr}>SVG</Button></div>
        <p className="text-xs leading-relaxed text-slate-500">The number and message stay in this page until you open the link. This page is not connected to WhatsApp.</p>
      </div>
    </div>
  );
}
