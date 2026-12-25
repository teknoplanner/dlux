import type { GameDef } from "./engine";

type Pack = Promise<{ games: Record<string, GameDef> }>;
const packs: [() => Pack, string][] = [
  [() => import("./packs/numbers"), "sudoku kakuro math-cages skyscrapers binary-puzzle 2048 sliding-puzzle minesweeper nonogram lights-out"],
  [() => import("./packs/paths"), "queens tents-and-trees loop-puzzle bridges connect-the-dots pipes box-pusher unblock-car maze water-sort tower-of-hanoi peg-solitaire jigsaw"],
  [() => import("./packs/tiles"), "code-breaker block-puzzle match-3 color-flood block-drop bubble-shooter fruit-merge"],
  [() => import("./packs/cards"), "klondike-solitaire freecell spider-solitaire pyramid-solitaire tripeaks-solitaire blackjack crazy-eights higher-or-lower mahjong-solitaire"],
  [() => import("./packs/boards"), "chess checkers reversi four-in-a-row tic-tac-toe gomoku mancala backgammon ludo snakes-and-ladders dots-and-boxes sea-battle five-dice dominoes"],
  [() => import("./packs/wordgames"), "word-guess hangman word-search word-scramble letter-hive word-grid cryptogram mini-crossword word-ladder word-groups word-rain"],
  [() => import("./packs/brain"), "memory-match color-sequence number-memory schulte-table color-word-test math-sprint make-24 reaction-test aim-trainer clicks-per-second capital-cities-quiz"],
  [() => import("./packs/arcade"), "snake brick-breaker table-tennis space-rocks alien-rows dot-maze flappy-flight desert-runner sky-hop stack-tower road-crossing light-trails"],
  [() => import("./packs/arcade2"), "fruit-slice whack-a-mole piano-tiles penalty-shootout basketball-shots mini-golf eight-ball-pool"],
  [() => import("./packs/arcade3"), "knife-throw color-gate cave-copter tower-defense lane-racer bakery-clicker"],
];

export async function loadGame(slug: string): Promise<GameDef> {
  const p = packs.find(([, s]) => s.split(" ").includes(slug));
  const def = p && (await p[0]()).games[slug];
  if (!def) throw new Error(`Unknown game ${slug}`);
  return def;
}
