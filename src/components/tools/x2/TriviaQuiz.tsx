"use client";
import React, { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { Button, Select } from "@/components/ui/form";
import { shuffle } from "@/lib/tools/client";
import { friendly, getJSON } from "@/lib/tools/live";
import { LiveError, Skeleton, Source } from "../live/shared";
import { A } from "./shared";

const CATS: (readonly [number, string])[] = [[0, "Any category"], [9, "General knowledge"], [17, "Science and nature"], [18, "Computers"], [19, "Mathematics"], [22, "Geography"], [23, "History"], [21, "Sports"], [27, "Animals"], [10, "Books"], [11, "Film"], [12, "Music"], [14, "Television"], [15, "Video games"], [16, "Board games"], [20, "Mythology"], [24, "Politics"], [25, "Art"], [26, "Celebrities"], [28, "Vehicles"], [29, "Comics"], [31, "Anime and manga"], [32, "Cartoons"]];
type Raw = { question: string; correct_answer: string; incorrect_answers: string[]; category: string; difficulty: string };
type Q = { q: string; right: string; all: string[]; cat: string; level: string };
const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
const GAP = 5300; // Open Trivia DB allows one request every 5 seconds per address
let last = 0;

export default function TriviaQuiz() {
  const [cat, setCat] = useState(0), [level, setLevel] = useState("any"), [qs, setQs] = useState<Q[] | null>(null), [i, setI] = useState(0), [picks, setPicks] = useState<string[]>([]);
  const [busy, setBusy] = useState(false), [wait, setWait] = useState(0), [err, setErr] = useState(""), job = useRef<AbortController | null>(null), next = useRef<HTMLDivElement>(null);
  useEffect(() => () => job.current?.abort(), []);
  const start = async () => {
    job.current?.abort(); const c = (job.current = new AbortController());
    setBusy(true); setErr("");
    for (let left; (left = last + GAP - Date.now()) > 0 && !c.signal.aborted;) { setWait(Math.ceil(left / 1000)); await new Promise((r) => setTimeout(r, Math.min(left, 250))); }
    if (c.signal.aborted) return;
    setWait(0); last = Date.now();
    try {
      const d = await getJSON<{ response_code: number; results: Raw[] }>(`https://opentdb.com/api.php?amount=10&encode=url3986${cat ? `&category=${cat}` : ""}${level === "any" ? "" : `&difficulty=${level}`}`, c.signal);
      last = Date.now();
      if (d.response_code === 1) throw new Error("There are fewer than 10 questions for this mix. Choose another difficulty or category.");
      if (d.response_code || !Array.isArray(d.results) || !d.results.length) throw new Error("The quiz service is busy right now. Wait a few seconds and try again.");
      setQs(d.results.map((r) => {
        const right = dec(r.correct_answer), wrong = r.incorrect_answers.map(dec);
        return { q: dec(r.question), right, all: /^(True|False)$/.test(right) ? ["True", "False"] : shuffle([right, ...wrong]), cat: dec(r.category).replace(/^\w+: /, ""), level: r.difficulty };
      }));
      setI(0); setPicks([]);
    } catch (e) { if ((e as Error).name === "AbortError") return; setErr(friendly(e)); }
    setBusy(false);
  };
  const cur = qs?.[i], pick = picks[i], score = qs ? qs.filter((q, k) => picks[k] === q.right).length : 0;
  useEffect(() => { if (pick !== undefined) next.current?.querySelector("button")?.focus({ preventScroll: true }); }, [pick]);

  if (busy) return <div aria-live="polite" className="space-y-3"><p className="text-sm text-slate-700">{wait ? `The quiz service allows one quiz every 5 seconds. Starting in ${wait}…` : "Getting your questions…"}</p><Skeleton className="h-48" /></div>;
  if (qs && !cur) return (
    <div className="live-in space-y-5" aria-live="polite">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <p className="text-sm text-slate-700">Your score</p>
        <p className="font-display text-5xl font-bold text-emerald-950">{score} / {qs.length}</p>
        <p className="mt-2 text-slate-800">{score === qs.length ? "Every answer right." : score >= 7 ? "Strong round." : score >= 4 ? "Not bad. The ones you missed are below." : "Tough set. The answers are below."}</p>
      </div>
      {err && <LiveError msg={err} retry={start} />}
      <div className="flex flex-wrap gap-2"><Button onClick={start}>Play again</Button><Button variant="secondary" onClick={() => { setQs(null); setErr(""); }}>Change settings</Button></div>
      <ol className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
        {qs.map((q, k) => {
          const ok = picks[k] === q.right;
          return <li key={k} className="flex gap-3 p-4 text-sm">{ok ? <Check className="h-5 w-5 shrink-0 text-emerald-700" aria-label="Right" /> : <X className="h-5 w-5 shrink-0 text-rose-700" aria-label="Wrong" />}<span className="min-w-0 break-words text-slate-800">{q.q}<strong className="block text-slate-950">{q.right}</strong>{!ok && <span className="block text-slate-600">You chose: {picks[k]}</span>}</span></li>;
        })}
      </ol>
    </div>
  );
  if (qs && cur) return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex justify-between text-sm text-slate-600"><span>Question {i + 1} of {qs.length}</span><span>Score {score}</span></div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden><div className="live-bar h-full rounded-full bg-emerald-600" style={{ width: `${((i + (pick ? 1 : 0)) / qs.length) * 100}%` }} /></div>
      </div>
      <div key={i} className="live-in space-y-4">
        <p className="text-xs font-semibold text-slate-600">{cur.cat}, {cur.level}</p>
        <h3 className="break-words font-display text-xl font-bold leading-snug text-slate-900 sm:text-2xl">{cur.q}</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {cur.all.map((a) => {
            const st = !pick ? "border-slate-300 bg-white hover:border-emerald-600" : a === cur.right ? "border-emerald-700 bg-emerald-50 font-semibold" : a === pick ? "border-rose-600 bg-rose-50" : "border-slate-200 bg-white text-slate-600";
            return <button key={a} type="button" disabled={!!pick} onClick={() => setPicks([...picks, a])} className={`flex min-h-[52px] items-center justify-between gap-2 rounded-xl border px-4 py-2.5 text-left text-[15px] text-slate-900 transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/25 ${st}`}><span className="min-w-0 break-words">{a}</span>{pick && a === cur.right && <Check className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden />}{pick === a && a !== cur.right && <X className="h-5 w-5 shrink-0 text-rose-700" aria-hidden />}</button>;
          })}
        </div>
        <p aria-live="polite" className="min-h-[24px] text-slate-800">{pick && (pick === cur.right ? "Right." : `Wrong. The answer is ${cur.right}.`)}</p>
        <div ref={next}><Button disabled={!pick} onClick={() => setI(i + 1)} className={pick ? "" : "invisible"}>{i + 1 === qs.length ? "See your score" : "Next question"}</Button></div>
      </div>
    </div>
  );
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" value={cat} onChange={setCat} options={CATS} />
        <Select label="Difficulty" value={level} onChange={setLevel} options={[["any", "Any difficulty"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]]} />
      </div>
      {err && <LiveError msg={err} retry={start} />}
      <Button onClick={start} className="w-full sm:w-auto">Start 10 questions</Button>
      <Source>Questions come from the <A href="https://opentdb.com/">Open Trivia Database</A> (CC BY-SA 4.0), written and checked by its users. Only your category and difficulty are sent.</Source>
    </div>
  );
}
