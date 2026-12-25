"use client";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { Button, CopyButton, Select, Slider, Switch } from "@/components/ui/form";
import { randInt } from "@/lib/tools/calc";
import { friendly } from "@/lib/tools/live";
import { LiveError, Skeleton } from "../live/shared";
import { Empty, loadText } from "./shared";

const LENGTHS = [[0, "Any length"], ...[3, 4, 5, 6, 7, 8].map((n) => [n, `${n} letters`] as const)] as (readonly [number, string])[];
const FIRST = [["any", "Any letter"], ...[..."abcdefghijklmnopqrstuvwxyz"].map((c) => [c, c.toUpperCase()] as const)] as (readonly [string, string])[];

export default function RandomWord() {
  const [all, setAll] = useState<string[] | null>(null), [err, setErr] = useState("");
  const [n, setN] = useState(5), [len, setLen] = useState(0), [first, setFirst] = useState("any"), [common, setCommon] = useState(true), [out, setOut] = useState<string[]>([]);
  const load = useCallback(() => { setErr(""); loadText("/games/words.txt").then((t) => setAll(t.split("\n")[0].split(" ")), (e) => setErr(friendly(e))); }, []);
  useEffect(load, [load]);
  const pool = useMemo(() => (all ?? []).slice(0, common ? 5000 : undefined).filter((w) => (!len || w.length === len) && (first === "any" || w[0] === first)), [all, len, first, common]);
  const roll = useCallback(() => {
    const p = pool.slice(), k = Math.min(n, p.length);
    for (let i = 0; i < k; i++) { const j = randInt(i, p.length - 1); [p[i], p[j]] = [p[j], p[i]]; }
    setOut(p.slice(0, k));
  }, [pool, n]);
  useEffect(roll, [roll]);
  return (
    <div className="space-y-5">
      {err ? <LiveError msg={err} retry={load} /> : !all ? <Skeleton className="h-40" /> : out.length ? (
        <ul aria-live="polite" className="flex min-h-[10rem] flex-wrap content-center items-center justify-center gap-x-7 gap-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
          {out.map((w) => <li key={w} className={`font-display font-bold text-emerald-950 ${out.length === 1 ? "text-5xl" : out.length <= 10 ? "text-3xl" : "text-xl"}`}>{w}</li>)}
        </ul>
      ) : <Empty>No word matches these settings. Change the length or first letter, or turn off “Common words only”.</Empty>}
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <Button onClick={roll} disabled={!pool.length}><Shuffle className="h-4 w-4" />New words</Button>
        <CopyButton text={out.join("\n")} label="Copy list" />
      </div>
      <div className="grid gap-5 border-t border-slate-200 pt-5 sm:grid-cols-3">
        <Slider label="How many" value={n} onChange={setN} min={1} max={50} />
        <Select label="Word length" value={len} onChange={setLen} options={LENGTHS} />
        <Select label="First letter" value={first} onChange={setFirst} options={FIRST} />
      </div>
      <Switch checked={common} onChange={setCommon}>Common words only</Switch>
      {all && <p className="text-xs text-slate-500">{pool.length.toLocaleString()} words match your settings.{pool.length > 0 && pool.length < n && ` That is fewer than the ${n} you asked for, so all of them are shown.`}</p>}
    </div>
  );
}
