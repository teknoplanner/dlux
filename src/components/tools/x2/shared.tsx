"use client";
import React, { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { cleanWord } from "@/lib/tools/x2";

export type DmWord = { word: string; numSyllables?: number; tags?: string[]; defs?: string[] };
const seen = new Map<string, DmWord[]>();
/** Datamuse query. Answers are kept for the visit; slurs are dropped. */
export async function datamuse(params: Record<string, string>, signal: AbortSignal): Promise<DmWord[]> {
  const url = `https://api.datamuse.com/words?${new URLSearchParams(params)}`, hit = seen.get(url);
  if (hit) return hit;
  const d = await getJSON<DmWord[]>(url, signal);
  if (!Array.isArray(d)) throw new Error("The word service sent an answer this page cannot read. Try again shortly.");
  const list = d.filter((x) => typeof x?.word === "string" && cleanWord(x.word));
  seen.set(url, list);
  return list;
}

const files = new Map<string, Promise<string>>();
/** One of our own text files, fetched once. A failed load can be tried again. */
export function loadText(url: string) {
  let p = files.get(url);
  if (!p) {
    p = fetch(url).then((r) => { if (!r.ok) throw new Error(`The word list did not load (${r.status}). Try again.`); return r.text(); });
    p.catch(() => files.delete(url));
    files.set(url, p);
  }
  return p;
}

export function WordForm({ label, value, onChange, onGo, button, placeholder }: { label: string; value: string; onChange: (v: string) => void; onGo: (v: string) => void; button: string; placeholder?: string }) {
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (value.trim()) onGo(value.trim()); }}>
      <label className="relative min-w-0 flex-1">
        <span className="sr-only">{label}</span>
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder ?? label} maxLength={60} autoCapitalize="none" autoComplete="off" spellCheck={false} className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-[15px] text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15" />
      </label>
      <Button type="submit" disabled={!value.trim()}>{button}</Button>
    </form>
  );
}

export const Chips: React.FC<{ words: string[]; onPick: (w: string) => void; label?: string }> = ({ words, onPick, label }) => {
  const [all, setAll] = useState(false), shown = all ? words : words.slice(0, 24);
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {shown.map((w) => <li key={w}><button type="button" onClick={() => onPick(w)} className="min-h-[44px] rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 transition-colors hover:border-emerald-600 hover:text-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/15">{w}</button></li>)}
      {words.length > shown.length && <li><button type="button" onClick={() => setAll(true)} className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-emerald-800 underline underline-offset-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/15">Show {words.length - shown.length} more</button></li>}
    </ul>
  );
};

export const Empty: React.FC<{ children: React.ReactNode }> = ({ children }) => <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">{children}</p>;
export const A: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => <a className="underline underline-offset-2 hover:text-emerald-800" href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
export const osm = (lat: number, lon: number, zoom = 12) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${zoom}/${lat}/${lon}`;
export const linkButton = "btn-press inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";
