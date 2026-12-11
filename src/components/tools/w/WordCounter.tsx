"use client";
import React, { useState } from "react";
import { Textarea, Stat, CopyButton, Button } from "@/components/ui/form";
import { textStats } from "@/lib/tools/calc";

const mins = (m: number) => (m < 1 ? `${Math.max(0, Math.round(m * 60))} sec` : `${Math.floor(m)} min ${Math.round((m % 1) * 60)} sec`);

export default function WordCounter() {
  const [t, setT] = useState("");
  const s = textStats(t);
  return (
    <div>
      <Textarea label="Your text" value={t} onChange={(e) => setT(e.target.value)} placeholder="Start typing or paste your text here" rows={10} />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Words" value={s.words.toLocaleString()} strong />
        <Stat label="Characters" value={s.chars.toLocaleString()} />
        <Stat label="Without spaces" value={s.charsNoSpaces.toLocaleString()} />
        <Stat label="Sentences" value={s.sentences.toLocaleString()} />
        <Stat label="Paragraphs" value={s.paragraphs.toLocaleString()} />
        <Stat label="Reading time" value={mins(s.readingMin)} />
        <Stat label="Speaking time" value={mins(s.speakingMin)} />
        <div className="col-span-2 flex items-stretch gap-2 sm:col-span-1">
          <CopyButton text={t} className="flex-1" />
          <Button variant="secondary" className="flex-1" onClick={() => setT("")} disabled={!t}>Clear</Button>
        </div>
      </div>
    </div>
  );
}
