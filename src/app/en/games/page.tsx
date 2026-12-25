import type { Metadata } from "next";
import GameBrowser from "@/components/games/GameBrowser";
import { developer } from "@/data/apps";
import { games, GAME_CATEGORIES } from "@/data/games";

const url = `${developer.website}/en/games/`;
const description = `Play ${games.length} free browser games: sudoku, bowling, chess, word puzzles, snake and more. No download, no sign-up, and they work on phones and computers.`;

export const metadata: Metadata = {
  title: { absolute: `${games.length} Free Online Games, No Download | D Lucky X` },
  description,
  alternates: { canonical: url },
  openGraph: { title: `${games.length} free online games`, description, url, type: "website", locale: "en_US" },
};

export default function GamesIndex() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Free online games",
    itemListElement: games.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${url}${g.slug}/`, name: g.name })),
  };
  return (
    <div className="bg-[#fafaf9] pt-24 pb-20 sm:pt-28">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">{games.length} games, ready when the page opens</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
          Free puzzles, sports, board games and arcade classics, all with a full screen mode. Nothing to install and no account. Your best scores stay on this device.
        </p>
        <GameBrowser
          games={games.map(({ slug, name, category, short, tags }) => ({ slug, name, category, short, tags }))}
          categories={GAME_CATEGORIES}
          featured={["sudoku", "bowling", "block-puzzle", "chess", "fruit-merge", "word-guess", "eight-ball-pool", "snake"]}
        />
      </div>
    </div>
  );
}
