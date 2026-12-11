"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button, Segmented, Stat } from "@/components/ui/form";
import { typingResult, randInt } from "@/lib/tools/calc";

const PASSAGES = [
  "The library opened at nine, but a small line had already formed by the door. Most people carried a book they wanted to return and a list of three more they hoped to borrow.",
  "Water boils at a lower temperature on a mountain because the air pressure is lower. That is why pasta takes longer to cook in a cabin high in the hills than in a kitchen by the sea.",
  "A good map leaves things out. If it showed every tree and every house, you could not find the road you need, so mapmakers choose what matters for the trip you are planning.",
  "Bees can recognise human faces in simple experiments. They learn to link a face with a sweet reward, and some can still pick the right face two days later.",
  "When you learn to touch type, accuracy comes first. Speed follows on its own once your fingers stop looking for keys and start finding them without help from your eyes.",
  "The first bicycles had no pedals. Riders pushed along the ground with their feet, which was tiring on hills but quicker than walking on a flat and dry road.",
];

export default function TypingTest() {
  const [dur, setDur] = useState("60");
  const [text, setText] = useState(PASSAGES[0]);
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState(0), [now, setNow] = useState(0), [over, setOver] = useState(false);
  const ref = useRef<HTMLTextAreaElement>(null);
  const limit = Number(dur) * 1000;
  useEffect(() => { if (!start || over) return; const id = setInterval(() => { const n = Date.now(); setNow(n); if (n - start >= limit) setOver(true); }, 100); return () => clearInterval(id); }, [start, over, limit]);
  useEffect(() => { if (typed.length >= text.length && start) setOver(true); }, [typed, text, start]);
  const elapsed = start ? Math.min(limit, (over ? now : Date.now()) - start) : 0;
  const r = typingResult(text, typed, elapsed);
  const reset = (next = true) => { setTyped(""); setStart(0); setNow(0); setOver(false); if (next) setText(PASSAGES[randInt(0, PASSAGES.length - 1)]); setTimeout(() => ref.current?.focus(), 0); };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Segmented label="Length" value={dur} onChange={(v) => { setDur(v); reset(false); }} options={[["30", "30 s"], ["60", "1 min"], ["120", "2 min"]]} />
        <p className="font-mono text-2xl font-bold tabular-nums text-slate-900">{Math.ceil((limit - elapsed) / 1000)}s</p>
      </div>
      <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[17px] leading-relaxed" aria-label="Passage to type">
        {[...text].map((c, i) => (
          <span key={i} className={i < typed.length ? (typed[i] === c ? "text-emerald-700" : "bg-rose-100 text-rose-700") : i === typed.length ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-500"}>{c}</span>
        ))}
      </p>
      <textarea ref={ref} value={typed} disabled={over} onChange={(e) => { if (!start) { setStart(Date.now()); setNow(Date.now()); } setTyped(e.target.value); }} rows={3} autoCapitalize="off" autoCorrect="off" spellCheck={false}
        placeholder="Start typing here. The timer starts with your first key."
        className="w-full rounded-xl border border-slate-300 bg-white p-4 font-mono text-[16px] shadow-sm focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-600/15 disabled:bg-slate-100" aria-label="Type the passage here" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Stat label="Speed" value={`${Math.round(r.wpm)} WPM`} strong />
        <Stat label="Accuracy" value={`${Math.round(r.accuracy)}%`} />
        <Button className="col-span-2 sm:col-span-1 h-full" onClick={() => reset()}>{over ? "Try another passage" : "New passage"}</Button>
      </div>
    </div>
  );
}
