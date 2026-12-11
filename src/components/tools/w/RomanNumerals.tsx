"use client";
import React, { useState } from "react";
import { Input, Stat, CopyButton } from "@/components/ui/form";
import { toRoman, fromRoman } from "@/lib/tools/calc";

const PARTS: [number, string][] = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const breakdown = (n: number) => { const out: string[] = []; for (const [v, r] of PARTS) while (n >= v) { out.push(`${r} (${v})`); n -= v; } return out.join(" + "); };

export default function RomanNumerals() {
  const [v, setV] = useState("2026");
  const isNum = /^\s*\d+\s*$/.test(v);
  const n = isNum ? Number(v) : fromRoman(v);
  const roman = isNum ? toRoman(n) : v.trim().toUpperCase();
  const ok = Number.isFinite(n) && roman !== "" && n >= 1 && n <= 3999;
  return (
    <div className="space-y-5">
      <Input label="Number (1 to 3999) or Roman numeral" value={v} onChange={(e) => setV(e.target.value)} spellCheck={false} autoCapitalize="characters" />
      {v.trim() === "" ? null : ok ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label={isNum ? "Roman numeral" : "Number"} value={isNum ? roman : n.toLocaleString()} strong />
            <div className="flex items-end"><CopyButton text={isNum ? roman : String(n)} className="w-full sm:w-auto" /></div>
          </div>
          <p className="text-sm text-slate-700">{breakdown(n)} = {n}</p>
        </>
      ) : (
        <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{isNum ? "Standard Roman numerals go from 1 to 3999." : "That is not a standard Roman numeral. Check the order of the letters (for example 4 is IV, not IIII)."}</p>
      )}
    </div>
  );
}
