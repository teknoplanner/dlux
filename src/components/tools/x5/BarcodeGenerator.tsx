"use client";
import React, { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Input, Segmented, Slider, Switch } from "@/components/ui/form";
import { barcode, barcodeSvg, type Symbology } from "@/lib/tools/x5";
import { Err, download } from "../pdf/shared";
import { ColorField, Note, svgToCanvas, toBlob } from "./shared";
import { contrast, hexToRgb } from "@/lib/tools/calc";

const TYPES: Record<Symbology, [string, string, string]> = {
  code128: ["Code 128", "DLX-2026-0042", "Any keyboard character. The usual choice for labels, stock and shipping."],
  ean13: ["EAN-13", "590123412345", "12 digits, and the 13th (check) digit is added. Used on retail goods worldwide."],
  upca: ["UPC-A", "03600029145", "11 digits, and the 12th (check) digit is added. Used on retail goods in the US and Canada."],
  code39: ["Code 39", "PART-1234", "Capital letters, digits and - . $ / + %. Older industrial and badge systems."],
};
export default function BarcodeGenerator() {
  const [type, setType] = useState<Symbology>("code128"), [text, setText] = useState(TYPES.code128[1]), [unit, setUnit] = useState(2), [height, setHeight] = useState(90), [label, setLabel] = useState(true), [chk, setChk] = useState(false), [color, setColor] = useState("#000000"), [bg, setBg] = useState("#ffffff"), [bad, setBad] = useState("");
  const { svg, code, err } = useMemo(() => {
    try { const code = barcode(type, text, chk); return { code, svg: barcodeSvg(type, code, { unit, height, label, color, bg }), err: "" }; } catch (e) { return { code: null, svg: "", err: (e as Error).message }; }
  }, [type, text, unit, height, label, chk, color, bg]);
  const name = `barcode-${(code?.text ?? "").replace(/[^\w-]+/g, "_")}`;
  const png = async () => {
    setBad("");
    try { const s = 4, [w, h] = svg.match(/width="(\d+)" height="(\d+)"/)!.slice(1).map(Number), b = await toBlob(await svgToCanvas(svg, w * s, h * s)); if (!b) throw new Error("Your browser could not create the PNG."); download(b, `${name}.png`); } catch (e) { setBad((e as Error).message); }
  };
  const lum = (h: string) => contrast(hexToRgb(h)!, [0, 0, 0]), weak = lum(color) >= lum(bg) || contrast(hexToRgb(color)!, hexToRgb(bg)!) < 4;
  return (
    <div className="space-y-5">
      <Segmented label="Barcode type" value={type} onChange={(t) => { setType(t); setText(TYPES[t][1]); }} options={(Object.keys(TYPES) as Symbology[]).map((k) => [k, TYPES[k][0]] as const)} />
      <p className="text-sm text-slate-700">{TYPES[type][2]}</p>
      <Input label={type === "ean13" || type === "upca" ? "Number" : "Text or number"} value={text} onChange={(e) => setText(e.target.value)} inputMode={type === "ean13" || type === "upca" ? "numeric" : undefined} spellCheck={false} aria-invalid={!!err} />
      <Err msg={err} />
      {svg && (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
          <img src={`data:image/svg+xml,${encodeURIComponent(svg)}`} alt={`${TYPES[type][0]} barcode for ${code!.text}`} className="mx-auto h-auto max-w-full" />
          <p className="mt-3 text-sm text-slate-700" aria-live="polite">Encodes <strong className="font-mono text-slate-900">{code!.text}</strong>{code!.check !== undefined && <> · check {type === "code128" ? "value" : "digit"} <strong className="font-mono text-slate-900">{code!.check}</strong></>}</p>
        </div>
      )}
      {weak && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Scanners need dark bars on a light background with strong contrast. This pair may not scan.</p>}
      <div className="flex flex-wrap gap-2"><Button onClick={png} disabled={!svg}><Download className="h-4 w-4" />PNG</Button><Button variant="secondary" onClick={() => download(new Blob([svg], { type: "image/svg+xml" }), `${name}.svg`)} disabled={!svg}><Download className="h-4 w-4" />SVG for print</Button><CopyButton text={svg} label="Copy SVG code" /></div>
      <Err msg={bad} />
      <div className="grid gap-5 sm:grid-cols-2">
        <Slider label="Bar width" value={unit} onChange={setUnit} min={1} max={4} format={(v) => `${v} px`} />
        <Slider label="Height" value={height} onChange={setHeight} min={30} max={200} step={5} format={(v) => `${v} px`} />
        <ColorField label="Bar color" value={color} onChange={setColor} /><ColorField label="Background" value={bg} onChange={setBg} />
        <Switch checked={label} onChange={setLabel}>Show the text under the bars</Switch>
        {type === "code39" && <Switch checked={chk} onChange={setChk}>Add a mod 43 check character</Switch>}
      </div>
      <Note>A number you make up is fine for your own stock. To sell a product in shops you need a number issued by GS1. Print a test and scan it before a large run.</Note>
    </div>
  );
}
