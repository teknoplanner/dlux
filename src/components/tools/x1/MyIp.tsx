"use client";
import React, { useEffect, useState } from "react";
import { RotateCw } from "lucide-react";
import { Button, CopyButton } from "@/components/ui/form";
import { getJSON } from "@/lib/tools/live";
import { Source } from "../live/shared";
import { A, H, Hero, Rows, State, useKeyed } from "./shared";

type G = { ip: string; country?: string; region?: string; city?: string; timezone?: string; organization_name?: string; asn?: number };
function browserName(ua: string) {
  const m = ([["Edge", /Edg\w*\/(\d+)/], ["Opera", /OPR\/(\d+)/], ["Samsung Internet", /SamsungBrowser\/(\d+)/], ["Firefox", /(?:Firefox|FxiOS)\/(\d+)/], ["Chrome", /(?:Chrome|CriOS)\/(\d+)/], ["Safari", /Version\/(\d+).*Safari/]] as [string, RegExp][]).map(([n, r]) => [n, r.exec(ua)?.[1]]).find((x) => x[1]);
  return m ? `${m[0]} ${m[1]}` : "Unknown";
}
const osName = (ua: string) => (/Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS or iPadOS" : /Mac OS/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "Unknown");

export default function MyIp() {
  const [local, setLocal] = useState<[string, string][]>([]);
  // Either service alone is enough to answer, so only fail when both do.
  const r = useKeyed(async (s) => {
    const [a, b] = await Promise.allSettled([getJSON<{ ip: string }>("https://api.ipify.org?format=json", s), getJSON<G>("https://get.geojs.io/v1/ip/geo.json", s)]);
    if (s.aborted) throw new DOMException("stop", "AbortError");
    if (a.status === "rejected" && b.status === "rejected") throw a.reason;
    const geo = b.status === "fulfilled" ? b.value : null, ips = [a.status === "fulfilled" ? a.value.ip : "", geo?.ip ?? ""].filter(Boolean);
    return { geo, v4: ips.find((x) => !x.includes(":")) ?? "", v6: ips.find((x) => x.includes(":")) ?? "" };
  }, "ip");
  useEffect(() => {
    const read = () => setLocal([["Browser", browserName(navigator.userAgent)], ["System", osName(navigator.userAgent)], ["Languages", navigator.languages.join(", ")], ["Time zone", Intl.DateTimeFormat().resolvedOptions().timeZone], ["Screen", `${screen.width} x ${screen.height}`], ["Window", `${innerWidth} x ${innerHeight}`], ["Pixel ratio", String(+devicePixelRatio.toFixed(2))], ["Touch points", String(navigator.maxTouchPoints)], ["Processor threads", String(navigator.hardwareConcurrency || "")], ["Cookies", navigator.cookieEnabled ? "Allowed" : "Blocked"], ["User agent", navigator.userAgent]]);
    read(); addEventListener("resize", read); return () => removeEventListener("resize", read);
  }, []);
  return (
    <div className="space-y-5">
      <State r={r} sk="h-72">{(d) => (
        <div className="live-in space-y-5">
          <Hero label="Your public IP address" value={d.v4 || d.v6}>{d.v4 && d.v6 ? <span className="break-all">IPv6: <strong className="text-white">{d.v6}</strong></span> : d.v4 ? "IPv4. No IPv6 address was seen on this connection." : "IPv6"}</Hero>
          <div className="flex flex-wrap gap-2">{d.v4 && <CopyButton text={d.v4} label="Copy IPv4" />}{d.v6 && <CopyButton text={d.v6} label="Copy IPv6" />}<Button variant="secondary" onClick={r.reload} disabled={r.loading}><RotateCw className="h-4 w-4" />Check again</Button></div>
          {d.geo && <section><H>What your IP address tells a website</H><Rows rows={[["Country", d.geo.country], ["Region", d.geo.region], ["City (approximate)", d.geo.city], ["Network provider", d.geo.organization_name], ["Network number", d.geo.asn ? `AS${d.geo.asn}` : ""], ["Time zone", d.geo.timezone]]} /><p className="mt-2 text-sm text-slate-600">The city is often the location of your provider, not your home. It can be many kilometers off.</p></section>}
        </div>
      )}</State>
      {local.length > 0 && <section><H>What your browser tells every website</H><Rows rows={local} /><p className="mt-2 text-sm text-slate-600">This part is read on your device and not sent anywhere by this tool.</p></section>}
      <Source>Your browser asks <A href="https://www.ipify.org/">ipify</A> and <A href="https://www.geojs.io/">GeoJS</A> for the address, so both see it, as any site you visit does. This page does not store it.</Source>
    </div>
  );
}
