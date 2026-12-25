import { Atom, Baby, Box, ChartSpline, Circle, CookingPot, Divide, FlaskConical, Footprints, GitFork, Grid3x3, Ratio, Ruler, Shapes, Shuffle, SquareFunction, Superscript, Table2, Triangle, Sigma, type LucideIcon } from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  "graphing-calculator": ChartSpline, "quadratic-equation-solver": SquareFunction, "triangle-calculator": Triangle, "circle-calculator": Circle, "volume-calculator": Box,
  "gcf-lcm-calculator": Shapes, "prime-factorization": GitFork, "ratio-calculator": Ratio, "matrix-calculator": Grid3x3, "permutation-combination-calculator": Shuffle,
  "long-division-calculator": Divide, "scientific-notation-converter": Superscript, "significant-figures-calculator": Sigma, "periodic-table": Atom, "molar-mass-calculator": FlaskConical,
  "multiplication-table": Table2, "pregnancy-calculator": Baby, "steps-to-miles-calculator": Footprints, "cooking-converter": CookingPot, "shoe-size-converter": Ruler,
};
