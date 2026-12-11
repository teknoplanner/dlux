"use client";
import React, { useEffect, useMemo, useState } from "react";
import { Input, Select, Button } from "@/components/ui/form";

const COMMON = ["UTC", "America/Los_Angeles", "America/New_York", "America/Sao_Paulo", "Europe/London", "Europe/Paris", "Africa/Lagos", "Asia/Dubai", "Asia/Kolkata", "Asia/Jakarta", "Asia/Singapore", "Asia/Tokyo", "Australia/Sydney"];

// Offset (minutes) of a zone at a given instant.
function offset(zone: string, at: Date) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at).map((x) => [x.type, x.value]));
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - at.getTime()) / 60000;
}
// Wall-clock time in `zone` to an instant; two passes settle DST edges.
function zonedToDate(local: string, zone: string) {
  const [d, t] = local.split("T"); if (!d || !t) return null;
  const [y, mo, da] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, da, h, mi);
  let at = new Date(guess - offset(zone, new Date(guess)) * 60000);
  at = new Date(guess - offset(zone, at) * 60000);
  return at;
}
const label = (z: string) => z.replace(/_/g, " ").replace(/^.*\//, "");

export default function TimeZoneConverter() {
  const [zones, setZones] = useState<string[]>(COMMON);
  const [local, setLocal] = useState(""), [from, setFrom] = useState("UTC");
  const [targets, setTargets] = useState(["America/New_York", "Europe/London", "Asia/Jakarta", "Asia/Tokyo"]);
  const [add, setAdd] = useState("Australia/Sydney");
  useEffect(() => {
    const all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone");
    if (all?.length) setZones(["UTC", ...all.filter((z) => z !== "UTC")]);
    const here = Intl.DateTimeFormat().resolvedOptions().timeZone; setFrom(here);
    const n = new Date(); n.setSeconds(0, 0);
    setLocal(new Date(n.getTime() - n.getTimezoneOffset() * 60000).toISOString().slice(0, 16));
  }, []);
  const at = useMemo(() => (local ? zonedToDate(local, from) : null), [local, from]);
  const opts = zones.map((z) => [z, z.replace(/_/g, " ")] as const);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Date and time" type="datetime-local" value={local} onChange={(e) => setLocal(e.target.value)} />
        <Select label="In time zone" value={from} onChange={setFrom} options={opts} />
      </div>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {at && targets.map((z) => {
          const off = offset(z, at), sign = off < 0 ? "−" : "+";
          return (
            <li key={z} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
              <span className="min-w-[8rem] flex-1 font-semibold text-slate-900">{label(z)}<span className="block text-xs font-normal text-slate-500">UTC{sign}{Math.floor(Math.abs(off) / 60)}{Math.abs(off) % 60 ? `:${String(Math.abs(off) % 60).padStart(2, "0")}` : ""}</span></span>
              <span className="font-mono text-lg font-bold tabular-nums text-slate-900">{at.toLocaleTimeString(undefined, { timeZone: z, hour: "2-digit", minute: "2-digit" })}</span>
              <span className="w-32 text-sm text-slate-600">{at.toLocaleDateString(undefined, { timeZone: z, weekday: "short", day: "numeric", month: "short" })}</span>
              <button type="button" onClick={() => setTargets((t) => t.filter((x) => x !== z))} className="min-h-[44px] px-2 text-sm text-slate-500 hover:text-slate-900" aria-label={`Remove ${label(z)}`}>Remove</button>
            </li>
          );
        })}
      </ul>
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
        <Select label="Add a city or zone" value={add} onChange={setAdd} options={opts} />
        <Button variant="secondary" onClick={() => !targets.includes(add) && setTargets((t) => [...t, add])}>Add</Button>
      </div>
    </div>
  );
}
