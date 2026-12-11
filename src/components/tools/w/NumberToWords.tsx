"use client";
import React, { useState } from "react";
import { CopyButton, Input, Stat } from "@/components/ui/form";
import { checkWords, numberToWords } from "@/lib/tools/calc4";

export default function NumberToWords() {
  const [n, setN] = useState("1250.75");
  const [int] = n.replace(/[,\s]/g, "").split("."), w = numberToWords(int || ""), check = checkWords(n);
  return (
    <div className="space-y-5">
      <Input label="Number" inputMode="decimal" value={n} onChange={(e) => setN(e.target.value)} />
      {w ? (
        <>
          <Stat label="In words" value={<span className="text-lg">{w}</span>} strong />
          <Stat label="For a cheque" value={<span className="text-lg">{check}</span>} />
          <div className="flex flex-wrap gap-2"><CopyButton text={w} label="Copy words" />{check && <CopyButton text={check} label="Copy cheque text" />}</div>
        </>
      ) : <p role="alert" className="text-sm text-rose-700">Enter a whole number below one quintillion, with an optional decimal part.</p>}
    </div>
  );
}
