"use client";
import React, { useState } from "react";
import { CopyButton } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { DNS_TYPES, cleanTxt, hostOf, ttlText } from "@/lib/tools/x1";
import { Source } from "../live/shared";
import { A, Card, Chips, Hero, Note, SearchForm, State, useKeyed } from "./shared";

type Ans = { name: string; type: number; TTL: number; data: string };
type T = keyof typeof DNS_TYPES;
const TYPES = Object.keys(DNS_TYPES) as T[];
const ABOUT: Record<T, string> = { A: "IPv4 address of the site", AAAA: "IPv6 address of the site", MX: "Servers that receive email, lowest number first", TXT: "SPF, domain verification and other notes", NS: "Name servers in charge of the domain", CNAME: "Alias to another name", SOA: "Zone settings: main server, contact, serial, timers" };
const STATUS: Record<number, string> = { 1: "The query was malformed.", 2: "The name servers of this domain failed to answer (SERVFAIL). DNSSEC or the server may be set up wrong.", 5: "The name server refused the query." };

export default function DnsLookup() {
  const [input, setInput] = useState("wikipedia.org"), [host, setHost] = useState("wikipedia.org"), [bad, setBad] = useState(false), [only, setOnly] = useState("All");
  const go = (v: string) => { const h = hostOf(v); setBad(!h); if (h) { setInput(h); setHost(h); } };
  const r = useKeyed((s) => Promise.all(TYPES.map(async (t) => { const d = await getJSON<{ Status: number; Answer?: Ans[] }>(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${t}`, s); return { t, status: d.Status, rows: (d.Answer ?? []).filter((a) => a.type === DNS_TYPES[t]).sort((a, b) => (t === "MX" ? parseInt(a.data) - parseInt(b.data) : 0)) }; })), host);
  return (
    <div className="space-y-5">
      <SearchForm label="Domain name" value={input} onChange={setInput} onSubmit={() => go(input)} button="Look up" placeholder="example.com" inputMode="url" />
      {bad && <p role="alert" className="text-sm text-red-700">That is not a domain name. Type something like example.com.</p>}
      <Chips items={["All", ...TYPES]} active={only} onPick={setOnly} />
      <State r={r} sk="h-96">{(d) => {
        if (d[0].status === 3) return <Note>{host} does not exist in DNS (NXDOMAIN). Check the spelling, or the domain may not be registered.</Note>;
        const fail = d.every((x) => x.status !== 0) && STATUS[d[0].status];
        if (fail) return <Note>{fail}</Note>;
        const shown = d.filter((x) => only === "All" || x.t === only), text = shown.flatMap((x) => x.rows.map((a) => `${host}\t${a.TTL}\t${x.t}\t${a.data}`)).join("\n");
        return (
          <div className="live-in space-y-4">
            <Hero label={`${host} points to`} value={d.find((x) => x.t === "A")!.rows[0]?.data ?? d.find((x) => x.t === "AAAA")!.rows[0]?.data ?? "No address"}>{d.reduce((n, x) => n + x.rows.length, 0)} records found</Hero>
            {shown.map((x) => (
              <section key={x.t} className={Card}>
                <h3 className="flex flex-wrap items-baseline gap-x-3 bg-slate-100 px-4 py-2.5"><span className="font-mono font-bold text-slate-900">{x.t}</span><span className="text-sm text-slate-600">{ABOUT[x.t]}</span></h3>
                {x.rows.length === 0 ? <p className="px-4 py-3 text-sm text-slate-600">None</p> : (
                  <ul className="divide-y divide-slate-100">{x.rows.map((a, i) => <li key={i} className="flex items-start justify-between gap-4 px-4 py-2.5 text-sm"><span className="min-w-0 break-all font-mono text-slate-900">{x.t === "TXT" ? cleanTxt(a.data) : a.data.replace(/\.$/, "")}</span><span className="shrink-0 text-xs leading-5 text-slate-600">TTL {ttlText(a.TTL)}</span></li>)}</ul>
                )}
              </section>
            ))}
            <CopyButton text={text} label="Copy records" />
          </div>
        );
      }}</State>
      <Source>Answers from <A href="https://developers.google.com/speed/public-dns/docs/doh/json">Google Public DNS</A>. The domain name you look up is sent to Google.</Source>
    </div>
  );
}
