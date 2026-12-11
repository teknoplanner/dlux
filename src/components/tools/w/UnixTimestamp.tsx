"use client";
import React, { useEffect, useState } from "react";
import { CopyButton, Input, Stat } from "@/components/ui/form";

const pad = (n: number) => String(n).padStart(2, "0");
const localInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

export default function UnixTimestamp() {
  const [now, setNow] = useState(0), [ts, setTs] = useState(""), [dt, setDt] = useState("");
  useEffect(() => { const t = () => setNow(Math.floor(Date.now() / 1000)); t(); const id = setInterval(t, 1000); setTs(String(Math.floor(Date.now() / 1000))); setDt(localInput(new Date())); return () => clearInterval(id); }, []);
  const n = Number(ts.trim()), ms = Math.abs(n) > 1e11 ? n : n * 1000, d = ts.trim() && Number.isFinite(n) ? new Date(ms) : null, ok = d && !isNaN(d.getTime());
  const back = dt ? Math.floor(new Date(dt).getTime() / 1000) : NaN;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-900 p-4 text-white">
        <span className="text-sm text-slate-300">Current Unix time</span><span className="font-mono text-2xl font-bold">{now || "…"}</span><CopyButton text={String(now)} className="ml-auto" />
      </div>
      <div className="space-y-3">
        <Input label="Timestamp" hint="seconds or milliseconds" inputMode="numeric" value={ts} onChange={(e) => setTs(e.target.value)} />
        {ok ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label="Your time zone" value={d!.toLocaleString(undefined, { dateStyle: "full", timeStyle: "long" })} strong />
            <Stat label="UTC (ISO 8601)" value={d!.toISOString()} />
          </div>
        ) : ts.trim() && <p role="alert" className="text-sm text-rose-700">Enter a whole number, such as 1767225600.</p>}
      </div>
      <div className="space-y-3">
        <Input label="Date and time (your time zone)" type="datetime-local" step={1} value={dt} onChange={(e) => setDt(e.target.value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Stat label="Unix timestamp (seconds)" value={Number.isFinite(back) ? back : "–"} strong />
          <Stat label="Milliseconds" value={Number.isFinite(back) ? back * 1000 : "–"} />
        </div>
      </div>
    </div>
  );
}
