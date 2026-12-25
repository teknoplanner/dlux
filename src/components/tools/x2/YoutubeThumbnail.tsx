"use client";
import React, { useState } from "react";
import { Download } from "lucide-react";
import { Button, CopyButton, Input } from "@/components/ui/form";
import { youtubeId } from "@/lib/tools/x2";
import { download } from "../pdf/shared";
import { Source } from "../live/shared";
import { Empty } from "./shared";

const SIZES = [["maxresdefault", "HD", 1280, 720], ["sddefault", "Standard", 640, 480], ["hqdefault", "High", 480, 360], ["mqdefault", "Medium", 320, 180], ["default", "Small", 120, 90]] as const;

export default function YoutubeThumbnail() {
  const [t, setT] = useState("https://www.youtube.com/watch?v=aqz-KE-bpKQ"), id = youtubeId(t);
  // Per "id/size": true when the real image loaded, false when YouTube sent its grey 120x90 stand-in.
  const [got, setGot] = useState<Record<string, boolean>>({}), [msg, setMsg] = useState("");
  const state = (k: string) => got[`${id}/${k}`], gone = state("hqdefault") === false;
  const url = (k: string) => `https://i.ytimg.com/vi/${id}/${k}.jpg`;
  const save = async (k: string) => {
    setMsg("");
    try { const r = await fetch(url(k)); if (!r.ok) throw 0; download(await r.blob(), `youtube-${id}-${k}.jpg`); }
    catch { setMsg("The download was blocked. Open the image instead: press and hold, or right-click it, then choose Save image."); }
  };
  const Img = ({ k, w, h, cls }: { k: string; w: number; h: number; cls: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={`${id}/${k}`} src={url(k)} width={w} height={h} alt={`Video thumbnail, ${w} by ${h} pixels`} className={cls}
      ref={(el) => { if (el?.complete && el.naturalWidth && state(k) === undefined) setGot((g) => ({ ...g, [`${id}/${k}`]: k === "default" || el.naturalWidth > 120 })); }}
      onLoad={(e) => { const ok = k === "default" || e.currentTarget.naturalWidth > 120; setGot((g) => ({ ...g, [`${id}/${k}`]: ok })); }} onError={() => setGot((g) => ({ ...g, [`${id}/${k}`]: false }))} />
  );
  const top = SIZES.find(([k]) => state(k) !== false) ?? SIZES[0];
  return (
    <div className="space-y-5">
      <Input label="YouTube link or video ID" value={t} onChange={(e) => { setT(e.target.value); setMsg(""); }} placeholder="https://www.youtube.com/watch?v=…" autoComplete="off" spellCheck={false} />
      <div aria-live="polite" className="space-y-5">
        {!id ? <Empty>{t.trim() ? "No video ID found in this text. Paste the full link of a video, a Short or a live stream." : "Paste a YouTube link to see its thumbnails."}</Empty> : <>
          {gone && <Empty>YouTube has no thumbnail for the ID “{id}”. The video may be private, deleted, or the link may be cut off.</Empty>}
          <div className={gone ? "hidden" : "space-y-5"}>
            <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              {Img({ k: top[0], w: top[2], h: top[3], cls: "aspect-video w-full object-cover" })}
              <figcaption className="flex flex-col gap-3 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <span><strong className="font-display text-xl text-slate-900">{top[2]} × {top[3]}</strong><span className="block text-sm text-slate-600">Largest size available for this video</span></span>
                <Button onClick={() => save(top[0])}><Download className="h-4 w-4" />Download JPG</Button>
              </figcaption>
            </figure>
            <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {SIZES.map(([k, name, w, h]) => (
                <li key={k} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3.5">
                  <div className={`flex h-[54px] w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-100 ${state(k) === false ? "[&>img]:opacity-0" : ""}`}>{Img({ k, w, h, cls: "h-full w-full object-cover" })}</div>
                  <p className="min-w-0 flex-1 text-sm"><span className="font-semibold text-slate-900">{name}</span><span className="block text-slate-600">{state(k) === false ? "Not made for this video" : `${w} × ${h}`}</span></p>
                  {state(k) !== false && <div className="flex w-full gap-2 sm:w-auto"><Button variant="secondary" className="flex-1 px-4" onClick={() => save(k)} aria-label={`Download ${w} by ${h}`}><Download className="h-4 w-4" />Save</Button><CopyButton text={url(k)} label="Copy link" className="flex-1 px-4" /></div>}
                </li>
              ))}
            </ul>
          </div>
          {msg && <p role="alert" className="text-sm text-rose-700">{msg}</p>}
        </>}
      </div>
      <Source>Images load straight from YouTube’s image server, i.ytimg.com. A thumbnail belongs to the video’s owner: ask for permission before you publish it anywhere. This page is not connected to YouTube.</Source>
    </div>
  );
}
