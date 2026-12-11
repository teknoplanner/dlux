"use client";
import AiTextTool from "./AiTextTool";
import { LANGS } from "./langs";
export default function CaptionGenerator() {
  return <AiTextTool action="Write captions" outputLabel="Captions"
    system="You write social media captions. Give 5 different numbered captions, each with 5 to 10 relevant hashtags on the line below it. Use emoji sparingly. No preface."
    fields={[{ id: "t", kind: "textarea", label: "What is the post about?", rows: 3, max: 600, required: true, placeholder: "Sunset coffee at a beach cafe in Bali" },
      { id: "p", kind: "select", label: "Platform", options: [["Instagram", "Instagram"], ["TikTok", "TikTok"], ["Facebook", "Facebook"], ["LinkedIn", "LinkedIn"], ["X (Twitter), under 280 characters", "X / Twitter"]], initial: "Instagram" },
      { id: "m", kind: "select", label: "Mood", options: [["fun", "Fun"], ["aesthetic and calm", "Aesthetic"], ["inspiring", "Inspiring"], ["professional", "Professional"], ["salesy, with a call to action", "Selling a product"]], initial: "fun" },
      { id: "l", kind: "select", label: "Language", options: LANGS, initial: "English" }]}
    build={(v) => `Platform: ${v.p}. Mood: ${v.m}. Language: ${v.l}. Post: ${v.t}`} />;
}
