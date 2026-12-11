"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/form";

const COLORS = ["#000000", "#ffffff", "#ff0000", "#00ff00", "#0000ff", "#00ffff", "#ff00ff", "#ffff00", "#808080"];

export default function DeadPixelTest() {
  const box = useRef<HTMLDivElement>(null), [i, setI] = useState(0), [full, setFull] = useState(false);
  useEffect(() => {
    const f = () => setFull(!!document.fullscreenElement); document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => { if (["ArrowRight", " ", "Enter"].includes(e.key)) setI((v) => (v + 1) % COLORS.length); if (e.key === "ArrowLeft") setI((v) => (v + COLORS.length - 1) % COLORS.length); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [full]);
  const go = () => { setI(0); box.current?.requestFullscreen?.().catch(() => setFull(true)); };
  return (
    <div className="space-y-4">
      <div ref={box} onClick={() => full && setI((v) => (v + 1) % COLORS.length)} style={{ background: COLORS[i] }}
        className={full ? "fixed inset-0 z-[100] cursor-none" : "grid h-40 grid-cols-9 overflow-hidden rounded-2xl border border-slate-200"}>
        {full ? (
          <button type="button" onClick={(e) => { e.stopPropagation(); document.fullscreenElement ? document.exitFullscreen() : setFull(false); }}
            className="absolute right-3 top-3 min-h-[44px] rounded-lg bg-black/40 px-4 text-sm font-semibold text-white opacity-0 hover:opacity-100 focus:opacity-100">Exit</button>
        ) : COLORS.map((c) => <div key={c} style={{ background: c }} />)}
      </div>
      <Button onClick={go}>Start full-screen test</Button>
      <p className="text-sm text-slate-700">Click or press the right arrow to change colour, and Esc to finish. Look closely at each colour for dots that stay black, white or one colour.</p>
    </div>
  );
}
