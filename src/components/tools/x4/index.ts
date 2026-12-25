import dynamic from "next/dynamic";
import type React from "react";

export const widgets: Record<string, React.ComponentType> = {
  "graphing-calculator": dynamic(() => import("./GraphingCalculator")),
  "quadratic-equation-solver": dynamic(() => import("./QuadraticSolver")),
  "triangle-calculator": dynamic(() => import("./TriangleCalculator")),
  "circle-calculator": dynamic(() => import("./CircleCalculator")),
  "volume-calculator": dynamic(() => import("./VolumeCalculator")),
  "gcf-lcm-calculator": dynamic(() => import("./GcfLcm")),
  "prime-factorization": dynamic(() => import("./PrimeFactorization")),
  "ratio-calculator": dynamic(() => import("./RatioCalculator")),
  "matrix-calculator": dynamic(() => import("./MatrixCalculator")),
  "permutation-combination-calculator": dynamic(() => import("./PermComb")),
  "long-division-calculator": dynamic(() => import("./LongDivision")),
  "scientific-notation-converter": dynamic(() => import("./ScientificNotation")),
  "significant-figures-calculator": dynamic(() => import("./SignificantFigures")),
  "periodic-table": dynamic(() => import("./PeriodicTable")),
  "molar-mass-calculator": dynamic(() => import("./MolarMass")),
  "multiplication-table": dynamic(() => import("./MultiplicationTable")),
  "pregnancy-calculator": dynamic(() => import("./PregnancyCalculator")),
  "steps-to-miles-calculator": dynamic(() => import("./StepsToMiles")),
  "cooking-converter": dynamic(() => import("./CookingConverter")),
  "shoe-size-converter": dynamic(() => import("./ShoeSize")),
};
