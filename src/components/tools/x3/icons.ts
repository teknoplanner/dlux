import { ArrowDownWideNarrow, Banknote, BrickWall, CalendarRange, Car, ChartNoAxesCombined, ChartPie, Grid3x3, Handshake, House, Landmark, Laptop, PaintRoller, ReceiptText, Ruler, Scale, Tags, TrendingUp, Users, Wallet } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  "retirement-calculator": Landmark,
  "investment-calculator": TrendingUp,
  "inflation-calculator": Banknote,
  "auto-loan-calculator": Car,
  "amortization-schedule": CalendarRange,
  "rent-vs-buy-calculator": House,
  "debt-payoff-calculator": ArrowDownWideNarrow,
  "roi-calculator": ChartNoAxesCombined,
  "break-even-calculator": Scale,
  "vat-calculator": ReceiptText,
  "markup-calculator": Tags,
  "budget-planner": ChartPie,
  "net-worth-calculator": Wallet,
  "commission-calculator": Handshake,
  "freelance-rate-calculator": Laptop,
  "split-bill-calculator": Users,
  "concrete-calculator": BrickWall,
  "paint-calculator": PaintRoller,
  "tile-calculator": Grid3x3,
  "square-footage-calculator": Ruler,
};
