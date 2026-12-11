"use client";
import dynamic from "next/dynamic";
import React from "react";

// One chunk per tool so a page only loads the code for its own widget.
const W: Record<string, React.ComponentType> = {
  "word-counter": dynamic(() => import("./w/WordCounter")),
  "case-converter": dynamic(() => import("./w/CaseConverter")),
  "percentage-calculator": dynamic(() => import("./w/PercentageCalculator")),
  "age-calculator": dynamic(() => import("./w/AgeCalculator")),
  "bmi-calculator": dynamic(() => import("./w/BmiCalculator")),
  "loan-calculator": dynamic(() => import("./w/LoanCalculator")),
  "compound-interest-calculator": dynamic(() => import("./w/CompoundInterest")),
  "tip-calculator": dynamic(() => import("./w/TipCalculator")),
  "days-between-dates": dynamic(() => import("./w/DaysBetween")),
  "unit-converter": dynamic(() => import("./w/UnitConverter")),
  "color-converter": dynamic(() => import("./w/ColorConverter")),
  "password-generator": dynamic(() => import("./w/PasswordGenerator")),
  "random-number-generator": dynamic(() => import("./w/RandomNumber")),
  "coin-flip": dynamic(() => import("./w/CoinFlip")),
  "dice-roller": dynamic(() => import("./w/DiceRoller")),
  "random-name-picker": dynamic(() => import("./w/NamePicker")),
  "online-timer": dynamic(() => import("./w/OnlineTimer")),
  stopwatch: dynamic(() => import("./w/Stopwatch")),
  "typing-speed-test": dynamic(() => import("./w/TypingTest")),
  "gpa-calculator": dynamic(() => import("./w/GpaCalculator")),
  "roman-numeral-converter": dynamic(() => import("./w/RomanNumerals")),
  "free-fire-sensitivity": dynamic(() => import("./w/FreeFireSensitivity")),
};

export const toolSlugsWithWidget = Object.keys(W);

export function ToolWidget({ slug }: { slug: string }) {
  const C = W[slug];
  return C ? <C /> : null;
}
