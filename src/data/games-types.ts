export type GameCategory = "Puzzle" | "Sports" | "Board" | "Word" | "Brain" | "Arcade";

export interface GameMeta {
  slug: string;
  name: string;
  category: GameCategory;
  title: string; // <title>, at most 62 characters before the site suffix
  description: string; // meta description, 110-170 characters
  short: string; // one line under the name on the game list, at most 60 characters
  tags: string[]; // 3-6 lower-case search terms people type for this game
  how: string[]; // rules, 3-5 short steps
  controls: [string, string][]; // [input, what it does]
  tips: { heading: string; body: string[] }; // 2 paragraphs of real strategy
  faq: [string, string][]; // 2-3 questions specific to this game
  app?: string; // slug in apps.ts when a related app fits
}
