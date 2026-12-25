"use client";
import React, { useDeferredValue, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Segmented, Switch, Textarea } from "@/components/ui/form";
import { formatSql, sqlTokens } from "@/lib/tools/x5";
import { download } from "../pdf/shared";
import { Note } from "./shared";

const SAMPLE = "select c.name, count(*) as orders, sum(o.total) as spent, case when sum(o.total) > 1000 then 'gold' else 'standard' end as tier from customers c left join orders o on o.customer_id = c.id and o.status <> 'cancelled' -- paid only\nwhere c.country in ('ID', 'US') and c.created_at >= '2026-01-01' and exists (select 1 from logins l where l.customer_id = c.id) group by c.name having count(*) > 2 order by spent desc limit 20;";
export default function SqlFormatter() {
  const [t, setT] = useState(SAMPLE), [kw, setKw] = useState<"upper" | "lower" | "keep">("upper"), [ind, setInd] = useState<"  " | "    " | "\t">("  "), [bs, setBs] = useState(false), src = useDeferredValue(t);
  const out = useMemo(() => formatSql(src, { indent: ind, kw, backslash: bs }), [src, ind, kw, bs]);
  const toks = useMemo(() => (out.length < 60000 ? sqlTokens(out, bs) : null), [out, bs]); // colors only for normal sizes
  const open = toks?.some((k) => (k.t === "str" && /^['"`]/.test(k.v) && (k.v.length < 2 || !k.v.endsWith(k.v[0]))) || (k.v.startsWith("/*") && !k.v.endsWith("*/")));
  const tone = (k: { t: string; v: string }) => (k.t === "kw" ? "font-semibold text-emerald-300" : k.t === "str" ? "text-amber-200" : k.t === "com" ? "text-slate-400" : k.t === "num" ? "text-sky-200" : undefined);
  return (
    <div className="space-y-5">
      <Textarea label="SQL" value={t} onChange={(e) => setT(e.target.value)} rows={7} spellCheck={false} className="[&_textarea]:font-mono" />
      <div className="grid gap-4 sm:grid-cols-2">
        <Segmented label="Keywords" value={kw} onChange={setKw} options={[["upper", "UPPER"], ["lower", "lower"], ["keep", "As typed"]]} />
        <Segmented label="Indent" value={ind} onChange={setInd} options={[["  ", "2 spaces"], ["    ", "4 spaces"], ["\t", "Tab"]]} />
      </div>
      <Switch checked={bs} onChange={setBs}>Backslash escapes in strings, as in MySQL (&#39;it\&#39;s&#39;)</Switch>
      {open && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">A quote or comment is never closed, so the rest of the text was left as it is.</p>}
      {out ? <pre tabIndex={0} aria-label="Formatted SQL" className="max-h-[36rem] overflow-auto rounded-xl bg-slate-900 p-4 font-mono text-[13px] leading-relaxed text-slate-100 [tab-size:4] focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40"><code>{toks ? toks.map((k, i) => { const c = tone(k); return c ? <span key={i} className={c}>{k.v}</span> : k.v; }) : out}</code></pre> : <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">Paste a query to format it.</p>}
      <div className="flex flex-wrap gap-2"><CopyButton text={out} label="Copy SQL" /><Button variant="secondary" disabled={!out} onClick={() => download(new Blob([out], { type: "text/plain" }), "query.sql")}><Download className="h-4 w-4" />Download .sql</Button></div>
      <Note>Only spaces, line breaks and keyword case change. Strings, names and comments stay exactly as typed. The query is never run and never leaves this page.</Note>
    </div>
  );
}
