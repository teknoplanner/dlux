"use client";
import AiTextTool from "./AiTextTool";
const MODES = [["standard", "Standard"], ["fluent", "Fluent"], ["formal", "Formal"], ["simple", "Simple"], ["shorter", "Shorter"], ["creative", "Creative"]] as const;
export default function Paraphraser() {
  return <AiTextTool action="Paraphrase" outputLabel="Paraphrased text"
    system="You paraphrase text. Keep the meaning, facts, names and numbers. Write in the same language as the input. Reply with only the rewritten text, no preface."
    fields={[{ id: "t", kind: "textarea", label: "Text to paraphrase", max: 3000, required: true, placeholder: "Paste a sentence or paragraph" }, { id: "m", kind: "select", label: "Style", options: MODES, initial: "standard" }]}
    build={(v) => `Style: ${v.m}. Text:\n${v.t}`} />;
}
