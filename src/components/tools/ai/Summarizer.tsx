"use client";
import AiTextTool from "./AiTextTool";
export default function Summarizer() {
  return <AiTextTool action="Summarize" outputLabel="Summary"
    system="You summarize text accurately. Never add facts that are not in the text. Write in the same language as the input. Reply with only the summary."
    fields={[{ id: "t", kind: "textarea", label: "Text to summarize", rows: 9, max: 4000, required: true, placeholder: "Paste an article, report or notes" },
      { id: "f", kind: "select", label: "Format", options: [["bullets", "Key points (bullets)"], ["paragraph", "Short paragraph"], ["tldr", "One sentence (TL;DR)"]], initial: "bullets" }]}
    build={(v) => `Format: ${v.f === "bullets" ? "3 to 7 bullet points starting with '- '" : v.f === "tldr" ? "one sentence" : "one paragraph of 3 to 5 sentences"}. Text:\n${v.t}`} />;
}
