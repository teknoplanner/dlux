import { gamesA } from "./games-a.ts";
import { gamesB } from "./games-b.ts";
import type { GameCategory, GameMeta } from "./games-types.ts";

// Registry of browser games under /en/games/. Pure data: the sitemap script reads it too.
export type { GameCategory, GameMeta };
export const GAME_CATEGORIES: GameCategory[] = ["Puzzle", "Cards", "Board", "Word", "Brain", "Arcade"];
export const games: GameMeta[] = [...gamesA, ...gamesB];
export const getGame = (slug: string) => games.find((g) => g.slug === slug);
