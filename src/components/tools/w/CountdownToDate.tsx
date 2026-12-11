"use client";
import React, { useEffect, useState } from "react";
import { Input, Segmented } from "@/components/ui/form";

const nextOf = (m: number, d: number) => { const n = new Date(), y = n.getFullYear(); const t = new Date(y, m, d); return t > n ? t : new Date(y + 1, m, d); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function CountdownToDate() {
  const [date, setDate] = useState(""), [time, setTime] = useState("00:00"), [now, setNow] = useState(0);
  useEffect(() => { setDate(iso(nextOf(0, 1))); setNow(Date.now()); const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  const target = date ? new Date(`${date}T${time || "00:00"}`).getTime() : NaN;
  const diff = target - now, past = diff < 0, a = Math.abs(diff) / 1000;
  const parts: [string, number][] = [["days", Math.floor(a / 86400)], ["hours", Math.floor(a / 3600) % 24], ["minutes", Math.floor(a / 60) % 60], ["seconds", Math.floor(a) % 60]];
  return (
    <div className="space-y-5">
      <Segmented label="Quick pick" value="" onChange={(v) => { const [m, d] = v.split("-").map(Number); setDate(iso(nextOf(m, d))); setTime("00:00"); }}
        options={[["0-1", "New Year"], ["11-25", "Christmas"], ["9-31", "Halloween"], ["1-14", "Valentine’s"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <Input label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
      </div>
      {Number.isFinite(target) && now ? (
        <div>
          <p className="mb-2 text-sm font-semibold text-slate-700">{past ? "Time since" : "Time left until"} {new Date(target).toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" })}</p>
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {parts.map(([l, v]) => (
              <div key={l} className="rounded-xl bg-slate-900 p-3 text-center text-white sm:p-5">
                <span className="block font-mono text-3xl font-bold tabular-nums sm:text-5xl">{v}</span>
                <span className="text-xs text-slate-300 sm:text-sm">{l}</span>
              </div>
            ))}
          </div>
        </div>
      ) : <p className="rounded-xl bg-slate-50 p-4 text-slate-600">Pick a date.</p>}
    </div>
  );
}
