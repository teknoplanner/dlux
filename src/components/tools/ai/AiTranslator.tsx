"use client";
import AiTextTool from "./AiTextTool";
import { LANGS } from "./langs";
export default function AiTranslator() {
  return <AiTextTool action="Translate" outputLabel="Translation"
    system="You are a professional translator. Translate naturally, keeping meaning, tone, names and formatting. Reply with only the translation."
    fields={[{ id: "t", kind: "textarea", label: "Text", max: 3000, required: true, placeholder: "Any language is detected automatically" },
      { id: "l", kind: "select", label: "Translate to", options: LANGS, initial: "English" },
      { id: "s", kind: "select", label: "Tone", options: [["natural", "Natural"], ["formal", "Formal"], ["casual", "Casual"]], initial: "natural" }]}
    build={(v) => `Translate into ${v.l} with a ${v.s} tone:\n${v.t}`} />;
}
