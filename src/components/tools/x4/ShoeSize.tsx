"use client";
import React, { useState } from "react";
import { Input, Segmented, Select } from "@/components/ui/form";
import { nice, num, SHOES, shoeFor, type Shoe } from "@/lib/tools/x4";
import { Source } from "../live/shared";
import { Answer, Err, Facts, Note, Table, td } from "./shared";

type Who = keyof typeof SHOES;
type By = "us" | "uk" | "eu" | "cm" | "in";
const kidUs = (s: string) => s.replace("C", " C").replace("Y", " Y");

export default function ShoeSize() {
  const [who, setWho] = useState<Who>("men"), [by, setBy] = useState<By>("us"), [at, setAt] = useState({ men: 6, women: 6, kids: 17 }), [foot, setFoot] = useState({ cm: "26.5", in: "10.4" });
  const rows = SHOES[who], len = by === "in" ? num(foot.in) * 2.54 : num(foot.cm), measured = by === "cm" || by === "in", r = measured ? shoeFor(rows, len) : rows[Math.min(at[who], rows.length - 1)];
  const us = (x: Shoe) => (who === "kids" ? kidUs(x.us) : x.us), o = who === "men" ? "US women" : "US men", name = { men: "US men", women: "US women", kids: "US kids" }[who];
  const fit = (x: Shoe) => `${nice(x.cm, 1)} cm (${nice(x.cm / 2.54, 1)} in)`;
  const change = (w: Who) => { setWho(w); if (measured) { const c = { men: 26.5, women: 24.5, kids: 20 }[w]; setFoot({ cm: String(c), in: nice(c / 2.54, 1) }); } };
  return (
    <div className="space-y-5">
      <Segmented label="Shoes for" value={who} onChange={change} options={[["men", "Men"], ["women", "Women"], ["kids", "Kids"]]} />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select label="I know" value={by} onChange={setBy} options={[["us", `${name} size`], ["uk", "UK size"], ["eu", "EU size"], ["cm", "Foot length in cm"], ["in", "Foot length in inches"]]} />
        {measured ? <Input label="Foot length, heel to longest toe" type="number" step="any" min={0} suffix={by} value={foot[by]} onChange={(e) => setFoot({ ...foot, [by]: e.target.value })} />
          : <Select label="Size" value={Math.min(at[who], rows.length - 1)} onChange={(i) => setAt({ ...at, [who]: i })} options={rows.map((x, i) => [i, by === "us" ? us(x) : `${x[by]}${rows.filter((y) => y[by] === x[by]).length > 1 ? ` (US ${us(x)})` : ""}`] as const)} />}
      </div>
      {!r ? <Err>{len > 0 ? `This chart covers feet from ${nice(rows[0].cm, 1)} to ${nice(rows[rows.length - 1].cm, 1)} cm for ${who}.` : "Enter your foot length."}</Err> : <>
        <Answer label={measured ? "Suggested size" : "Your size elsewhere"} sub={measured ? `This size is made for a foot up to about ${fit(r)}. If you are between sizes, take the larger one.` : `Fits a foot of about ${fit(r)}.`}>{by === "eu" ? `${name} ${us(r)}` : `EU ${r.eu}`}</Answer>
        <Facts rows={[[name, us(r)], ...(who === "kids" ? (/^\d+m$/.test(r.other) ? [["Usual age", `about ${r.other.slice(0, -1)} months`] as [string, string]] : []) : [[o, r.other] as [string, string]]), ["UK", r.uk], ["EU", r.eu], ["Foot length", fit(r)]]} />
      </>}
      <Table label="Size chart" head={[name, ...(who === "kids" ? [] : [o]), "UK", "EU", "Foot cm", "Foot in"]}>{rows.map((x) => <tr key={x.us} className={x === r ? "bg-emerald-100 font-semibold" : ""}><td className={`${td} font-semibold`}>{us(x)}</td>{who !== "kids" && <td className={td}>{x.other}</td>}<td className={td}>{x.uk}</td><td className={td}>{x.eu}</td><td className={td}>{nice(x.cm, 1)}</td><td className={td}>{nice(x.cm / 2.54, 1)}</td></tr>)}</Table>
      <Note>Brands differ. There is no binding standard, and the same foot can be up to a full size apart between makers. Always check the chart of the brand you are buying. The cm printed on many shoes is the Japanese size, often 0.5 to 1 cm longer than the foot itself. C means child sizes, Y means youth.</Note>
      <Source>Sizes and foot lengths follow Nike’s published footwear charts, read in December 2026. This site is not connected with Nike.</Source>
    </div>
  );
}
