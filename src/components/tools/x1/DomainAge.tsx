"use client";
import React, { useState } from "react";
import { Stat } from "@/components/ui/form";
import { ageYmd, hostOf, readRdap, registrable, type Rdap } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, H, Hero, Note, Rows, SearchForm, State, useKeyed, useNow } from "./shared";

const day = (d: Date | null) => d?.toLocaleDateString("en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) ?? "Not published";
const plural = (n: number, w: string) => (n ? `${n} ${w}${n > 1 ? "s" : ""}` : "");
type Res = { kind: "ok"; d: ReturnType<typeof readRdap> } | { kind: "free" } | { kind: "none" };

export default function DomainAge() {
  const [input, setInput] = useState("wikipedia.org"), [dom, setDom] = useState("wikipedia.org"), [bad, setBad] = useState(false), now = useNow(3600000);
  const go = () => { const h = hostOf(input); setBad(!h); if (h) { const d = registrable(h); setInput(d); setDom(d); } };
  const r = useKeyed<Res>(async (s) => {
    let res: Response;
    try { res = await fetch(`https://rdap.org/domain/${dom}`, { signal: s, headers: { Accept: "application/rdap+json" } }); }
    // Rate limits and registries without browser access both look like a network failure here.
    catch (e) { if ((e as Error).name === "AbortError") throw e; throw new Error("The registry could not be read. The free lookup service allows about 10 searches in 10 seconds, and a few registries refuse browser requests. Wait a moment and try again."); }
    // rdap.org forwards to the registry. A 404 from rdap.org itself means it knows no registry for this ending.
    if (res.status === 404) return { kind: new URL(res.url).hostname === "rdap.org" ? "none" : "free" };
    if (!res.ok) throw new Error(res.status === 429 ? "The registry is busy. Wait a minute and try again." : `The registry answered with an error (${res.status}). Try again shortly.`);
    return { kind: "ok", d: readRdap((await res.json()) as Rdap) };
  }, dom);
  return (
    <div className="space-y-5">
      <SearchForm label="Domain name" value={input} onChange={setInput} onSubmit={go} button="Check" placeholder="example.com" inputMode="url" />
      {bad && <p role="alert" className="text-sm text-red-700">That is not a domain name. Type something like example.com.</p>}
      <State r={r} sk="h-80">{(x) => {
        if (x.kind === "free") return <Hero label={dom} value="Not registered">The registry has no record of this name, so it may be available. Some names are reserved or sold at a premium price, so confirm with a registrar.</Hero>;
        if (x.kind === "none") return <Note>The registry for .{dom.split(".").pop()} does not offer a public lookup (RDAP), so the age of {dom} cannot be shown here.</Note>;
        const { d } = x, t = new Date(now), age = d.created && now ? ageYmd(d.created, t) : null, left = d.expires && now ? Math.ceil((+d.expires - now) / 864e5) : null;
        return (
          <div className="live-in space-y-5">
            <Hero label={`${dom} is`} value={age ? [plural(age.y, "year"), plural(age.m, "month"), !age.y && plural(age.d, "day")].filter(Boolean).join(", ") + " old" || "0 days old" : "Age not published"}>{d.created ? `Registered on ${day(d.created)}${now ? `, ${Math.floor((now - +d.created) / 864e5).toLocaleString("en")} days ago` : ""}.` : "This registry does not publish the registration date."}</Hero>
            <div className="grid gap-3 sm:grid-cols-2"><Stat label="Registered" value={day(d.created)} /><Stat label={left === null ? "Expires" : left >= 0 ? `Expires in ${left.toLocaleString("en")} days` : "Expired"} value={day(d.expires)} /></div>
            {age && age.y === 0 && age.m < 6 && <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">This domain is less than six months old. Many scam shops use fresh domains, so check the seller before you pay.</p>}
            <section><H>Registration details</H><Rows rows={[["Registrar", d.registrar], ["Last changed", d.changed ? day(d.changed) : ""], ["Name servers", d.ns.length ? <span className="font-mono text-[13px] font-normal">{d.ns.map((n) => <span key={n} className="block break-all">{n}</span>)}</span> : ""], ["Status", d.status.join(", ")]]} /></section>
          </div>
        );
      }}</State>
      <Source>Records come from the domain registry through <A href="https://about.rdap.org/">rdap.org</A>. The domain name you check is sent to both. Owner names are normally hidden.</Source>
    </div>
  );
}
