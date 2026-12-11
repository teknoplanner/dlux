"use client";
import React, { useState } from "react";
import { Button, Checkbox, Input, Segmented, Select } from "@/components/ui/form";
import { baseName, cornerXY, kb, pageLabel, type Corner, type NumFormat } from "@/lib/tools/pdf";
import { Err, FileDrop, Private, Working, download, loadPdfLib, usePdf } from "./shared";

const POS = [["bc", "Bottom center"], ["br", "Bottom right"], ["bl", "Bottom left"], ["tc", "Top center"], ["tr", "Top right"], ["tl", "Top left"]] as const;

export default function PageNumbers() {
  const pdf = usePdf();
  const [pos, setPos] = useState<Corner>("bc"), [fmt, setFmt] = useState<NumFormat>("n"), [size, setSize] = useState<"9" | "11" | "14">("11");
  const [start, setStart] = useState("1"), [skipFirst, setSkipFirst] = useState(false), [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const s = Math.max(0, parseInt(start) || 1);

  const save = async () => {
    setErr(""); setBusy(true);
    try {
      const { StandardFonts, rgb } = await import("pdf-lib");
      const doc = await loadPdfLib(pdf.bytes!), font = await doc.embedFont(StandardFonts.Helvetica), pages = doc.getPages();
      const counted = skipFirst ? pages.slice(1) : pages;
      counted.forEach((p, i) => {
        const text = pageLabel(fmt, i, counted.length, s), fs = +size, tw = font.widthOfTextAtSize(text, fs);
        const box = p.getCropBox(), { x, y } = cornerXY(pos, box.width, box.height, tw, fs);
        p.drawText(text, { x: box.x + x, y: box.y + y, size: fs, font, color: rgb(0.2, 0.2, 0.2) });
      });
      download(await doc.save(), `${baseName(pdf.file!.name)}-numbered.pdf`);
    } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  };

  return (
    <div className="space-y-4">
      <FileDrop accept="application/pdf,.pdf" onFiles={(f) => pdf.load(f[0])} title={pdf.file ? pdf.file.name : "Choose a PDF or drop it here"} hint={pdf.file ? `${pdf.total} pages · ${kb(pdf.file.size)}` : "Add page numbers to reports, theses and handouts."} />
      <Err msg={pdf.err || err} />
      {pdf.opening && <Working text="Opening PDF…" />}
      {pdf.total > 0 && (
        <div className="live-in space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Position" value={pos} onChange={setPos} options={POS} />
            <Select label="Format" value={fmt} onChange={setFmt} options={[["n", "1, 2, 3"], ["page-n-of", "Page 1 of 10"], ["n-of", "1 / 10"]]} />
            <Segmented label="Text size" value={size} onChange={setSize} options={[["9", "Small"], ["11", "Medium"], ["14", "Large"]]} />
            <Input label="First number" inputMode="numeric" value={start} onChange={(e) => setStart(e.target.value.replace(/\D/g, ""))} />
          </div>
          <Checkbox checked={skipFirst} onChange={setSkipFirst}>Leave the first page (cover) without a number</Checkbox>
          <p className="text-sm text-slate-600">Preview: <strong className="font-semibold text-slate-900">{pageLabel(fmt, 0, skipFirst ? pdf.total - 1 : pdf.total, s)}</strong> on the {skipFirst ? "second" : "first"} page.</p>
          {busy ? <Working text="Adding numbers…" /> : <Button onClick={save} className="w-full sm:w-auto">Add page numbers</Button>}
        </div>
      )}
      <Private />
    </div>
  );
}
