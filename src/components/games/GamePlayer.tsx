"use client";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { G, sound, type GameDef, type Result } from "@/lib/games/engine";
import { loadGame } from "@/lib/games";
import { trackEvent } from "@/lib/analytics";
import "./games.css";
import "./arcade3.css";

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private mode: scores last for this visit */ } };
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"><path d={d} fillOpacity={d.includes("q") || d.includes("4 4") ? 0 : 1} /></svg>;

export default function GamePlayer({ slug, name, category }: { slug: string; name: string; category: string }) {
  const stage = useRef<HTMLDivElement>(null), frame = useRef<HTMLDivElement>(null), game = useRef<G | null>(null), again = useRef<HTMLButtonElement>(null), mouse = useRef(false), shown = useRef(0);
  const [def, setDef] = useState<GameDef | null>(null);
  const [failed, setFailed] = useState(false);
  const [mode, setMode] = useState("");
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [secs, setSecs] = useState(0);
  const [msg, setMsg] = useState("");
  const [state, setState] = useState<"ready" | "running" | "paused">("ready");
  const [result, setResult] = useState<(Result & { record?: boolean }) | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const [mute, setMute] = useState(false);
  const [full, setFull] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    loadGame(slug).then((d) => {
      const m = read(`dlx-mode-${slug}`);
      setMode(m && d.modes?.includes(m) ? m : d.modes?.[0] ?? "");
      setDef(d);
    }).catch(() => setFailed(true));
  }, [slug]);
  useEffect(load, [load]);
  useEffect(() => {
    const off = read("dlx-sound") === "off";
    sound.on = !off;
    setMute(off);
    const recent = (read("dlx-recent") ?? "").split(",").filter((s) => s && s !== slug);
    write("dlx-recent", [slug, ...recent].slice(0, 6).join(","));
    const fs = () => setFull(!!frame.current && document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", fs);
    return () => document.removeEventListener("fullscreenchange", fs);
  }, [slug]);

  useEffect(() => {
    if (!def || !stage.current) return;
    const key = `dlx-best-${slug}-${mode}`, low = def.timed || def.best === "low";
    const old = read(key), prev = old === null || Number.isNaN(+old) ? null : +old;
    setBest(prev); setScore(0); setSecs(0); setMsg(""); setResult(null); setState("ready");
    const g = new G(stage.current, mode, def, {
      score: setScore, time: setSecs, msg: setMsg,
      state: (s) => { setState(s); if (s === "running" && !g.secs) trackEvent("game_start", { game: slug, mode }); },
      over: (r, s) => {
        const record = s !== null && (low ? prev === null || s < prev : s > (prev ?? 0));
        if (record && s !== null) { write(key, String(s)); setBest(s); }
        shown.current = performance.now();
        setResult({ ...r, record: record && prev !== null });
        trackEvent("game_over", { game: slug, mode, score: s ?? 0 });
      },
    });
    game.current = g;
    void def.run(g);
    return () => { g.destroy(); game.current = null; };
  }, [def, mode, round, slug]);
  useEffect(() => { if (result) again.current?.focus({ preventScroll: true }); }, [result]);

  // iPhone browsers have no full screen for pages, so there the frame covers the window with CSS alone.
  const toggleFull = () => {
    const f = frame.current!;
    if (full) { if (document.fullscreenElement) void document.exitFullscreen(); else setFull(false); }
    else if (f.requestFullscreen) f.requestFullscreen().catch(() => setFull(true)); else setFull(true);
    stage.current?.focus({ preventScroll: true });
  };
  useLayoutEffect(() => {
    const f = frame.current!, s = stage.current!;
    if (!full) return;
    const fit = () => {
      s.style.zoom = "";
      let need = 70;
      for (let i = 0; i < 6; i++) { f.style.setProperty("--fit", `${need}px`); const over = f.scrollHeight - f.clientHeight; if (over <= 0) break; need += over; }
      if (s.querySelector(":scope > :is(.gx-canvas,.gx-grid,.gx-tiles,.gx-park,.gx-simon,.gx-one)") || !s.children.length) return;
      // Boards of a fixed size are scaled up instead.
      const box = [...s.children].map((c) => c.getBoundingClientRect()).filter((r) => r.height), wide = box.reduce((a, r) => (r.height > a.height ? r : a), box[0]);
      if (!wide) return;
      let z = Math.min(2, (s.clientWidth - 16) / wide.width, (s.clientHeight - 16) / (box[box.length - 1].bottom - box[0].top));
      for (; z > 1.02; z -= 0.05) { s.style.zoom = String(z); if (f.scrollHeight <= f.clientHeight && f.scrollWidth <= f.clientWidth) return; }
      s.style.zoom = "";
    };
    fit();
    const ro = new ResizeObserver(fit), late = [80, 600].map((t) => setTimeout(fit, t)), esc = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.fullscreenElement) setFull(false); };
    ro.observe(f); addEventListener("keydown", esc);
    return () => { ro.disconnect(); late.forEach(clearTimeout); removeEventListener("keydown", esc); s.style.zoom = ""; };
  }, [full, def, mode, round]);

  const restart = () => { setRound((r) => r + 1); stage.current?.focus({ preventScroll: true }); };
  // Taps left over from the run do not restart it: wait for a half second pause first.
  const settled = () => { const t = performance.now(), quiet = t - shown.current > 500; shown.current = t; if (quiet) restart(); };
  const show = (v: number) => (def?.timed ? clock(v) : v.toLocaleString("en"));
  const scored = def && (def.best || def.timed);

  return (
    <div ref={frame} className={`gx gx-${category.toLowerCase()}`} data-full={full || undefined}>
      <div className="gx-top">
        {def?.modes && def.modes.length > 1 && (
          <label className="gx-mode">
            <span>Mode</span>
            <select value={mode} onPointerDown={() => (mouse.current = true)} onKeyDown={() => (mouse.current = false)} onChange={(e) => { setMode(e.target.value); write(`dlx-mode-${slug}`, e.target.value); if (mouse.current) stage.current?.focus({ preventScroll: true }); }}>
              {def.modes.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
        )}
        {scored && (
          <dl className="gx-score">
            <div><dt>{def.timed ? "Time" : def.unit ? def.unit[0].toUpperCase() + def.unit.slice(1) : "Score"}</dt><dd data-testid="score">{def.timed ? clock(secs) : show(score)}</dd></div>
            <div><dt>Best</dt><dd>{best === null ? "none" : show(best)}</dd></div>
          </dl>
        )}
        {/* a mouse click here leaves the keyboard with the game */}
        <div className="gx-tools" onMouseDown={(e) => e.preventDefault()}>
          {def?.live && state !== "ready" && !result && (
            <button type="button" aria-label={state === "paused" ? "Resume" : "Pause"} onClick={() => game.current?.pause(state === "running")}>
              <Icon d={state === "paused" ? "M5 3l11 7-11 7z" : "M5 3h4v14H5zM11 3h4v14h-4z"} /><span>{state === "paused" ? "Resume" : "Pause"}</span>
            </button>
          )}
          <button type="button" aria-label={mute ? "Turn sound on" : "Turn sound off"} onClick={() => { sound.on = mute; write("dlx-sound", mute ? "on" : "off"); setMute(!mute); }}>
            <Icon d={mute ? "M3 7h3l5-4v14l-5-4H3zM13 8l4 4M17 8l-4 4" : "M3 7h3l5-4v14l-5-4H3zM13.5 7q2.5 3 0 6M16 5q4 5 0 10"} /><span>Sound {mute ? "off" : "on"}</span>
          </button>
          <button type="button" className="gx-fs" aria-label={full ? "Exit full screen" : "Full screen"} onClick={toggleFull}>
            <Icon d={full ? "M8 3v5H3 M12 3v5h5 M8 17v-5H3 M12 17v-5h5 M4 4" : "M3 8V3h5 M12 3h5v5 M3 12v5h5 M17 12v5h-5 M4 4"} /><span>{full ? "Exit full screen" : "Full screen"}</span>
          </button>
          <button type="button" className="gx-new" onClick={restart}>New<span> game</span></button>
        </div>
      </div>

      <div className="gx-area">
        <div ref={stage} className="gx-stage" tabIndex={-1} aria-label={name} role="group" />
        {!def && !failed && <p className="gx-wait">Loading {name}</p>}
        {failed && <div className="gx-wait"><p>The game files did not load. Check your connection.</p><button type="button" className="gx-btn main" onClick={load}>Load again</button></div>}
        {def?.live && state === "ready" && <p className="gx-hint">Tap or press space to start</p>}
        {def?.live && state === "paused" && !result && <p className="gx-hint">Paused. Tap or press P to go on</p>}
        {result && (
          <div className="gx-over" role="status">
            <div>
              <p className="t">{result.title}</p>
              {result.detail && <p className="d">{result.detail}</p>}
              {result.record && <p className="r">New personal best</p>}
            </div>
            <button ref={again} type="button" className="gx-btn main" onClick={settled}>Play again</button>
            <button type="button" className="gx-btn" onClick={() => setResult(null)}>Look at the board</button>
          </div>
        )}
      </div>
      <p className="gx-msg" aria-live="polite">{msg || "\u00A0"}</p>
    </div>
  );
}
