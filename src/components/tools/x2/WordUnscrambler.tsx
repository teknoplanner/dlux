"use client";
import React, { useMemo, useState } from "react";
import { Button, Input } from "@/components/ui/form";
import { unscramble, type Unscrambled } from "@/lib/tools/x2";
import { friendly } from "@/lib/tools/live";
import { LiveError, Skeleton } from "../live/shared";
import { Empty, loadText } from "./shared";

const Word = ({ w }: { w: Unscrambled }) => (
  <li className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900">
    {[...w.word].map((c, i) => (w.blanks.includes(i) ? <span key={i} className="font-bold text-emerald-700 underline underline-offset-2">{c}</span> : c))}
  </li>
);

export default function WordUnscrambler() {
  const [letters, setLetters] = useState("listen"), [starts, setStarts] = useState(""), [ends, setEnds] = useState(""), [has, setHas] = useState("");
  const [words, setWords] = useState<string[] | null>(null), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [open, setOpen] = useState<number[]>([]);
  const load = async () => {
    if (words || busy) return;
    setBusy(true); setErr("");
    try { setWords((await loadText("/tools/words.txt")).split("\n")); } catch (e) { setErr(friendly(e)); }
    setBusy(false);
  };
  const blanks = letters.split("?").length - 1, count = letters.replace(/[^a-z?]/gi, "").length;
  const bad = blanks > 3 ? "Use at most 3 blanks." : count > 20 ? "Use at most 20 letters." : count < 2 ? "Type at least 2 letters." : "";
  const groups = useMemo(() => {
    if (!words || bad) return null;
    const g = new Map<number, Unscrambled[]>();
    for (const r of unscramble(words, letters, { starts, ends, has })) { const n = r.word.length; if (g.has(n)) g.get(n)!.push(r); else g.set(n, [r]); }
    return [...g].sort((a, b) => b[0] - a[0]);
  }, [words, letters, starts, ends, has, bad]);
  const total = groups?.reduce((a, g) => a + g[1].length, 0) ?? 0;
  return (
    <div className="space-y-5">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); void load(); }}>
        <div className="flex items-end gap-2">
          <Input label="Your letters" hint="? is a blank" value={letters} maxLength={30} onChange={(e) => { setLetters(e.target.value); setOpen([]); }} autoCapitalize="none" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 [&_input]:font-mono [&_input]:text-lg [&_input]:tracking-widest" />
          <Button type="submit" disabled={busy || !!bad} className="min-h-[46px]">Unscramble</Button>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <Input label="Starts with" value={starts} maxLength={8} onChange={(e) => setStarts(e.target.value)} autoCapitalize="none" autoComplete="off" />
          <Input label="Contains" value={has} maxLength={8} onChange={(e) => setHas(e.target.value)} autoCapitalize="none" autoComplete="off" />
          <Input label="Ends with" value={ends} maxLength={8} onChange={(e) => setEnds(e.target.value)} autoCapitalize="none" autoComplete="off" />
        </div>
      </form>
      <div aria-live="polite">
        {bad && letters && <p className="text-sm text-rose-700">{bad}</p>}
        {err && <LiveError msg={err} retry={load} />}
        {busy && <Skeleton className="h-40" />}
        {!words && !busy && !err && !bad && <Empty>Press Unscramble to load the word list (about 0.5 MB) and see every word in your letters. After that, results change as you type.</Empty>}
        {groups && (total ? (
          <div className="live-in space-y-5">
            <p className="font-display text-2xl font-bold text-slate-900"><span className="text-emerald-800">{total.toLocaleString()}</span> word{total === 1 ? "" : "s"} from {count} letters</p>
            {groups.map(([n, list]) => {
              const cap = open.includes(n) ? 2000 : 60;
              return (
                <section key={n}>
                  <h3 className="mb-2 flex items-center gap-3 text-sm font-semibold text-slate-700">{n} letters ({list.length}){n === count && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs text-emerald-900">uses every letter</span>}<span className="h-px flex-1 bg-slate-200" aria-hidden /></h3>
                  <ul className="flex flex-wrap gap-1.5">{list.slice(0, cap).map((w) => <Word key={w.word} w={w} />)}</ul>
                  {list.length > cap && <button type="button" onClick={() => setOpen([...open, n])} className="mt-1 min-h-[44px] text-sm font-semibold text-emerald-800 underline underline-offset-4">Show {Math.min(list.length, 2000) - cap} more</button>}
                </section>
              );
            })}
          </div>
        ) : <Empty>No word fits. Remove a filter, or add ? as a blank letter.</Empty>)}
      </div>
    </div>
  );
}
