"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Banknote, Cake, Calculator, CalendarRange, CaseSensitive, Coins, Crosshair, Dices, GraduationCap, Hash, Keyboard,
  KeyRound, Landmark, Palette, Percent, Receipt, Ruler, Scale, Search, Shuffle, Timer, TrendingUp, Type, Watch, X,
  House, Flame, Tag, ReceiptText, Wallet, Sigma, ChartNoAxesColumn, Divide, RectangleHorizontal, ClipboardList, Target, Footprints,
  Binary, Globe, AlarmClock, Hourglass, CalendarPlus, Clock, Braces, FileCode, Link2, Link as LinkIcon, ListX, AlignLeft,
  MousePointerClick, Zap, Users, Disc3, QrCode,
  AudioWaveform, Baby, BedDouble, Code, CreditCard, Diff, FileDown, GlassWater, Images, ListOrdered, Mic, Monitor, MonitorSmartphone, Mouse, Music, PiggyBank, Radio, Scaling, SquareFunction, Volume2,
  Calendar, CalendarDays, CalendarHeart, CircleHelp, Clock4, Dumbbell, EyeOff, Fingerprint, Fuel, HeartPulse, LetterText, Plug, Regex, Salad, Sheet, Weight, WholeWord,
  Gamepad2, ImagePlus, Languages, ListCollapse, Mail, MessageSquareText, Repeat2, SpellCheck, Youtube,
  Activity, ArrowLeftRight, Bitcoin, BookA, CloudSun, Wind,
  Combine, FileImage, ImageDown, Scissors, Signature, ScanText, Eraser, ScreenShare, MicVocal,
  FileArchive, RotateCw, ListOrdered as ListNumbers, Stamp, ScanQrCode, SlidersHorizontal, FileSpreadsheet,
  type LucideIcon,
} from "lucide-react";
import { fieldClass } from "@/components/ui/form";
import { icons as x1 } from "./x1/icons";
import { icons as x2 } from "./x2/icons";
import { icons as x3 } from "./x3/icons";
import { icons as x4 } from "./x4/icons";
import { icons as x5 } from "./x5/icons";

export type ToolCard = { slug: string; name: string; category: string; description: string };

const ICONS: Record<string, LucideIcon> = {
  "word-counter": Type, "case-converter": CaseSensitive, "percentage-calculator": Percent, "age-calculator": Cake,
  "bmi-calculator": Scale, "loan-calculator": Banknote, "compound-interest-calculator": TrendingUp, "tip-calculator": Receipt,
  "days-between-dates": CalendarRange, "unit-converter": Ruler, "color-converter": Palette, "password-generator": KeyRound,
  "random-number-generator": Hash, "coin-flip": Coins, "dice-roller": Dices, "random-name-picker": Shuffle,
  "online-timer": Timer, stopwatch: Watch, "typing-speed-test": Keyboard, "gpa-calculator": GraduationCap,
  "roman-numeral-converter": Landmark, "free-fire-sensitivity": Crosshair, "math-worksheet-generator": Calculator,
  "mortgage-calculator": House, "calorie-calculator": Flame, "discount-calculator": Tag, "sales-tax-calculator": ReceiptText,
  "salary-calculator": Wallet, "average-calculator": Sigma, "standard-deviation-calculator": ChartNoAxesColumn, "fraction-calculator": Divide,
  "aspect-ratio-calculator": RectangleHorizontal, "grade-calculator": ClipboardList, "final-grade-calculator": Target, "pace-calculator": Footprints,
  "binary-converter": Binary, "time-zone-converter": Globe, "pomodoro-timer": AlarmClock, "countdown-to-date": Hourglass,
  "date-calculator": CalendarPlus, "hours-calculator": Clock, "json-formatter": Braces, "base64-encode-decode": FileCode,
  "url-encode-decode": Link2, "slug-generator": LinkIcon, "remove-duplicate-lines": ListX, "lorem-ipsum-generator": AlignLeft,
  "click-speed-test": MousePointerClick, "reaction-time-test": Zap, "random-team-generator": Users, "spin-the-wheel": Disc3,
  "qr-code-generator": QrCode,
  "scientific-calculator": SquareFunction,
  "body-fat-calculator": Ruler,
  "water-intake-calculator": GlassWater,
  "sleep-calculator": BedDouble,
  "due-date-calculator": Baby,
  "savings-goal-calculator": PiggyBank,
  "profit-margin-calculator": TrendingUp,
  "simple-interest-calculator": Percent,
  "credit-card-payoff-calculator": CreditCard,
  "word-frequency-counter": ListOrdered,
  "text-compare": Diff,
  "html-entity-encoder": Code,
  "mouse-sensitivity-converter": Mouse,
  "image-resizer": Scaling,
  "image-compressor": FileDown,
  "image-converter": Images,
  "keyboard-tester": Keyboard,
  "dead-pixel-test": Monitor,
  "aim-trainer": Crosshair,
  "text-to-speech": Volume2,
  "metronome": Music,
  "tone-generator": AudioWaveform,
  "mic-test": Mic,
  "screen-resolution": MonitorSmartphone,
  "morse-code-translator": Radio,
  "character-counter": LetterText,
  "time-calculator": Timer,
  "military-time-converter": Clock4,
  "unix-timestamp-converter": Calendar,
  "uuid-generator": Fingerprint,
  "hash-generator": Hash,
  "jwt-decoder": KeyRound,
  "regex-tester": Regex,
  "csv-to-json": Sheet,
  "fancy-text-generator": Type,
  "invisible-character": EyeOff,
  "yes-or-no-generator": CircleHelp,
  "week-number": CalendarDays,
  "electricity-cost-calculator": Plug,
  "fuel-cost-calculator": Fuel,
  "unit-price-calculator": Scale,
  "ovulation-calculator": CalendarHeart,
  "macro-calculator": Salad,
  "ideal-weight-calculator": Weight,
  "one-rep-max-calculator": Dumbbell,
  "heart-rate-zone-calculator": HeartPulse,
  "text-to-binary": Binary,
  "number-to-words": WholeWord,
  "ai-image-generator": ImagePlus,
  "paraphrasing-tool": Repeat2,
  "ai-summarizer": ListCollapse,
  "grammar-checker": SpellCheck,
  "ai-translator": Languages,
  "caption-generator": MessageSquareText,
  "game-name-generator": Gamepad2,
  "ai-email-writer": Mail,
  "youtube-title-generator": Youtube,
  "weather-forecast": CloudSun,
  "air-quality-index": Wind,
  "currency-converter": ArrowLeftRight,
  "crypto-prices": Bitcoin,
  "earthquake-tracker": Activity,
  "english-dictionary": BookA,
  "sign-pdf": Signature,
  "merge-pdf": Combine,
  "split-pdf": Scissors,
  "jpg-to-pdf": FileImage,
  "pdf-to-jpg": ImageDown,
  "image-to-text": ScanText,
  "remove-background": Eraser,
  "screen-recorder": ScreenShare,
  "voice-recorder": MicVocal,
  "compress-pdf": FileArchive,
  "rotate-pdf": RotateCw,
  "add-page-numbers-to-pdf": ListNumbers,
  "watermark-pdf": Stamp,
  "qr-code-scanner": ScanQrCode,
  "photo-editor": SlidersHorizontal,
  "invoice-generator": FileSpreadsheet,
};

const ALL_ICONS = { ...ICONS, ...x1, ...x2, ...x3, ...x4, ...x5 };

const Card: React.FC<{ t: ToolCard; big?: boolean }> = ({ t, big }) => {
  const Icon = ALL_ICONS[t.slug] || Calculator;
  return (
    <Link
      href={`/en/tools/${t.slug}/`}
      className={`group flex h-full gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition-colors hover:border-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${big ? "sm:p-6" : ""}`}
    >
      <span className={`grid shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-800 transition-colors group-hover:bg-emerald-700 group-hover:text-white ${big ? "h-14 w-14" : "h-11 w-11"}`}>
        <Icon className={big ? "h-7 w-7" : "h-5 w-5"} aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-slate-500">{t.category}</span>
        <span className={`block font-display font-bold text-slate-900 ${big ? "text-xl" : ""}`}>{t.name}</span>
        <span className={`mt-1 block text-sm leading-relaxed text-slate-600 ${big ? "line-clamp-3" : "line-clamp-2"}`}>{t.description}</span>
      </span>
    </Link>
  );
};

export default function ToolBrowser({ tools, categories, featured }: { tools: ToolCard[]; categories: string[]; featured: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("All");
  const list = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return tools.filter((t) => (cat === "All" || t.category === cat) && words.every((w) => `${t.name} ${t.description} ${t.category}`.toLowerCase().includes(w)));
  }, [tools, q, cat]);
  const browsing = !q && cat === "All";

  return (
    <>
      <div className="sticky top-[4.5rem] z-10 -mx-4 mt-6 bg-[#fafaf9]/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search: loan, timer, password..."
            aria-label="Search tools"
            className={`${fieldClass} pl-11 pr-11 [&::-webkit-search-cancel-button]:appearance-none`}
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:text-slate-900">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div role="group" aria-label="Filter by category" className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
          {["All", ...categories].map((c) => {
            const n = c === "All" ? tools.length : tools.filter((t) => t.category === c).length;
            const on = cat === c;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => setCat(c)}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-semibold transition-colors ${on ? "border-slate-900 bg-slate-900 text-white" : "border-slate-300 bg-white text-slate-800 hover:border-slate-400"}`}
              >
                {c}
                <span className={`tabular-nums ${on ? "text-slate-300" : "text-slate-500"}`}>{n}</span>
              </button>
            );
          })}
        </div>
      </div>

      {browsing && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {featured.map((s) => tools.find((t) => t.slug === s)).filter(Boolean).map((t) => <Card key={t!.slug} t={t!} big />)}
        </div>
      )}

      {list.length ? (
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => <li key={t.slug}><Card t={t} /></li>)}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <p className="font-semibold text-slate-900">No tool matches “{q}”.</p>
          <button type="button" onClick={() => { setQ(""); setCat("All"); }} className="mt-3 min-h-[44px] rounded-lg px-4 text-sm font-semibold text-emerald-800 underline underline-offset-2">
            Show all tools
          </button>
        </div>
      )}
    </>
  );
}
