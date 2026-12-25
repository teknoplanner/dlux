"use client";
import React, { useEffect, useRef, useState } from "react";
import { Gamepad2, Vibrate } from "lucide-react";
import { Button, Select } from "@/components/ui/form";
import { Err } from "../pdf/shared";
import { Note } from "./shared";

type Snap = { index: number; id: string; std: boolean; axes: number[]; buttons: { v: number; on: boolean }[]; rumble: boolean };
type Rumble = { playEffect?: (t: string, p: object) => Promise<unknown> };
const NAMES = ["A / Cross", "B / Circle", "X / Square", "Y / Triangle", "LB / L1", "RB / R1", "LT / L2", "RT / R2", "View / Share", "Menu / Options", "Left stick press", "Right stick press", "D-pad up", "D-pad down", "D-pad left", "D-pad right", "Home"];
// Position of each standard button in the drawing
const AT: [number, number, number][] = [[300, 128, 13], [326, 102, 13], [274, 102, 13], [300, 76, 13], [100, 36, 0], [300, 36, 0], [100, 12, 0], [300, 12, 0], [172, 92, 8], [228, 92, 8], [145, 158, 24], [255, 158, 24], [100, 80, 11], [100, 124, 11], [78, 102, 11], [122, 102, 11], [200, 64, 11]];
const read = (): Snap[] => [...(navigator.getGamepads?.() ?? [])].filter((g): g is Gamepad => !!g?.connected).map((g) => ({ index: g.index, id: g.id, std: g.mapping === "standard", axes: [...g.axes], buttons: g.buttons.map((b) => ({ v: b.value, on: b.pressed })), rumble: !!(g as unknown as { vibrationActuator?: Rumble }).vibrationActuator?.playEffect }));
export default function GamepadTester() {
  const [pads, setPads] = useState<Snap[]>([]), [pick, setPick] = useState(-1), [seen, setSeen] = useState<Record<string, true>>({}), [err, setErr] = useState(""), [ok, setOk] = useState(true), last = useRef("");
  useEffect(() => {
    if (!navigator.getGamepads) { setOk(false); return; }
    let raf = 0;
    const tick = () => {
      let list: Snap[] = []; try { list = read(); } catch { setOk(false); return; } // blocked by the page's permission policy
      const key = JSON.stringify(list);
      if (key !== last.current) { last.current = key; setPads(list); const down = list.flatMap((p) => p.buttons.flatMap((b, i) => (b.on ? [`${p.index}-${i}`] : []))); if (down.length) setSeen((s) => (down.every((d) => s[d]) ? s : { ...s, ...Object.fromEntries(down.map((d) => [d, true as const])) })); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, []);
  const p = pads.find((x) => x.index === pick) ?? pads[0], b = (i: number) => p?.buttons[i] ?? { v: 0, on: false }, ax = (i: number) => p?.axes[i] ?? 0;
  const tested = p ? p.buttons.filter((_, i) => seen[`${p.index}-${i}`]).length : 0;
  const buzz = async (strong: number, weak: number) => {
    setErr("");
    try { await (navigator.getGamepads()[p!.index] as unknown as { vibrationActuator: Rumble }).vibrationActuator.playEffect!("dual-rumble", { duration: 600, startDelay: 0, strongMagnitude: strong, weakMagnitude: weak }); } catch { setErr("The controller did not accept the vibration command. Some work only over USB or in Chrome and Edge."); }
  };
  if (!ok) return <Err msg="This browser cannot read game controllers. Use a current version of Chrome, Edge, Firefox or Safari." />;
  if (!p) return (
    <div className="space-y-4">
      <div className="flex min-h-[16rem] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-6 text-center" aria-live="polite">
        <Gamepad2 className="h-14 w-14 text-slate-400" strokeWidth={1.5} aria-hidden /><p className="font-display text-2xl font-bold text-slate-900">Press any button on your controller</p>
        <p className="max-w-md text-sm text-slate-700">Connect it by USB or Bluetooth first. Browsers hide controllers until you press a button on this page.</p>
      </div>
      <Note>Works with Xbox, PlayStation, Switch Pro and most USB controllers. Still nothing? Click this page once, press the button again, and close apps such as Steam that may hold the controller.</Note>
    </div>
  );
  const fill = (i: number) => (b(i).on ? "#059669" : seen[`${p.index}-${i}`] ? "#a7f3d0" : "#ffffff");
  const stick = (n: string, a: number) => { const x = ax(a), y = ax(a + 1), m = Math.min(1, Math.hypot(x, y)), idle = m < 0.05 ? "Centered" : m < 0.15 ? "Slightly off center. Most games hide this." : "Past the dead zone. If you are not touching it, this is drift."; return (
    <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-4">
      <svg viewBox="-60 -60 120 120" className="h-24 w-24 shrink-0" role="img" aria-label={`${n} at ${x.toFixed(2)}, ${y.toFixed(2)}`}><circle r={52} fill="#f1f5f9" stroke="#94a3b8" /><path d="M-52 0H52M0-52V52" stroke="#cbd5e1" /><circle r={52 * 0.15} fill="none" stroke="#94a3b8" strokeDasharray="3 3" /><circle cx={x * 52} cy={y * 52} r={7} fill="#047857" /></svg>
      <div className="min-w-0"><p className="font-semibold text-slate-900">{n}</p><p className="font-mono text-sm tabular-nums text-slate-700">X {x.toFixed(3)}<br />Y {y.toFixed(3)}</p><p className="mt-1 text-xs text-slate-600">{idle}</p></div>
    </div>); };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0"><p className="text-sm font-semibold text-emerald-800">Connected</p><p className="break-words font-display text-lg font-bold text-slate-900">{p.id}</p></div>
        {pads.length > 1 && <Select label="Controller" value={p.index} onChange={setPick} options={pads.map((x) => [x.index, `${x.index + 1}: ${x.id.slice(0, 32)}`] as const)} className="w-full sm:w-72" />}
      </div>
      {p.std && (
        <svg viewBox="0 0 400 230" className="mx-auto w-full max-w-xl" role="img" aria-label="Drawing of the controller; pressed buttons turn green">
          <path d="M110 48h180c46 0 66 34 76 84l12 58c5 28-28 42-46 18l-28-36H96l-28 36c-18 24-51 10-46-18l12-58c10-50 30-84 76-84z" fill="#e2e8f0" stroke="#64748b" strokeWidth={2} />
          {[4, 5].map((i) => <rect key={i} x={AT[i][0] - 38} y={AT[i][1] - 8} width={76} height={14} rx={6} fill={fill(i)} stroke="#475569" />)}
          {[6, 7].map((i) => <g key={i}><rect x={AT[i][0] - 38} y={AT[i][1] - 10} width={76} height={16} rx={6} fill="#fff" stroke="#475569" /><rect x={AT[i][0] - 38} y={AT[i][1] - 10} width={76 * b(i).v} height={16} rx={6} fill="#059669" /></g>)}
          {AT.map(([x, y, r], i) => r > 0 && i !== 10 && i !== 11 && <g key={i}><circle cx={x} cy={y} r={r} fill={fill(i)} stroke="#475569" strokeWidth={1.5} />{i < 4 && <text x={x} y={y + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill={b(i).on ? "#fff" : "#0f172a"}>{"ABXY"[i]}</text>}</g>)}
          {[10, 11].map((i, k) => <g key={i}><circle cx={AT[i][0]} cy={AT[i][1]} r={24} fill={fill(i)} stroke="#475569" strokeWidth={1.5} /><circle cx={AT[i][0] + ax(k * 2) * 12} cy={AT[i][1] + ax(k * 2 + 1) * 12} r={13} fill="#334155" /></g>)}
        </svg>
      )}
      <div className="grid gap-3 sm:grid-cols-2">{p.axes.length > 1 && stick("Left stick", 0)}{p.axes.length > 3 && stick("Right stick", 2)}</div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-800">Buttons <span className="font-normal text-slate-600">({tested} of {p.buttons.length} tested)</span></p>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {p.buttons.map((x, i) => <li key={i} className={`relative overflow-hidden rounded-lg border px-3 py-2 text-sm ${x.on ? "border-emerald-700" : seen[`${p.index}-${i}`] ? "border-emerald-300 bg-emerald-50" : "border-slate-200"}`}>
            <span aria-hidden className="absolute inset-y-0 left-0 bg-emerald-200" style={{ width: `${x.v * 100}%` }} /><span className="relative flex justify-between gap-2 text-slate-900"><span>{p.std ? NAMES[i] ?? `Button ${i}` : `Button ${i}`}</span><span className="font-mono tabular-nums">{x.v.toFixed(2)}</span></span></li>)}
        </ul>
      </div>
      {p.axes.length > 4 && <p className="font-mono text-sm text-slate-700">Other axes: {p.axes.slice(4).map((v) => v.toFixed(2)).join(", ")}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {p.rumble ? <><Button onClick={() => buzz(1, 0)}><Vibrate className="h-4 w-4" />Strong motor</Button><Button variant="secondary" onClick={() => buzz(0, 1)}>Light motor</Button><Button variant="secondary" onClick={() => buzz(1, 1)}>Both</Button></> : <p className="text-sm text-slate-700">This browser or controller does not offer vibration control. Chrome and Edge support it for most Xbox and PlayStation controllers.</p>}
        {tested > 0 && <Button variant="secondary" onClick={() => setSeen({})}>Reset test</Button>}
      </div>
      <Err msg={err} />
      <Note>{p.std ? "" : "This controller does not report the standard layout, so buttons are shown by number. "}To check for drift, let go of both sticks: a good stick rests near 0, usually within 0.05. The dashed ring marks 0.15, a common dead zone.</Note>
    </div>
  );
}
