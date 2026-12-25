"use client";
import React, { useState } from "react";
import { getJSON } from "@/lib/tools/live";
import { cleanVin, vinCheck } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, H, Hero, Note, Rows, SearchForm, State, useKeyed } from "./shared";

type V = Record<string, string>;
const GROUPS: [string, [string, string][]][] = [
  ["Vehicle", [["Type", "VehicleType"], ["Body", "BodyClass"], ["Series", "Series"], ["Trim", "Trim"], ["Doors", "Doors"], ["Seats", "Seats"], ["Drive", "DriveType"], ["Weight class", "GVWR"], ["Base price (USD)", "BasePrice"]]],
  ["Engine and gearbox", [["Engine model", "EngineModel"], ["Cylinders", "EngineCylinders"], ["Displacement (L)", "DisplacementL"], ["Horsepower", "EngineHP"], ["Fuel", "FuelTypePrimary"], ["Second fuel", "FuelTypeSecondary"], ["Electrification", "ElectrificationLevel"], ["Battery (kWh)", "BatteryKWh"], ["Turbo", "Turbo"], ["Transmission", "TransmissionStyle"], ["Speeds", "TransmissionSpeeds"]]],
  ["Safety", [["Front airbags", "AirBagLocFront"], ["Side airbags", "AirBagLocSide"], ["Curtain airbags", "AirBagLocCurtain"], ["Anti-lock brakes", "ABS"], ["Stability control", "ESC"], ["Tire pressure monitor", "TPMS"], ["Emergency braking", "CIB"], ["Blind spot monitor", "BlindSpotMon"], ["Backup camera", "RearVisibilitySystem"]]],
  ["Made by", [["Manufacturer", "Manufacturer"], ["Plant city", "PlantCity"], ["Plant state", "PlantState"], ["Plant country", "PlantCountry"]]],
];
const PARTS: [number, number, string, string][] = [[0, 3, "Manufacturer", "bg-emerald-100 text-emerald-900"], [3, 8, "Model details", "bg-sky-100 text-sky-900"], [8, 9, "Check digit", "bg-amber-200 text-amber-950"], [9, 10, "Year", "bg-orange-100 text-orange-900"], [10, 11, "Plant", "bg-slate-200 text-slate-900"], [11, 17, "Serial number", "bg-slate-100 text-slate-900"]];
const val = (v: V, k: string) => { const x = (v[k] ?? "").trim(); return /^(not applicable|0)?$/i.test(x) ? "" : k === "DisplacementL" ? String(+(+x).toFixed(2)) : x; };

export default function VinDecoder() {
  const [input, setInput] = useState("1HGCM82633A004352"), [vin, setVin] = useState("1HGCM82633A004352");
  const v = cleanVin(input), c = vinCheck(v);
  const r = useKeyed(async (s) => { const d = (await getJSON<{ Results: V[] }>(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${encodeURIComponent(vin)}?format=json`, s)).Results?.[0]; if (!d) throw new Error("The decoder sent no answer. Try again shortly."); return d; }, vin);
  return (
    <div className="space-y-5">
      <SearchForm label="Vehicle identification number" value={input} onChange={setInput} onSubmit={() => !c.error && setVin(v)} button="Decode VIN" maxLength={40} className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 font-mono text-[15px] uppercase text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
      <div aria-live="polite" className="space-y-3">
        {!v ? <Note>Type a 17-character VIN. You find it on the lower left of the windshield or on the driver door frame.</Note> : c.error ? <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">{c.error}</p> : (<>
          <ul className="flex flex-wrap gap-2">{PARTS.map(([a, b, l, cl]) => <li key={l} className="text-xs text-slate-600"><span className={`mb-1 block rounded-lg px-2.5 py-1.5 text-center font-mono text-lg font-bold ${cl}`}>{v.slice(a, b)}</span>{l}</li>)}</ul>
          {"ok" in c && <p className="text-sm text-slate-700">{c.ok ? `Check digit ${c.actual} is correct.` : `The check digit should be ${c.expected}, but this VIN has ${c.actual}. Look for a mistyped character. Cars built outside North America do not always use a check digit.`}</p>}
        </>)}
      </div>
      {vin === v && <State r={r} sk="h-96">{(d) => !val(d, "Make") ? <Note>The US database does not know this VIN. {val(d, "ErrorText")}</Note> : (
        <div className="live-in space-y-5">
          <Hero label="This VIN belongs to a" value={[val(d, "ModelYear"), val(d, "Make"), val(d, "Model")].filter(Boolean).join(" ")}>{[val(d, "Trim"), val(d, "BodyClass"), val(d, "PlantCountry") && `built in ${val(d, "PlantCountry")}`].filter(Boolean).join(", ")}</Hero>
          {GROUPS.map(([t, rows]) => { const f = rows.map(([l, k]) => [l, val(d, k)] as [string, string]).filter((x) => x[1]); return f.length > 0 && <section key={t}><H>{t}</H><Rows rows={f} /></section>; })}
          <p className="text-sm text-slate-600">Missing details mean the maker did not report them, not that the car lacks them. To check safety recalls, use the <a className="underline" href="/en/tools/car-recall-checker/">car recall checker</a>.</p>
        </div>
      )}</State>}
      <Source>Decoded by the <A href="https://vpic.nhtsa.dot.gov/api/">NHTSA vPIC database</A> of the US Department of Transportation. The VIN is sent there when you press Decode VIN. It holds no owner, accident or mileage history.</Source>
    </div>
  );
}
