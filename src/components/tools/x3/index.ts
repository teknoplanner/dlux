import dynamic from "next/dynamic";
import type React from "react";

export const widgets: Record<string, React.ComponentType> = {
  "retirement-calculator": dynamic(() => import("./Retirement")),
  "investment-calculator": dynamic(() => import("./Investment")),
  "inflation-calculator": dynamic(() => import("./Inflation")),
  "auto-loan-calculator": dynamic(() => import("./AutoLoan")),
  "amortization-schedule": dynamic(() => import("./Amortization")),
  "rent-vs-buy-calculator": dynamic(() => import("./RentVsBuy")),
  "debt-payoff-calculator": dynamic(() => import("./DebtPayoff")),
  "roi-calculator": dynamic(() => import("./Roi")),
  "break-even-calculator": dynamic(() => import("./BreakEven")),
  "vat-calculator": dynamic(() => import("./Vat")),
  "markup-calculator": dynamic(() => import("./Markup")),
  "budget-planner": dynamic(() => import("./Budget")),
  "net-worth-calculator": dynamic(() => import("./NetWorth")),
  "commission-calculator": dynamic(() => import("./Commission")),
  "freelance-rate-calculator": dynamic(() => import("./FreelanceRate")),
  "split-bill-calculator": dynamic(() => import("./SplitBill")),
  "concrete-calculator": dynamic(() => import("./Concrete")),
  "paint-calculator": dynamic(() => import("./Paint")),
  "tile-calculator": dynamic(() => import("./Tile")),
  "square-footage-calculator": dynamic(() => import("./SquareFootage")),
};
