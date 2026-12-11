"use client";
import React, { useState } from "react";
import { CopyButton, Input, Select, Stat } from "@/components/ui/form";
import { YAW, cmPer360, convertSens } from "@/lib/tools/calc3";
import { fmt } from "@/lib/tools/client";

const GAMES = Object.keys(YAW).map((g) => [g, g] as const);

export default function SensitivityConverter() {
  const [from, setFrom] = useState("CS2 / CS:GO"), [to, setTo] = useState("Valorant"), [s, setS] = useState("1.6"), [dpi, setDpi] = useState("800");
  const sens = Number(s) || 0, d = Number(dpi) || 0, out = convertSens(sens, from, to), cm = sens && d ? cmPer360(sens, from, d) : NaN;
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="From game" value={from} onChange={setFrom} options={GAMES} />
        <Select label="To game" value={to} onChange={setTo} options={GAMES} />
        <Input label="Your sensitivity" type="number" step="0.01" value={s} onChange={(e) => setS(e.target.value)} />
        <Input label="Mouse DPI" type="number" value={dpi} onChange={(e) => setDpi(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={`${to} sensitivity`} value={fmt(out, 3)} strong />
        <Stat label="cm per 360°" value={fmt(cm, 1)} />
        <Stat label="eDPI" value={fmt(sens * d, 0)} />
      </div>
      <CopyButton text={fmt(out, 3)} label="Copy sensitivity" />
      <p className="text-sm text-slate-600">Matches the turn distance at the same field of view. Scoped and ADS multipliers are set separately in each game.</p>
    </div>
  );
}
