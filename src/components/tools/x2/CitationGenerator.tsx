"use client";
import React, { useRef, useState } from "react";
import { Check, Copy, Plus, Trash2 } from "lucide-react";
import { Button, Input, Segmented, Select } from "@/components/ui/form";
import { cite, cleanDoi, segHtml, segText, splitName, styledTitle, validIsbn, type Author, type Cite, type Seg, type Style } from "@/lib/tools/x2";
import { friendly, getJSON } from "@/lib/tools/live";
import { Source } from "../live/shared";
import { A } from "./shared";

const NAMES: Record<Style, string> = { apa: "APA 7", mla: "MLA 9", chicago: "Chicago 18" };
const MONTHS = [[0, "No month"], ..."January February March April May June July August September October November December".split(" ").map((m, i) => [i + 1, m] as const)] as (readonly [number, string])[];
const START: Cite = { kind: "book", authors: [{ first: "Stephen", last: "Hawking" }], title: "A Brief History of Time", site: "", url: "", y: "1998", m: 0, d: "", accessed: "", publisher: "Bantam Books", edition: "", journal: "", volume: "", issue: "", pages: "", doi: "" };
const EMPTY: Cite = { ...START, authors: [{ first: "", last: "" }], title: "", y: "", publisher: "" };

type Work = { title?: string[]; subtitle?: string[]; type?: string; author?: { given?: string; family?: string; name?: string }[]; "container-title"?: string[]; volume?: string; issue?: string; page?: string; "article-number"?: string; publisher?: string; issued?: { "date-parts"?: (number | null)[][] }; "published-print"?: { "date-parts"?: number[][] } };
type Book = { title?: string; subtitle?: string; authors?: { name: string }[]; publishers?: { name: string }[]; publish_date?: string };
const plain = (s?: string) => new DOMParser().parseFromString(s ?? "", "text/html").body.textContent?.replace(/\s+/g, " ").trim() ?? ""; // Crossref titles can hold markup such as <i>
const joined = (t?: string, sub?: string) => [plain(t), plain(sub)].filter(Boolean).join(": ");

async function lookup(q: string, signal: AbortSignal): Promise<Partial<Cite>> {
  const doi = cleanDoi(q);
  if (doi) {
    const { message: w } = await getJSON<{ message: Work }>(`https://api.crossref.org/works/${encodeURIComponent(doi)}`, signal).catch((e: Error) => { throw /\(404\)/.test(e.message) ? new Error("Crossref has no record for this DOI. Check it, or fill in the fields by hand.") : e; });
    const book = /book|monograph/.test(w.type ?? "") && w.type !== "book-chapter";
    return {
      kind: book ? "book" : "journal", doi, title: joined(w.title?.[0], w.subtitle?.[0]), authors: (w.author ?? []).map((a) => (a.family ? { first: a.given ?? "", last: a.family } : { first: "", last: a.name ?? "" })).filter((a) => a.last),
      y: String((w["published-print"] ?? w.issued)?.["date-parts"]?.[0]?.[0] ?? ""), journal: plain(w["container-title"]?.[0]), volume: w.volume ?? "", issue: w.issue ?? "", pages: w.page ?? w["article-number"] ?? "", publisher: book ? w.publisher ?? "" : "",
    };
  }
  const isbn = q.replace(/[\s-]/g, "").toUpperCase();
  if (!validIsbn(isbn)) throw new Error("That is not a valid DOI or ISBN. A DOI starts with 10. and an ISBN has 10 or 13 digits.");
  const b = (await getJSON<Record<string, Book>>(`https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`, signal))[`ISBN:${isbn}`];
  if (!b) throw new Error("Open Library has no record for this ISBN. Fill in the fields by hand.");
  return { kind: "book", title: joined(b.title, b.subtitle), authors: (b.authors ?? []).map((a) => splitName(a.name)), publisher: b.publishers?.[0]?.name ?? "", y: b.publish_date?.match(/\b(1[4-9]|20)\d\d\b/)?.[0] ?? "" };
}

const Segs = ({ s }: { s: Seg[] }) => <>{s.map((x, i) => (x.i ? <i key={i}>{x.t}</i> : <span key={i}>{x.t}</span>))}</>;

function RichCopy({ s, label }: { s: Seg[]; label: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    const text = segText(s), html = segHtml(s);
    try { await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]); }
    catch { await navigator.clipboard?.writeText(text); }
    setDone(true); setTimeout(() => setDone(false), 1500);
  };
  return <Button variant="secondary" onClick={copy}>{done ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}{done ? "Copied" : label}</Button>;
}

export default function CitationGenerator() {
  const [c, setC] = useState<Cite>(START), [style, setStyle] = useState<Style>("apa"), [own, setOwn] = useState<string | null>(null);
  const [q, setQ] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState(""), [bad, setBad] = useState(false), job = useRef<AbortController | null>(null);
  React.useEffect(() => () => job.current?.abort(), []);
  const set = (p: Partial<Cite>) => { if ("title" in p) setOwn(null); setC((x) => ({ ...x, ...p })); };
  const setA = (i: number, p: Partial<Author>) => set({ authors: c.authors.map((a, k) => (k === i ? { ...a, ...p } : a)) });
  const fill = async () => {
    job.current?.abort(); const ctl = (job.current = new AbortController());
    setBusy(true); setMsg(""); setBad(false);
    try {
      const f = await lookup(q, ctl.signal);
      if (ctl.signal.aborted) return;
      set({ ...EMPTY, ...f, authors: f.authors?.length ? f.authors : EMPTY.authors });
      setMsg("Filled in. Check every field against the source: these records are not always complete.");
    } catch (e) { if ((e as Error).name === "AbortError") return; setBad(true); setMsg(friendly(e)); }
    setBusy(false);
  };
  const title = own ?? styledTitle(c.title, style), ref = cite(c, style, title);
  const F = (k: keyof Cite, label: string, hint?: string, p?: React.InputHTMLAttributes<HTMLInputElement>) => <Input key={k} label={label} hint={hint} value={c[k] as string} onChange={(e) => set({ [k]: e.target.value })} {...p} />;
  const year = F("y", "Year", undefined, { inputMode: "numeric", maxLength: 4, placeholder: "2024" });
  return (
    <div className="space-y-6">
      <form className="rounded-xl border border-slate-200 bg-slate-50 p-4" onSubmit={(e) => { e.preventDefault(); void fill(); }}>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
          <Input label="Fill in from a DOI or ISBN" value={q} onChange={(e) => setQ(e.target.value)} placeholder="10.1038/nature12373 or 9780140328721" className="min-w-0 flex-1" autoComplete="off" />
          <Button type="submit" disabled={!q.trim() || busy} className="min-h-[46px]">{busy ? "Looking up…" : "Look up"}</Button>
        </div>
        <p role="status" className={`text-sm ${msg ? "mt-2" : ""} ${bad ? "text-rose-700" : "text-slate-700"}`}>{msg}</p>
      </form>

      <Segmented label="Style" value={style} onChange={(s) => { setStyle(s); setOwn(null); }} options={[["apa", NAMES.apa], ["mla", NAMES.mla], ["chicago", NAMES.chicago]]} />

      <div aria-live="polite" className="space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
        <div>
          <p className="text-xs font-semibold text-slate-600">{style === "mla" ? "Works Cited entry" : style === "apa" ? "Reference list entry" : "Bibliography entry"}</p>
          <p className="mt-1.5 break-words pl-8 -indent-8 font-serif text-lg leading-relaxed text-slate-950"><Segs s={ref.full} /></p>
        </div>
        <div>
          <p className="text-xs font-semibold text-slate-600">{ref.shortLabel}</p>
          <p className="mt-1 break-words font-serif text-slate-950"><Segs s={ref.short} /></p>
        </div>
        <div className="flex flex-wrap gap-2"><RichCopy s={ref.full} label="Copy entry" /><RichCopy s={ref.short} label={`Copy ${ref.shortLabel.toLowerCase()}`} /></div>
      </div>

      <div className="space-y-4">
        <Segmented label="Source type" value={c.kind} onChange={(kind) => set({ kind })} options={[["website", "Website"], ["book", "Book"], ["journal", "Journal article"]]} />
        <fieldset className="space-y-2">
          <legend className="mb-1.5 text-sm font-semibold text-slate-800">Authors <span className="font-normal text-slate-500">(for an organization, fill in the last name only)</span></legend>
          {c.authors.map((a, i) => (
            <div key={i} className="flex gap-2">
              <Input aria-label={`Author ${i + 1} first name`} placeholder="First name" value={a.first} onChange={(e) => setA(i, { first: e.target.value })} className="min-w-0 flex-1" />
              <Input aria-label={`Author ${i + 1} last name or organization`} placeholder="Last name" value={a.last} onChange={(e) => setA(i, { last: e.target.value })} className="min-w-0 flex-1" />
              <Button variant="secondary" className="!px-3" aria-label={`Remove author ${i + 1}`} onClick={() => set({ authors: c.authors.filter((_, k) => k !== i) })}><Trash2 className="h-4 w-4" /></Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => set({ authors: [...c.authors, { first: "", last: "" }] })}><Plus className="h-4 w-4" />Add author</Button>
        </fieldset>
        {F("title", c.kind === "website" ? "Page title" : c.kind === "book" ? "Book title" : "Article title")}
        {c.title && <Input label={`Title in ${NAMES[style]}`} hint={style === "apa" ? "fix capitals of names" : "adjust if needed"} value={title} onChange={(e) => setOwn(e.target.value)} />}
        {c.kind === "website" && <>
          <div className="grid gap-4 sm:grid-cols-2">{F("site", "Website name")}{F("url", "URL", undefined, { type: "url", placeholder: "https://" })}</div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{year}<Select label="Month" value={c.m} onChange={(m) => set({ m })} options={MONTHS} />{F("d", "Day", undefined, { inputMode: "numeric", maxLength: 2 })}{F("accessed", "Accessed", undefined, { type: "date" })}</div>
        </>}
        {c.kind === "book" && <div className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr]">{F("publisher", "Publisher")}{year}{F("edition", "Edition", "if not the 1st", { placeholder: "2" })}</div>}
        {c.kind === "journal" && <>
          {F("journal", "Journal name")}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">{year}{F("volume", "Volume")}{F("issue", "Issue")}{F("pages", "Pages", undefined, { placeholder: "54-58" })}</div>
        </>}
        {c.kind !== "website" && F("doi", "DOI", "optional", { placeholder: "10.1038/nature12373" })}
        <Button variant="secondary" onClick={() => { set({ ...EMPTY, kind: c.kind }); setMsg(""); }}>Clear all fields</Button>
      </div>
      <Source>Citations are built in your browser. Only a DOI or ISBN you look up is sent out: DOIs to <A href="https://www.crossref.org/">Crossref</A>, ISBNs to <A href="https://openlibrary.org/">Open Library</A>. Always check the result against your style guide or your teacher’s rules.</Source>
    </div>
  );
}
