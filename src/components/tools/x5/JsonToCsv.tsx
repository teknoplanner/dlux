"use client";
import React, { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Segmented, Switch, Textarea } from "@/components/ui/form";
import { jsonToCsv } from "@/lib/tools/x5";
import { Err, FileDrop, download } from "../pdf/shared";
import { Note } from "./shared";

const SAMPLE = JSON.stringify([{ id: 1, name: "Ana", address: { city: "Lisbon", zip: "1100" }, tags: ["new", "vip"] }, { id: 2, name: "Bo", address: { city: "Oslo, Norway", zip: "0150" }, tags: [] }, { id: 3, name: "Chen", address: { city: "Taipei" }, active: true }], null, 2);
export default function JsonToCsv() {
  const [t, setT] = useState(SAMPLE), [d, setD] = useState<"," | ";" | "\t">(","), [nested, setNested] = useState(true), [bom, setBom] = useState(false), [name, setName] = useState(""), [big, setBig] = useState("");
  const src = useDeferredValue(t);
  const { r, err } = useMemo(() => { try { return { r: src.trim() ? jsonToCsv(src, d, nested) : null, err: "" }; } catch (e) { return { r: null, err: (e as Error).message }; } }, [src, d, nested]);
  const load = async (f?: File) => { if (!f) return; if (f.size > 20e6) return setBig("This file is larger than 20 MB, which is too much for a browser tab."); setBig(""); setName(f.name); setT(await f.text()); };
  return (
    <div className="space-y-5">
      <FileDrop accept=".json,application/json,text/plain" onFiles={(f) => load(f[0])} title={name || "Choose a JSON file"} hint="Drop it here, or paste JSON below. It stays on your device." />
      <Err msg={big} />
      <Textarea label="JSON" value={t} onChange={(e) => { setT(e.target.value); setName(""); }} rows={9} spellCheck={false} className="[&_textarea]:font-mono" />
      <Segmented label="Column separator" value={d} onChange={setD} options={[[",", "Comma"], [";", "Semicolon"], ["\t", "Tab"]]} />
      <div className="flex flex-wrap gap-x-8 gap-y-2"><Switch checked={nested} onChange={setNested}>Split nested objects into columns</Switch><Switch checked={bom} onChange={setBom}>Mark the file as UTF-8 for Excel</Switch></div>
      <Err msg={err} />
      {r && !r.cols.length && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">The JSON is valid but has no rows to convert.</p>}
      {r && r.cols.length > 0 && (
        <>
          <p className="font-display text-2xl font-bold text-slate-900" aria-live="polite">{r.rows.length.toLocaleString()} {r.rows.length === 1 ? "row" : "rows"}, {r.cols.length} {r.cols.length === 1 ? "column" : "columns"}</p>
          {r.from && <p className="text-sm text-slate-700">The rows come from the list named <strong>{r.from}</strong>.</p>}
          {r.bigNumber && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">This JSON has numbers of 17 digits or more. JavaScript rounds those, so put long IDs in quotes before converting.</p>}
          <div className="max-h-80 overflow-auto rounded-xl border border-slate-200" tabIndex={0} aria-label="Preview of the table">
            <table className="min-w-full text-left text-sm"><thead className="sticky top-0 bg-slate-100"><tr>{r.cols.map((c) => <th key={c} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold text-slate-900">{c}</th>)}</tr></thead>
              <tbody className="divide-y divide-slate-100">{r.rows.slice(0, 50).map((row, i) => <tr key={i}>{row.map((v, k) => <td key={k} className="max-w-[16rem] truncate px-3 py-2 text-slate-800">{v}</td>)}</tr>)}</tbody></table>
          </div>
          {r.rows.length > 50 && <p className="text-xs text-slate-600">The preview shows the first 50 rows. The file has all of them.</p>}
          <Textarea label="CSV" value={r.csv.length > 200000 ? `${r.csv.slice(0, 200000)}\n…` : r.csv} readOnly rows={7} className="[&_textarea]:font-mono" />
          <div className="flex flex-wrap gap-2"><Button onClick={() => download(new Blob([bom ? "\uFEFF" : "", r.csv], { type: "text/csv" }), `${name ? name.replace(/\.[^.]+$/, "") : "data"}.${d === "\t" ? "tsv" : "csv"}`)}><Download className="h-4 w-4" />Download {d === "\t" ? "TSV" : "CSV"}</Button><CopyButton text={r.csv} label="Copy CSV" /></div>
        </>
      )}
      <Note>Lists of plain values are joined with a semicolon. Lists of objects are kept as JSON in one cell. Turn on the Excel mark if accents look wrong in Excel.</Note>
    </div>
  );
}
