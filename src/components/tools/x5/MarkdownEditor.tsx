"use client";
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Bold, Code, Download, Heading2, Italic, Link2, List, ListChecks, Quote } from "lucide-react";
import { Button, CopyButton, Segmented } from "@/components/ui/form";
import { textStats } from "@/lib/tools/calc";
import { mdToHtml, xml } from "@/lib/tools/x5";
import { download } from "../pdf/shared";
import { CodeBox, Note } from "./shared";

const KEY = "dlx-markdown";
const SAMPLE = `# Weekend trip

A short plan in **Markdown**. Edit the text and the preview follows.

## To do

- [x] Book the train
- [ ] Pack a *light* bag
- [ ] Check the [weather](https://dluckyx.cloud/en/tools/weather-forecast/)

| Day | Plan | Cost |
| --- | --- | ---: |
| Saturday | Museum and old town | 24 |
| Sunday | Walk by the river | 0 |

> Leave some time free.

\`\`\`js
const total = 24 + 0;
\`\`\`
`;
const BTN: [string, React.ComponentType<{ className?: string }>, string, string, string][] = [["Heading", Heading2, "## ", "", "Heading"], ["Bold", Bold, "**", "**", "bold text"], ["Italic", Italic, "*", "*", "italic text"], ["Link", Link2, "[", "](https://)", "link text"], ["List", List, "- ", "", "item"], ["Task list", ListChecks, "- [ ] ", "", "task"], ["Quote", Quote, "> ", "", "quote"], ["Code", Code, "`", "`", "code"]];
const CSS = "body{max-width:44rem;margin:2rem auto;padding:0 1rem;font:16px/1.65 system-ui,sans-serif;color:#0f172a}h1,h2,h3{line-height:1.25}a{color:#047857}code,pre{font-family:ui-monospace,monospace;background:#f1f5f9;border-radius:6px}code{padding:.1em .3em}pre{padding:1rem;overflow:auto}pre code{padding:0}blockquote{margin:1rem 0;padding-left:1rem;border-left:4px solid #cbd5e1;color:#475569}table{border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:.4rem .7rem;text-align:left}img{max-width:100%}";
const LOOK = "break-words leading-relaxed text-slate-800 [&>*+*]:mt-4 [&_h1]:font-display [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h3]:text-xl [&_h3]:font-bold [&_h4]:font-bold [&_a]:text-emerald-800 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_li:has(>input)]:-ml-6 [&_li:has(>input)]:list-none [&_input]:mr-1 [&_input]:accent-emerald-700 [&_blockquote]:border-l-4 [&_blockquote]:border-slate-300 [&_blockquote]:pl-4 [&_blockquote]:text-slate-600 [&_code]:rounded [&_code]:bg-slate-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-900 [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100 [&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-1.5 [&_th]:text-left [&_td]:border [&_td]:border-slate-300 [&_td]:px-3 [&_td]:py-1.5 [&_hr]:border-slate-200 [&_img]:max-w-full [&_img]:rounded-lg";
export default function MarkdownEditor() {
  const [t, setT] = useState(SAMPLE), [view, setView] = useState<"preview" | "html">("preview"), area = useRef<HTMLTextAreaElement>(null), sel = useRef<[number, number] | null>(null), ready = useRef(false);
  const html = useMemo(() => mdToHtml(t), [t]), shown = useDeferredValue(html), stats = textStats(t);
  useEffect(() => { try { const s = localStorage.getItem(KEY); if (s) setT(s); } catch { /* storage blocked: the draft is not kept */ } }, []);
  useEffect(() => { if (!ready.current) { ready.current = true; return; } const id = setTimeout(() => { try { t === SAMPLE ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, t); } catch { /* same */ } }, 400); return () => clearTimeout(id); }, [t]);
  useEffect(() => { if (sel.current) { area.current!.focus(); area.current!.setSelectionRange(...sel.current); sel.current = null; } }, [t]);
  const wrap = (a: string, b: string, ph: string) => {
    const el = area.current!, s = el.selectionStart, e = el.selectionEnd, line = !b, from = line ? t.lastIndexOf("\n", s - 1) + 1 : s, picked = t.slice(from, e) || ph;
    const body = line ? picked.split("\n").map((x) => a + x).join("\n") : a + picked + b;
    sel.current = line ? [from + a.length, from + body.length] : [s + a.length, s + a.length + picked.length]; setT(t.slice(0, from) + body + t.slice(e));
  };
  const title = t.match(/^#\s+(.+)/m)?.[1] ?? "Document", page = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${xml(title)}</title>\n<style>${CSS}</style>\n</head>\n<body>\n${html}\n</body>\n</html>\n`;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="toolbar" aria-label="Formatting">{BTN.map(([n, I, a, b, ph]) => <button key={n} type="button" title={n} aria-label={n} onClick={() => wrap(a, b, ph)} className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:border-emerald-600 hover:text-emerald-800 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40"><I className="h-4 w-4" /></button>)}</div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <label htmlFor="md-src" className="mb-1.5 flex min-h-[52px] items-end text-sm font-semibold text-slate-800">Markdown</label>
          <textarea id="md-src" ref={area} value={t} onChange={(e) => setT(e.target.value)} className="h-[26rem] w-full resize-y rounded-xl border border-slate-300 bg-white p-4 font-mono text-sm leading-relaxed text-slate-900 shadow-sm hover:border-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15 lg:h-[34rem]" />
        </div>
        <div>
          <div className="mb-1.5"><Segmented value={view} onChange={setView} options={[["preview", "Preview"], ["html", "HTML"]]} /></div>
          {view === "preview" ? <div tabIndex={0} role="region" aria-label="Preview" className={`h-[26rem] overflow-auto rounded-xl border border-slate-200 p-5 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 lg:h-[34rem] ${LOOK}`} dangerouslySetInnerHTML={{ __html: shown }} /> /* safe: mdToHtml escapes all input */
            : <CodeBox code={shown} label="HTML code" />}
        </div>
      </div>
      <p className="text-sm text-slate-600">{stats.words.toLocaleString()} words, {stats.chars.toLocaleString()} characters</p>
      <div className="flex flex-wrap gap-2"><Button onClick={() => download(new Blob([page], { type: "text/html" }), "document.html")}><Download className="h-4 w-4" />HTML page</Button><Button variant="secondary" onClick={() => download(new Blob([t], { type: "text/markdown" }), "document.md")}><Download className="h-4 w-4" />.md file</Button><CopyButton text={html} label="Copy HTML" /></div>
      <Note>Raw HTML in the text is shown as text, never run. Links work for http, https and mailto addresses only. A draft is kept in this browser so a refresh does not lose it. Pictures you link to are loaded from their own websites.</Note>
    </div>
  );
}
