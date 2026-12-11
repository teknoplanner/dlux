"use client";
import React, { useState } from "react";
import { Input, Select, Button, Stat } from "@/components/ui/form";
import { GRADE_POINTS, gpa } from "@/lib/tools/calc";
import { X } from "lucide-react";

const GRADES = Object.keys(GRADE_POINTS).map((g) => [g, `${g} (${GRADE_POINTS[g].toFixed(1)})`] as const);
type Row = { id: number; name: string; grade: string; credits: string };

export default function GpaCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { id: 1, name: "Biology", grade: "A", credits: "4" },
    { id: 2, name: "History", grade: "B+", credits: "3" },
    { id: 3, name: "Algebra", grade: "A-", credits: "3" },
  ]);
  const set = (id: number, k: keyof Row, v: string) => setRows((r) => r.map((x) => (x.id === id ? { ...x, [k]: v } : x)));
  const g = gpa(rows.map((r) => ({ grade: r.grade, credits: Number(r.credits) })));
  const credits = rows.reduce((s, r) => s + (Number(r.credits) > 0 ? Number(r.credits) : 0), 0);
  return (
    <div className="space-y-4">
      {rows.map((r, i) => (
        <div key={r.id} className="grid grid-cols-[1fr_auto] gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[2fr_1.3fr_1fr_auto] sm:items-end sm:border-0 sm:p-0">
          <Input label={i === 0 ? "Course" : undefined} aria-label="Course" value={r.name} onChange={(e) => set(r.id, "name", e.target.value)} placeholder={`Course ${i + 1}`} className="col-span-2 sm:col-span-1" />
          <Select label={i === 0 ? "Grade" : undefined} value={r.grade} onChange={(v) => set(r.id, "grade", v)} options={GRADES} />
          <Input label={i === 0 ? "Credits" : undefined} aria-label="Credits" type="number" value={r.credits} onChange={(e) => set(r.id, "credits", e.target.value)} />
          <button type="button" aria-label={`Remove ${r.name || `course ${i + 1}`}`} onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))} className="col-start-2 row-start-1 flex h-[46px] w-[46px] items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 sm:col-start-auto sm:row-start-auto">
            <X className="h-5 w-5" />
          </button>
        </div>
      ))}
      <Button variant="secondary" onClick={() => setRows((r) => [...r, { id: Date.now(), name: "", grade: "A", credits: "3" }])}>Add course</Button>
      <div className="grid gap-3 sm:grid-cols-2">
        <Stat label="GPA" value={credits ? g.toFixed(2) : "–"} strong />
        <Stat label="Total credits" value={credits} />
      </div>
    </div>
  );
}
