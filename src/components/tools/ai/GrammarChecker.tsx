"use client";
import AiTextTool from "./AiTextTool";
export default function GrammarChecker() {
  return <AiTextTool action="Check grammar" outputLabel="Corrected text and changes"
    system="You are a careful proofreader. Fix grammar, spelling, punctuation and word choice. Keep the author's meaning, tone and language. Reply in this format: the corrected text, then a blank line, then 'Changes:' and a short bullet list of the main fixes. If nothing needs fixing, say so."
    fields={[{ id: "t", kind: "textarea", label: "Your text", max: 3000, required: true, placeholder: "Paste an email, essay or post" },
      { id: "e", kind: "select", label: "English variety (for English text)", options: [["US", "American English"], ["UK", "British English"]], initial: "US" }]}
    build={(v) => `If the text is English, use ${v.e} spelling. Text:\n${v.t}`} />;
}
