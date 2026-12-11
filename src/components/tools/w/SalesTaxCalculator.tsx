"use client";
import React, { useState } from "react";
import { Input, Segmented, Stat } from "@/components/ui/form";
import { addTax, removeTax } from "@/lib/tools/calc2";
import { money } from "@/lib/tools/client";

export default function SalesTaxCalculator() {
  const [amount, setAmount] = useState("100"), [rate, setRate] = useState("8.25"), [mode, setMode] = useState<"add" | "remove">("add");
  const r = (mode === "add" ? addTax : removeTax)(Number(amount) || 0, Number(rate) || 0);
  return (
    <div className="space-y-5">
      <Segmented label="I have the price" value={mode} onChange={setMode} options={[["add", "Before tax (add tax)"], ["remove", "Including tax (remove tax)"]]} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={mode === "add" ? "Price before tax" : "Price including tax"} type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
        <Input label="Tax rate" type="number" suffix="%" value={rate} onChange={(e) => setRate(e.target.value)} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={mode === "add" ? "Total with tax" : "Price before tax"} value={money(mode === "add" ? r.gross : r.net)} strong />
        <Stat label="Tax" value={money(r.tax)} />
        <Stat label={mode === "add" ? "Price before tax" : "Total with tax"} value={money(mode === "add" ? r.net : r.gross)} />
      </div>
    </div>
  );
}
