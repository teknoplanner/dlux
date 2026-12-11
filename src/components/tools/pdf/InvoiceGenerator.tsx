"use client";
import React, { useEffect, useState } from "react";
import { Download, Plus, Trash2 } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui/form";
import { invoiceTotals, type Line } from "@/lib/tools/pdf";
import { Err, download } from "./shared";

type Inv = { from: string; to: string; no: string; date: string; due: string; cur: string; lines: Line[]; tax: number; discount: number; notes: string };
const today = () => new Date().toISOString().slice(0, 10);
const plus = (d: string, days: number) => { const x = new Date(d); x.setDate(x.getDate() + days); return x.toISOString().slice(0, 10); };
const BLANK = (): Inv => ({ from: "", to: "", no: "INV-001", date: today(), due: plus(today(), 14), cur: "IDR", lines: [{ desc: "", qty: 1, price: 0 }], tax: 0, discount: 0, notes: "Thank you for your business." });
const CURS = ["IDR", "USD", "EUR", "SGD", "MYR", "GBP", "AUD", "JPY", "PHP", "THB", "INR"].map((c) => [c, c] as const);
const money = (n: number, cur: string) => { try { return new Intl.NumberFormat("en", { style: "currency", currency: cur, maximumFractionDigits: cur === "IDR" || cur === "JPY" ? 0 : 2 }).format(n); } catch { return `${cur} ${n.toFixed(2)}`; } };
const nice = (d: string) => (d ? new Date(d + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "");

async function makePdf(v: Inv) {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.create(), page = doc.addPage([595.28, 841.89]);
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ink = rgb(0.06, 0.09, 0.16), mute = rgb(0.39, 0.45, 0.55), accent = rgb(0.02, 0.47, 0.34), L = 50, R = 545;
  // Helvetica covers Latin text only; swap anything else so the PDF still saves.
  const safe = (s: string) => s.replace(/[^\x20-\x7E\xA0-\xFF\n]/g, "?");
  const text = (s: string, x: number, y: number, o: { size?: number; b?: boolean; color?: typeof ink; right?: boolean } = {}) => {
    const f = o.b ? bold : font, size = o.size ?? 10, t = safe(s);
    page.drawText(t, { x: o.right ? x - f.widthOfTextAtSize(t, size) : x, y, size, font: f, color: o.color ?? ink });
  };
  const block = (s: string, x: number, y: number) => safe(s).split("\n").slice(0, 6).forEach((l, i) => text(l, x, y - i * 14));
  const t = invoiceTotals(v.lines, v.tax, v.discount);

  text("INVOICE", L, 780, { size: 26, b: true, color: accent });
  text(v.no, R, 788, { size: 11, b: true, right: true });
  text(`Date: ${nice(v.date)}`, R, 772, { right: true, color: mute });
  if (v.due) text(`Due: ${nice(v.due)}`, R, 758, { right: true, color: mute });
  text("From", L, 720, { b: true, color: mute, size: 9 }); block(v.from, L, 704);
  text("Bill to", 320, 720, { b: true, color: mute, size: 9 }); block(v.to, 320, 704);

  let y = 600;
  page.drawRectangle({ x: L, y: y - 6, width: R - L, height: 22, color: rgb(0.94, 0.96, 0.95) });
  text("Description", L + 8, y, { b: true, size: 9 }); text("Qty", 350, y, { b: true, size: 9, right: true });
  text("Price", 450, y, { b: true, size: 9, right: true }); text("Amount", R - 8, y, { b: true, size: 9, right: true });
  y -= 26;
  for (const l of v.lines.filter((x) => x.desc || x.price)) {
    if (y < 170) break; // shortcut: one page holds about 17 items; add page breaks if people need longer invoices.
    text(l.desc.slice(0, 60), L + 8, y); text(String(l.qty), 350, y, { right: true });
    text(money(l.price, v.cur), 450, y, { right: true }); text(money(l.qty * l.price, v.cur), R - 8, y, { right: true });
    page.drawLine({ start: { x: L, y: y - 8 }, end: { x: R, y: y - 8 }, thickness: 0.5, color: rgb(0.89, 0.91, 0.94) });
    y -= 24;
  }
  y -= 8;
  const row = (k: string, val: string, b = false) => { text(k, 420, y, { color: b ? ink : mute, b, size: b ? 12 : 10, right: true }); text(val, R - 8, y, { b, size: b ? 12 : 10, right: true }); y -= b ? 22 : 18; };
  row("Subtotal", money(t.subtotal, v.cur));
  if (t.disc) row("Discount", `-${money(t.disc, v.cur)}`);
  if (v.tax) row(`Tax ${v.tax}%`, money(t.tax, v.cur));
  page.drawLine({ start: { x: 330, y: y + 10 }, end: { x: R, y: y + 10 }, thickness: 1, color: accent });
  y -= 4; row("Total", money(t.total, v.cur), true);
  if (v.notes) { text("Notes", L, 140, { b: true, color: mute, size: 9 }); block(v.notes, L, 124); }
  return doc.save();
}

export default function InvoiceGenerator() {
  const [v, setV] = useState<Inv | null>(null), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  useEffect(() => { try { setV({ ...BLANK(), ...JSON.parse(localStorage.getItem("invoice-draft") || "{}") }); } catch { setV(BLANK()); } }, []);
  useEffect(() => { if (v) localStorage.setItem("invoice-draft", JSON.stringify(v)); }, [v]);
  if (!v) return null;
  const up = <K extends keyof Inv>(k: K, val: Inv[K]) => setV({ ...v, [k]: val });
  const line = (i: number, p: Partial<Line>) => up("lines", v.lines.map((l, j) => (j === i ? { ...l, ...p } : l)));
  const t = invoiceTotals(v.lines, v.tax, v.discount);
  const save = async () => { setErr(""); setBusy(true); try { download(await makePdf(v), `${v.no || "invoice"}.pdf`); } catch { setErr("The PDF could not be created. Try again."); } setBusy(false); };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Textarea label="From (you)" rows={4} value={v.from} onChange={(e) => up("from", e.target.value)} placeholder={"Your name or business\nAddress\nEmail or phone"} />
        <Textarea label="Bill to (client)" rows={4} value={v.to} onChange={(e) => up("to", e.target.value)} placeholder={"Client name\nCompany\nAddress"} />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Input label="Invoice number" value={v.no} onChange={(e) => up("no", e.target.value)} />
        <Select label="Currency" value={v.cur} onChange={(c) => up("cur", c)} options={CURS} />
        <Input label="Date" type="date" value={v.date} onChange={(e) => up("date", e.target.value)} />
        <Input label="Due date" type="date" value={v.due} onChange={(e) => up("due", e.target.value)} />
      </div>

      <section className="space-y-2">
        <div className="hidden grid-cols-[minmax(0,1fr)_5rem_8rem_2.75rem] gap-2 px-1 text-xs font-semibold text-slate-500 sm:grid"><span>Item</span><span>Qty</span><span>Price</span><span /></div>
        {v.lines.map((l, i) => (
          <div key={i} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2.75rem] gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:grid-cols-[minmax(0,1fr)_5rem_8rem_2.75rem] sm:border-0 sm:p-0">
            <input aria-label={`Item ${i + 1} description`} placeholder="Description" value={l.desc} onChange={(e) => line(i, { desc: e.target.value })} className="col-span-3 min-h-[44px] rounded-xl border border-slate-300 px-3 text-[15px] focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15 sm:col-span-1" />
            <input aria-label={`Item ${i + 1} quantity`} inputMode="decimal" value={l.qty || ""} placeholder="Qty" onChange={(e) => line(i, { qty: parseFloat(e.target.value) || 0 })} className="min-h-[44px] min-w-0 rounded-xl border border-slate-300 px-3 text-[15px] tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
            <input aria-label={`Item ${i + 1} price`} inputMode="decimal" value={l.price || ""} placeholder="Price" onChange={(e) => line(i, { price: parseFloat(e.target.value) || 0 })} className="min-h-[44px] min-w-0 rounded-xl border border-slate-300 px-3 text-[15px] tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
            <button type="button" aria-label={`Remove item ${i + 1}`} disabled={v.lines.length === 1} onClick={() => up("lines", v.lines.filter((_, j) => j !== i))} className="flex min-h-[44px] items-center justify-center rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <Button variant="secondary" onClick={() => up("lines", [...v.lines, { desc: "", qty: 1, price: 0 }])}><Plus className="h-4 w-4" />Add item</Button>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid grid-cols-2 gap-4">
          <Input label="Tax %" inputMode="decimal" value={v.tax || ""} placeholder="0" onChange={(e) => up("tax", parseFloat(e.target.value) || 0)} />
          <Input label="Discount" inputMode="decimal" value={v.discount || ""} placeholder="0" onChange={(e) => up("discount", parseFloat(e.target.value) || 0)} />
        </div>
        <dl className="space-y-1 rounded-2xl bg-slate-900 p-4 text-sm text-slate-300">
          <div className="flex justify-between"><dt>Subtotal</dt><dd className="tabular-nums">{money(t.subtotal, v.cur)}</dd></div>
          {t.disc > 0 && <div className="flex justify-between"><dt>Discount</dt><dd className="tabular-nums">-{money(t.disc, v.cur)}</dd></div>}
          {v.tax > 0 && <div className="flex justify-between"><dt>Tax {v.tax}%</dt><dd className="tabular-nums">{money(t.tax, v.cur)}</dd></div>}
          <div className="flex justify-between border-t border-white/15 pt-2 text-lg font-bold text-white"><dt>Total</dt><dd className="tabular-nums">{money(t.total, v.cur)}</dd></div>
        </dl>
      </div>
      <Textarea label="Notes or payment details" rows={3} value={v.notes} onChange={(e) => up("notes", e.target.value)} placeholder="Bank name, account name and number, payment terms" />
      <Err msg={err} />
      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={busy || !t.subtotal}><Download className="h-4 w-4" />{busy ? "Creating PDF…" : "Download invoice PDF"}</Button>
        <Button variant="secondary" onClick={() => { if (confirm("Clear this invoice and start a new one?")) setV(BLANK()); }}>New invoice</Button>
      </div>
      <p className="text-xs leading-relaxed text-slate-500">Your invoice is saved in this browser only, so you can come back and edit it. Nothing is sent to a server.</p>
    </div>
  );
}
