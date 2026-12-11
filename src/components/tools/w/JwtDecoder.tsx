"use client";
import React, { useState } from "react";
import { Textarea } from "@/components/ui/form";
import { decodeJwt } from "@/lib/tools/calc4";

const SAMPLE = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
const when = (s: unknown) => (typeof s === "number" ? new Date(s * 1000).toLocaleString() : null);

export default function JwtDecoder() {
  const [t, setT] = useState(SAMPLE), j = t.trim() ? decodeJwt(t) : null;
  const exp = j?.payload?.exp as number | undefined;
  return (
    <div className="space-y-4">
      <Textarea label="JWT" value={t} onChange={(e) => setT(e.target.value)} rows={4} className="font-mono text-sm" />
      {!j ? (t.trim() && <p role="alert" className="text-sm text-rose-700">This is not a valid JWT. It should be three Base64URL parts separated by dots.</p>) : (
        <>
          {exp !== undefined && <p className={`text-sm font-semibold ${exp * 1000 < Date.now() ? "text-rose-700" : "text-emerald-800"}`}>{exp * 1000 < Date.now() ? "Expired" : "Valid until"} {when(exp)}</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {(["header", "payload"] as const).map((k) => (
              <div key={k}>
                <p className="mb-1.5 text-sm font-semibold text-slate-800">{k === "header" ? "Header" : "Payload"}</p>
                <pre className="overflow-auto rounded-xl bg-slate-900 p-4 text-sm text-slate-100">{JSON.stringify(j[k], null, 2)}</pre>
              </div>
            ))}
          </div>
          {(["iat", "nbf"] as const).filter((k) => when(j.payload[k])).map((k) => <p key={k} className="text-sm text-slate-700">{k === "iat" ? "Issued" : "Not before"}: {when(j.payload[k])}</p>)}
          <p className="text-sm text-slate-600">The signature is not checked: that needs the secret or public key. Decoding happens in your browser.</p>
        </>
      )}
    </div>
  );
}
