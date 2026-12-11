"use client";
import React, { useCallback, useEffect, useState } from "react";
import { Slider, Checkbox, Button, CopyButton } from "@/components/ui/form";
import { password, entropyBits } from "@/lib/tools/calc";

export default function PasswordGenerator() {
  const [len, setLen] = useState(16);
  const [sets, setSets] = useState({ lower: true, upper: true, digits: true, symbols: true });
  const [plain, setPlain] = useState(false);
  const [pw, setPw] = useState("");
  const make = useCallback(() => setPw(password(len, sets, plain)), [len, sets, plain]);
  useEffect(make, [make]);
  const pool = (sets.lower ? 25 + (plain ? 0 : 1) : 0) + (sets.upper ? 24 + (plain ? 0 : 2) : 0) + (sets.digits ? 8 + (plain ? 0 : 2) : 0) + (sets.symbols ? 23 : 0);
  const bits = entropyBits(len, pool);
  const [word, color, w] = bits >= 100 ? ["Very strong", "bg-emerald-600", 100] : bits >= 80 ? ["Strong", "bg-emerald-500", 80] : bits >= 60 ? ["Fair", "bg-amber-400", 55] : ["Weak", "bg-rose-500", 30];
  const toggle = (k: keyof typeof sets) => (v: boolean) => setSets((s) => (!v && Object.values(s).filter(Boolean).length === 1 ? s : { ...s, [k]: v }));
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <output className="block break-all font-mono text-xl font-semibold text-slate-900 sm:text-2xl" aria-live="polite">{pw}</output>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"><div className={`h-full ${color}`} style={{ width: `${w}%` }} /></div>
        <p className="mt-1.5 text-sm text-slate-700">{word}, about {Math.round(bits)} bits of entropy</p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:flex">
        <Button onClick={make}>New password</Button>
        <CopyButton text={pw} />
      </div>
      <Slider label="Length" value={len} onChange={setLen} min={6} max={64} />
      <div className="grid gap-1 sm:grid-cols-2">
        <Checkbox checked={sets.lower} onChange={toggle("lower")}>Lowercase (a-z)</Checkbox>
        <Checkbox checked={sets.upper} onChange={toggle("upper")}>Uppercase (A-Z)</Checkbox>
        <Checkbox checked={sets.digits} onChange={toggle("digits")}>Numbers (0-9)</Checkbox>
        <Checkbox checked={sets.symbols} onChange={toggle("symbols")}>Symbols (!@#$)</Checkbox>
        <Checkbox checked={plain} onChange={setPlain}>Avoid look-alike characters (l, I, 1, O, 0)</Checkbox>
      </div>
    </div>
  );
}
