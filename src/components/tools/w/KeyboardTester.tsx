"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/form";

const ROWS: [string, string, number?][][] = [
  [["Escape", "Esc"], ["F1", "F1"], ["F2", "F2"], ["F3", "F3"], ["F4", "F4"], ["F5", "F5"], ["F6", "F6"], ["F7", "F7"], ["F8", "F8"], ["F9", "F9"], ["F10", "F10"], ["F11", "F11"], ["F12", "F12"]],
  [["Backquote", "`"], ["Digit1", "1"], ["Digit2", "2"], ["Digit3", "3"], ["Digit4", "4"], ["Digit5", "5"], ["Digit6", "6"], ["Digit7", "7"], ["Digit8", "8"], ["Digit9", "9"], ["Digit0", "0"], ["Minus", "-"], ["Equal", "="], ["Backspace", "Back", 2]],
  [["Tab", "Tab", 1.5], ["KeyQ", "Q"], ["KeyW", "W"], ["KeyE", "E"], ["KeyR", "R"], ["KeyT", "T"], ["KeyY", "Y"], ["KeyU", "U"], ["KeyI", "I"], ["KeyO", "O"], ["KeyP", "P"], ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
  [["CapsLock", "Caps", 1.75], ["KeyA", "A"], ["KeyS", "S"], ["KeyD", "D"], ["KeyF", "F"], ["KeyG", "G"], ["KeyH", "H"], ["KeyJ", "J"], ["KeyK", "K"], ["KeyL", "L"], ["Semicolon", ";"], ["Quote", "'"], ["Enter", "Enter", 2.25]],
  [["ShiftLeft", "Shift", 2.25], ["KeyZ", "Z"], ["KeyX", "X"], ["KeyC", "C"], ["KeyV", "V"], ["KeyB", "B"], ["KeyN", "N"], ["KeyM", "M"], ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "Shift", 2.75]],
  [["ControlLeft", "Ctrl", 1.5], ["MetaLeft", "Win/⌘", 1.25], ["AltLeft", "Alt", 1.25], ["Space", "Space", 6.25], ["AltRight", "Alt", 1.25], ["ArrowLeft", "←"], ["ArrowUp", "↑"], ["ArrowDown", "↓"], ["ArrowRight", "→"]],
];

export default function KeyboardTester() {
  const [seen, setSeen] = useState<Set<string>>(new Set()), [down, setDown] = useState<Set<string>>(new Set()), [last, setLast] = useState<KeyboardEvent | null>(null), [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const kd = (e: KeyboardEvent) => { if (e.code !== "Escape" || !e.shiftKey) e.preventDefault(); setLast(e); setSeen((s) => new Set(s).add(e.code)); setDown((s) => new Set(s).add(e.code)); };
    const ku = (e: KeyboardEvent) => setDown((s) => { const n = new Set(s); n.delete(e.code); return n; });
    const blur = () => setDown(new Set());
    window.addEventListener("keydown", kd); window.addEventListener("keyup", ku); window.addEventListener("blur", blur);
    return () => { window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); window.removeEventListener("blur", blur); };
  }, [on]);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setOn((v) => !v)}>{on ? "Stop testing" : "Start testing"}</Button>
        <Button variant="secondary" onClick={() => { setSeen(new Set()); setLast(null); }} disabled={!seen.size}>Reset</Button>
        <p className="text-sm text-slate-700">{on ? "Press every key. Shift + Esc releases the keyboard." : "Keys are captured only while testing, so shortcuts stay blocked."} {seen.size > 0 && <strong>{seen.size} keys work.</strong>}</p>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[640px] space-y-1 rounded-2xl bg-slate-900 p-3">
          {ROWS.map((r, i) => (
            <div key={i} className="flex gap-1">
              {r.map(([code, label, u = 1]) => (
                <div key={code} style={{ flex: u }} className={`flex h-10 items-center justify-center rounded-md text-xs font-semibold transition-colors ${down.has(code) ? "bg-amber-400 text-slate-950" : seen.has(code) ? "bg-emerald-600 text-white" : "bg-slate-700 text-slate-200"}`}>{label}</div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="text-sm text-slate-700" aria-live="polite">Last key: {last ? <><strong>{last.key === " " ? "Space" : last.key}</strong> · code {last.code} · keyCode {last.keyCode}{last.location ? ` · location ${last.location}` : ""}</> : "none yet"}</p>
    </div>
  );
}
