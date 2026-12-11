"use client";
import AiTextTool from "./AiTextTool";
export default function GameNameGenerator() {
  return <AiTextTool action="Generate names" outputLabel="Name ideas"
    system="You invent gamer names. Give 15 original names as a numbered list, one per line, no explanations. Respect the length limit. Avoid offensive words and real brand names. If asked for symbols, decorate with Unicode symbols such as ꧁ ꧂ 乂 ツ ✿ 么 ⚡ that games usually accept."
    fields={[{ id: "g", kind: "select", label: "Game", options: [["Free Fire (max 12 characters)", "Free Fire"], ["Mobile Legends (max 14 characters)", "Mobile Legends"], ["PUBG Mobile (max 14 characters)", "PUBG Mobile"], ["Call of Duty Mobile (max 20 characters)", "Call of Duty Mobile"], ["Roblox (letters, digits and one underscore, 3 to 20 characters)", "Roblox"], ["Valorant (max 16 characters)", "Valorant"], ["any game (max 16 characters)", "Other game"]], initial: "Free Fire (max 12 characters)" },
      { id: "s", kind: "select", label: "Style", options: [["cool and aggressive", "Cool"], ["cute", "Cute"], ["funny", "Funny"], ["dark and mysterious", "Dark"], ["royal and elegant", "Royal"]], initial: "cool and aggressive" },
      { id: "x", kind: "select", label: "Symbols", options: [["with decorative symbols", "With symbols"], ["plain letters and digits only", "Plain"]], initial: "with decorative symbols" },
      { id: "k", kind: "input", label: "Include a word", hint: "optional", placeholder: "your nickname or a word you like", max: 20 }]}
    build={(v) => `Game: ${v.g}. Style: ${v.s}, ${v.x}.${v.k ? ` Include or play on the word "${v.k}".` : ""}`} />;
}
