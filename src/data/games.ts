import { gamesA } from "./games-a.ts";
import { gamesB } from "./games-b.ts";
import { gamesC } from "./games-c.ts";
import type { GameCategory, GameMeta } from "./games-types.ts";

// Registry of browser games under /en/games/. Pure data: the sitemap script reads it too.
export type { GameCategory, GameMeta };
export const GAME_CATEGORIES: GameCategory[] = ["Puzzle", "Sports", "Arcade", "Board", "Word", "Brain"];
export const games: GameMeta[] = [...gamesA, ...gamesB, ...gamesC];
export const getGame = (slug: string) => games.find((g) => g.slug === slug);
