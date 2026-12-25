"use client";
import React, { useEffect, useRef, useState } from "react";
import { Camera, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/form";
import { barcodeError, foodLevel } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, Chips, H, Note, SearchForm, State, useKeyed } from "./shared";

type P = { product_name?: string; product_name_en?: string; brands?: string; quantity?: string; image_front_small_url?: string; nutriments?: Record<string, number | string>; allergens_tags?: string[]; traces_tags?: string[]; nutriscore_grade?: string; nova_group?: number; ingredients_text?: string; ingredients_text_en?: string; serving_size?: string };
type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type BD = { new (o: { formats: string[] }): Detector };
const getBD = () => (window as unknown as { BarcodeDetector?: BD }).BarcodeDetector;
const SAMPLES: Record<string, string> = { "Nutella": "3017620422003", "Coca-Cola": "5449000000996", "Snickers": "5000159461122" };
const NUTR: [string, string, string, boolean?][] = [["energy-kcal", "Energy", "kcal"], ["fat", "Fat", "g"], ["saturated-fat", "of which saturated", "g", true], ["carbohydrates", "Carbohydrate", "g"], ["sugars", "of which sugars", "g", true], ["fiber", "Fiber", "g"], ["proteins", "Protein", "g"], ["salt", "Salt", "g"]];
const LEVEL = { Low: "bg-emerald-100 text-emerald-900", Medium: "bg-amber-200 text-amber-950", High: "bg-red-100 text-red-900" };
const NOVA = ["", "Unprocessed or little processed", "Cooking ingredient", "Processed", "Ultra-processed"];
const tags = (t?: string[]) => [...new Set((t ?? []).map((x) => x.replace(/^[a-z]{2}:/, "").replace(/-/g, " ")))].join(", ");

export default function FoodBarcode() {
  const [input, setInput] = useState("3017620422003"), [code, setCode] = useState("3017620422003"), [cam, setCam] = useState(false), [on, setOn] = useState(false), [msg, setMsg] = useState("");
  const video = useRef<HTMLVideoElement>(null), stream = useRef<MediaStream | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(), gone = useRef(false);
  const go = (v: string) => { const c = v.replace(/[\s-]/g, ""), e = barcodeError(c); setInput(c); setMsg(e); if (!e) setCode(c); };
  const stop = () => { clearTimeout(timer.current); stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; setOn(false); };
  // Camera scanning needs the browser's own barcode reader; typing works everywhere.
  useEffect(() => { gone.current = false; setCam(!!getBD() && !!navigator.mediaDevices); return () => { gone.current = true; stop(); }; }, []);
  const start = async () => {
    setMsg("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: { ideal: 1280 } } });
      if (gone.current) { s.getTracks().forEach((t) => t.stop()); return; }
      stream.current = s; setOn(true);
      const v = video.current!, det = new (getBD()!)({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
      v.srcObject = s; await v.play();
      const tick = async () => {
        if (!stream.current) return;
        const x = (await det.detect(v).catch(() => []))[0]?.rawValue;
        if (x && !barcodeError(x)) { stop(); go(x); return; }
        if (stream.current) timer.current = setTimeout(tick, 250);
      };
      tick();
    } catch (e) { stop(); setMsg((e as Error).name === "NotAllowedError" ? "Camera access was blocked. Type the digits under the barcode instead." : "The camera could not be used. Type the digits under the barcode instead."); }
  };
  const r = useKeyed<P | null>(async (s) => {
    const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_en,brands,quantity,image_front_small_url,nutriments,allergens_tags,traces_tags,nutriscore_grade,nova_group,ingredients_text,ingredients_text_en,serving_size`, { signal: s });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(res.status === 429 ? "The food database is busy. Wait a minute and try again." : `The food database answered with an error (${res.status}). Try again shortly.`);
    const j = (await res.json()) as { status: number; product?: P };
    return j.status === 1 && j.product ? j.product : null;
  }, code);

  return (
    <div className="space-y-5">
      <SearchForm label="Barcode number" value={input} onChange={setInput} onSubmit={() => go(input)} button="Look up" placeholder="3017620422003" inputMode="numeric" maxLength={20}>
        {cam && <Button variant="secondary" className="flex-1 sm:flex-none" onClick={on ? stop : start}>{on ? <CameraOff className="h-4 w-4" /> : <Camera className="h-4 w-4" />}{on ? "Stop" : "Scan"}</Button>}
      </SearchForm>
      <video ref={video} playsInline muted aria-label="Camera view" className={`aspect-video w-full rounded-2xl bg-slate-900 object-cover ${on ? "" : "hidden"}`} />
      {msg && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{msg}</p>}
      <Chips items={Object.keys(SAMPLES)} active={Object.keys(SAMPLES).find((k) => SAMPLES[k] === code)} onPick={(k) => go(SAMPLES[k])} />
      <State r={r} sk="h-96">{(p) => {
        if (!p) return <Note>No product with barcode {code} is in the database yet. You can add it at <A href="https://world.openfoodfacts.org/">Open Food Facts</A>, which is written by volunteers.</Note>;
        const get = (k: string, s = "_100g") => { const v = p.nutriments?.[k + s]; return v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v); };
        const drink = /\d\s*(ml|cl|dl|l|litres?|liters?)\b/i.test(p.quantity ?? "");
        const rows = NUTR.filter(([k]) => get(k) !== null), serving = !!p.serving_size && rows.some(([k]) => get(k, "_serving") !== null), al = tags(p.allergens_tags), tr = tags(p.traces_tags), grade = /^[a-e]$/.test(p.nutriscore_grade ?? "") ? p.nutriscore_grade!.toUpperCase() : "", ing = p.ingredients_text_en || p.ingredients_text;
        const f = (n: number) => n.toLocaleString("en", { maximumFractionDigits: n < 1 ? 2 : 1 });
        return (
          <div className="live-in space-y-5">
            <header className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.image_front_small_url?.startsWith("https://") && <img src={p.image_front_small_url} alt="" className="h-28 w-24 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-1" />}
              <div className="min-w-0"><h3 className="break-words font-display text-2xl font-bold text-slate-900 sm:text-3xl">{p.product_name_en || p.product_name || "Unnamed product"}</h3><p className="text-slate-600">{[p.brands?.split(",").slice(0, 2).join(", "), p.quantity].filter(Boolean).join(", ")}</p>
                <p className="mt-2 flex flex-wrap gap-2 text-sm">{grade && <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-semibold text-white">Nutri-Score {grade}</span>}{!!p.nova_group && NOVA[p.nova_group] && <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-800">{NOVA[p.nova_group]}</span>}</p></div>
            </header>
            <section className={`rounded-2xl border p-4 ${al ? "border-amber-300 bg-amber-50 text-amber-950" : "border-slate-200 bg-slate-50 text-slate-800"}`}><h4 className="font-semibold">Allergens</h4><p>{al ? <strong className="capitalize">{al}</strong> : "None listed. That can also mean nobody has entered them."}</p>{tr && <p className="mt-1 text-sm">May contain traces of {tr}</p>}<p className="mt-1 text-sm">Always read the package before you eat it if you have an allergy.</p></section>
            <section>
              <H>Nutrition{serving ? ` (serving: ${p.serving_size})` : ""}</H>
              {rows.length === 0 ? <Note>No nutrition values have been entered for this product.</Note> : (
                <div className={Card}><table className="w-full text-sm tabular-nums">
                  <thead className="bg-slate-100 text-slate-700"><tr><th className="px-3 py-2.5 text-left sm:px-4">Nutrient</th><th className="px-2 text-right">100 {drink ? "ml" : "g"}</th>{serving && <th className="px-3 text-right sm:px-4">Serving</th>}</tr></thead>
                  <tbody>{rows.map(([k, l, u, sub]) => { const v = get(k)!, lv = foodLevel(k, v, drink), sv = get(k, "_serving"); return <tr key={k} className="border-t border-slate-100"><td className={`py-2.5 pr-2 text-slate-900 ${sub ? "pl-6 text-slate-700 sm:pl-8" : "pl-3 font-semibold sm:pl-4"}`}>{l}{lv && <span className={`ml-2 inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${LEVEL[lv]}`}>{lv}</span>}</td><td className="whitespace-nowrap px-2 text-right font-semibold text-slate-900">{f(v)} {u}</td>{serving && <td className="whitespace-nowrap px-3 text-right text-slate-700 sm:px-4">{sv === null ? "" : `${f(sv)} ${u}`}</td>}</tr>; })}</tbody>
                </table></div>
              )}
              {rows.length > 0 && <p className="mt-2 text-xs text-slate-600">Low, medium and high follow the UK front-of-pack limits for {drink ? "100 ml of a drink" : "100 g of solid food"}.</p>}
            </section>
            {ing && <section><H>Ingredients</H><p className="text-sm leading-relaxed text-slate-700">{ing}</p></section>}
          </div>
        );
      }}</State>
      <Source>Data and photos from <A href={`https://world.openfoodfacts.org/product/${code}`}>Open Food Facts</A> (ODbL and CC BY-SA), entered by volunteers, so mistakes are possible. The barcode number is sent there. The camera picture is not sent anywhere.</Source>
    </div>
  );
}
