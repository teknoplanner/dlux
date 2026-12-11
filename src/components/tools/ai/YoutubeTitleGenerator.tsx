"use client";
import AiTextTool from "./AiTextTool";
import { LANGS } from "./langs";
export default function YoutubeTitleGenerator() {
  return <AiTextTool action="Generate" outputLabel="Titles, description and tags"
    system="You are a YouTube SEO assistant. Reply with: 'Titles:' and 10 numbered titles under 70 characters each, no clickbait lies; then 'Description:' with a 120 to 180 word description whose first two lines hook the viewer and include the main keyword; then 'Tags:' with 15 comma-separated tags."
    fields={[{ id: "t", kind: "textarea", label: "What is the video about?", rows: 3, max: 800, required: true, placeholder: "Beginner guide to Free Fire sensitivity settings for low-end phones" },
      { id: "k", kind: "input", label: "Main keyword", hint: "optional", placeholder: "free fire sensitivity", max: 60 },
      { id: "f", kind: "select", label: "Format", options: [["long video", "Long video"], ["YouTube Short", "Short"]], initial: "long video" },
      { id: "l", kind: "select", label: "Language", options: LANGS, initial: "English" }]}
    build={(v) => `Language: ${v.l}. Format: ${v.f}.${v.k ? ` Main keyword: ${v.k}.` : ""} Video: ${v.t}`} />;
}
