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
  "mortgage-calculator": dynamic(() => import("./w/MortgageCalculator")),
  "calorie-calculator": dynamic(() => import("./w/CalorieCalculator")),
  "discount-calculator": dynamic(() => import("./w/DiscountCalculator")),
  "sales-tax-calculator": dynamic(() => import("./w/SalesTaxCalculator")),
  "salary-calculator": dynamic(() => import("./w/SalaryCalculator")),
  "average-calculator": dynamic(() => import("./w/AverageCalculator")),
  "standard-deviation-calculator": dynamic(() => import("./w/StandardDeviation")),
  "fraction-calculator": dynamic(() => import("./w/FractionCalculator")),
  "aspect-ratio-calculator": dynamic(() => import("./w/AspectRatio")),
  "grade-calculator": dynamic(() => import("./w/GradeCalculator")),
  "final-grade-calculator": dynamic(() => import("./w/FinalGrade")),
  "pace-calculator": dynamic(() => import("./w/PaceCalculator")),
  "binary-converter": dynamic(() => import("./w/NumberBase")),
  "time-zone-converter": dynamic(() => import("./w/TimeZoneConverter")),
  "pomodoro-timer": dynamic(() => import("./w/PomodoroTimer")),
  "countdown-to-date": dynamic(() => import("./w/CountdownToDate")),
  "date-calculator": dynamic(() => import("./w/DateCalculator")),
  "hours-calculator": dynamic(() => import("./w/HoursCalculator")),
  "json-formatter": dynamic(() => import("./w/JsonFormatter")),
  "base64-encode-decode": dynamic(() => import("./w/Base64Tool")),
  "url-encode-decode": dynamic(() => import("./w/UrlEncoder")),
  "slug-generator": dynamic(() => import("./w/SlugGenerator")),
  "remove-duplicate-lines": dynamic(() => import("./w/DuplicateLines")),
  "lorem-ipsum-generator": dynamic(() => import("./w/LoremIpsum")),
  "click-speed-test": dynamic(() => import("./w/ClickSpeedTest")),
  "reaction-time-test": dynamic(() => import("./w/ReactionTime")),
  "random-team-generator": dynamic(() => import("./w/TeamGenerator")),
  "spin-the-wheel": dynamic(() => import("./w/SpinWheel")),
  "qr-code-generator": dynamic(() => import("./w/QrCodeGenerator")),
};

export const toolSlugsWithWidget = Object.keys(W);

export function ToolWidget({ slug }: { slug: string }) {
  const C = W[slug];
  return C ? <C /> : null;
}
