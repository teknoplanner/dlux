"use client";
import React, { useEffect, useState } from "react";
import { Button, CopyButton, Slider, Switch, Textarea } from "@/components/ui/form";

export default function UuidGenerator() {
  const [n, setN] = useState(5), [upper, setUpper] = useState(false), [dash, setDash] = useState(true), [ids, setIds] = useState<string[]>([]);
  const make = () => setIds(Array.from({ length: n }, () => crypto.randomUUID()));
  useEffect(make, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const out = ids.map((u) => (dash ? u : u.replace(/-/g, ""))).map((u) => (upper ? u.toUpperCase() : u)).join("\n");
  return (
    <div className="space-y-4">
      <Slider label="How many" value={n} onChange={setN} min={1} max={100} />
      <div className="flex flex-wrap gap-6"><Switch checked={upper} onChange={setUpper}>Uppercase</Switch><Switch checked={dash} onChange={setDash}>Hyphens</Switch></div>
      <Textarea label="UUID v4" value={out} readOnly rows={Math.min(10, n)} className="font-mono" />
      <div className="flex flex-wrap gap-2"><Button onClick={make}>Generate new</Button><CopyButton text={out} label="Copy all" /></div>
    </div>
  );
}
