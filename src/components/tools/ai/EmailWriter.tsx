"use client";
import AiTextTool from "./AiTextTool";
import { LANGS } from "./langs";
export default function EmailWriter() {
  return <AiTextTool action="Write email" outputLabel="Email"
    system="You write clear, polite emails. Start with 'Subject:' on the first line, then the email. Keep it concise. Use [placeholders] for any names, dates or details you were not given; never invent them."
    fields={[{ id: "t", kind: "textarea", label: "What should the email say?", rows: 4, max: 1200, required: true, placeholder: "Ask my manager for Friday off because of a family event, offer to finish the report Thursday" },
      { id: "to", kind: "input", label: "Who is it to?", hint: "optional", placeholder: "My manager, a client, a teacher…", max: 80 },
      { id: "tone", kind: "select", label: "Tone", options: [["professional", "Professional"], ["friendly", "Friendly"], ["formal", "Very formal"], ["firm but polite", "Firm"], ["apologetic", "Apologetic"]], initial: "professional" },
      { id: "l", kind: "select", label: "Language", options: LANGS, initial: "English" }]}
    build={(v) => `Language: ${v.l}. Tone: ${v.tone}.${v.to ? ` Recipient: ${v.to}.` : ""} Content: ${v.t}`} />;
}
