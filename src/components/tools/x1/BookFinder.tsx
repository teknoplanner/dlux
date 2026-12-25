"use client";
import React, { useState } from "react";
import { BookOpen } from "lucide-react";
import { Button, Segmented } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { asIsbn } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Chips, H, Note, SearchForm, State, useKeyed } from "./shared";

type B = { key: string; title: string; subtitle?: string; author_name?: string[]; first_publish_year?: number; cover_i?: number; edition_count?: number; number_of_pages_median?: number; ratings_average?: number; ratings_count?: number; ebook_access?: string };
type By = "q" | "title" | "author";

export default function BookFinder() {
  const [by, setBy] = useState<By>("q"), [input, setInput] = useState("The Great Gatsby"), [q, setQ] = useState<[By, string]>(["q", "The Great Gatsby"]), [page, setPage] = useState(1);
  const go = (b: By, t: string) => { setInput(t); setBy(b); setPage(1); setQ([b, t.trim()]); };
  const isbn = asIsbn(q[1]), param = isbn ? `isbn=${isbn}` : `${q[0]}=${encodeURIComponent(q[1])}`;
  const r = useKeyed(async (s) => { const d = await getJSON<{ numFound: number; docs: B[] }>(`https://openlibrary.org/search.json?${param}&limit=12&page=${page}&fields=key,title,subtitle,author_name,first_publish_year,cover_i,edition_count,number_of_pages_median,ratings_average,ratings_count,ebook_access`, s); if (!Array.isArray(d.docs)) throw new Error("The library sent no list. Try again shortly."); return d; }, `${param}|${page}`);
  const isbnBad = !asIsbn(input) && /^[\d\s-]{9,}[\dxX]?$/.test(input.trim()) && input.replace(/\D/g, "").length > 8;
  return (
    <div className="space-y-5">
      <Segmented label="Search in" value={by} onChange={setBy} options={[["q", "Everything"], ["title", "Title"], ["author", "Author"]]} />
      <SearchForm label="Title, author or ISBN" value={input} onChange={setInput} onSubmit={() => go(by, input)} placeholder="Title, author or ISBN" />
      {isbnBad && <p className="text-sm text-amber-800">An ISBN has 10 or 13 digits. This looks like one with a digit missing or too many.</p>}
      <Chips items={["Dune", "Agatha Christie", "9780141439518", "Atomic Habits"]} onPick={(t) => go(t === "Agatha Christie" ? "author" : "q", t)} />
      <State r={r} sk="h-[560px]">{(d) => d.docs.length === 0 ? <Note>No book matches “{q[1]}”. Check the spelling, use fewer words, or search by author.</Note> : (
        <div className="live-in space-y-4">
          <H>{d.numFound.toLocaleString("en")} {d.numFound === 1 ? "result" : "results"} for {isbn ? `ISBN ${isbn}` : `“${q[1]}”`}</H>
          <ul className="grid gap-3 sm:grid-cols-2">
            {d.docs.map((b) => (
              <li key={b.key} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {b.cover_i && b.cover_i > 0 ? <img src={`https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`} alt={`Cover of ${b.title}`} loading="lazy" className="h-32 w-[5.4rem] shrink-0 rounded-lg bg-slate-100 object-cover" /> : <span className="flex h-32 w-[5.4rem] shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><BookOpen className="h-7 w-7" aria-hidden /></span>}
                <div className="min-w-0 text-sm text-slate-600">
                  <h4 className="line-clamp-2 break-words text-base font-semibold leading-snug text-slate-900">{b.title}</h4>
                  {b.author_name?.[0] && <button type="button" onClick={() => go("author", b.author_name![0])} className="block min-h-[32px] text-left font-semibold text-emerald-800 underline">{b.author_name[0]}{b.author_name.length > 1 ? ` and ${b.author_name.length - 1} more` : ""}</button>}
                  <p>{[b.first_publish_year && `First published ${b.first_publish_year}`, b.number_of_pages_median && `${b.number_of_pages_median} pages`].filter(Boolean).join(", ")}</p>
                  <p>{[b.edition_count && `${b.edition_count} edition${b.edition_count > 1 ? "s" : ""}`, b.ratings_average && b.ratings_count && b.ratings_count > 4 && `rated ${b.ratings_average.toFixed(1)} of 5`].filter(Boolean).join(", ")}</p>
                  <a href={`https://openlibrary.org${b.key}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[32px] items-center font-semibold text-slate-900 underline">{b.ebook_access === "public" ? "Read free online" : b.ebook_access === "borrowable" ? "Borrow online" : "Details"}<span className="sr-only">: {b.title}</span></a>
                </div>
              </li>
            ))}
          </ul>
          {d.numFound > 12 && <div className="flex items-center justify-between gap-3"><Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><span className="text-sm text-slate-600">Page {page}</span><Button variant="secondary" disabled={page * 12 >= d.numFound} onClick={() => setPage(page + 1)}>Next</Button></div>}
        </div>
      )}</State>
      <Source>Books and covers from <A href="https://openlibrary.org/">Open Library</A>, a project of the Internet Archive. Your search words are sent there.</Source>
    </div>
  );
}
