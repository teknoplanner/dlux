"use client";
import React, { useEffect, useState } from "react";
import { Eye, EyeOff, ShieldAlert, ShieldCheck } from "lucide-react";
import { Button, Input } from "@/components/ui/form";
import { leakCount } from "@/lib/tools/x1";
import { LiveError, Skeleton, Source } from "../live/shared";
import { A, H } from "./shared";

const sha1 = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-1", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();

export default function PasswordLeak() {
  const [pw, setPw] = useState(""), [show, setShow] = useState(false), [hash, setHash] = useState(""), [busy, setBusy] = useState(false), [err, setErr] = useState(""), [n, setN] = useState<number | null>(null);
  useEffect(() => { setN(null); setErr(""); setHash(""); if (!pw) return; let live = true; sha1(pw).then((h) => live && setHash(h), () => live && setErr("This browser cannot hash the password here. Open the page over https in an up to date browser.")); return () => { live = false; }; }, [pw]);
  const check = async () => {
    const h = hash;
    if (!h) return;
    setBusy(true); setErr(""); setN(null);
    try {
      // Add-Padding makes every answer about the same size, so its length gives nothing away.
      const r = await fetch(`https://api.pwnedpasswords.com/range/${h.slice(0, 5)}`, { headers: { "Add-Padding": "true" } });
      if (!r.ok) throw new Error(`The service answered with an error (${r.status}). Try again shortly.`);
      const body = await r.text();
      if (!/^[0-9A-F]{35}:\d+/i.test(body)) throw new Error("The service sent an answer that could not be read. Try again shortly.");
      setN(leakCount(body, h.slice(5)));
    } catch (e) { setErr(e instanceof TypeError ? "Could not reach the service. Check your connection and try again." : (e as Error).message); }
    setBusy(false);
  };
  return (
    <div className="space-y-5">
      <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); check(); }}>
        <div className="flex items-end gap-2">
          <Input className="min-w-0 flex-1" label="Password to check" type={show ? "text" : "password"} value={pw} disabled={busy} onChange={(e) => setPw(e.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} />
          <Button variant="secondary" className="min-h-[46px]" onClick={() => setShow(!show)} aria-pressed={show} aria-label="Show password">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button>
        </div>
        <div className="flex flex-wrap gap-2"><Button type="submit" disabled={!hash || busy}>{busy ? "Checking…" : "Check for leaks"}</Button><Button variant="secondary" disabled={busy} onClick={() => { setPw("password123"); setShow(true); }}>Try password123</Button></div>
      </form>
      <div aria-live="polite">
        {busy && <Skeleton className="h-32" />}
        {err && <LiveError msg={err} retry={check} />}
        {n !== null && (n > 0 ? (
          <section className="live-in rounded-2xl border border-red-200 bg-red-50 p-5 text-red-900"><h3 className="flex items-center gap-2 font-semibold"><ShieldAlert className="h-5 w-5" aria-hidden />Found in data leaks</h3><p className="mt-1 font-display text-3xl font-bold tabular-nums sm:text-4xl">{n.toLocaleString("en")} times</p><p className="mt-2 text-sm">Do not use this password anywhere. Change it on every account that has it, starting with email and banking, and turn on two-step sign-in.</p></section>
        ) : (
          <section className="live-in rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900"><h3 className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5" aria-hidden />Not in the list</h3><p className="mt-1 font-display text-3xl font-bold sm:text-4xl">No known leak</p><p className="mt-2 text-sm">This password is not in the Pwned Passwords list. That does not prove it is strong: use at least 12 characters and a different password for each account.</p></section>
        ))}
      </div>
      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
        <H>What is sent</H>
        <p>Your browser turns the password into a SHA-1 hash of 40 characters. Only the first 5, marked in green, are sent. The service answers with every leaked hash that starts the same way, and your browser looks for the rest in that list. The password and the full hash stay on your device.</p>
        <p className={`mt-3 rounded-lg bg-white p-3 text-slate-600 ${hash ? "break-all font-mono" : ""}`} aria-label={hash ? `Hash prefix ${hash.slice(0, 5)} is sent, the other 35 characters are not` : undefined}>{hash ? <><mark className="rounded bg-emerald-700 px-1 font-bold text-white">{hash.slice(0, 5)}</mark>{hash.slice(5)}</> : "Type a password to see its hash."}</p>
      </section>
      <Source>Leak data from <A href="https://haveibeenpwned.com/Passwords">Pwned Passwords</A> by Have I Been Pwned.</Source>
    </div>
  );
}
