// Client for the free Pollinations.ai API (no key, CORS open). Limits are per visitor IP:
// about one text reply and one image every 45 seconds, plus a daily cap.
const TEXT_URL = "https://text.pollinations.ai/openai";
export const COOLDOWN_S = 45;

export class AiLimitError extends Error {
  constructor(public retryAfter: number) { super("limit"); }
}

const KEY = (kind: string) => `ai-last-${kind}`;
export function secondsLeft(kind: "text" | "image") {
  if (typeof localStorage === "undefined") return 0;
  const last = Number(localStorage.getItem(KEY(kind)) || 0);
  return Math.max(0, Math.ceil(COOLDOWN_S - (Date.now() - last) / 1000));
}
export const markUsed = (kind: "text" | "image") => localStorage.setItem(KEY(kind), String(Date.now()));

function retryFrom(res: Response, body: string) {
  const h = Number(res.headers.get("retry-after"));
  if (h > 0) return h;
  const m = /retry after (\d+)\s*s/i.exec(body);
  return m ? Number(m[1]) : COOLDOWN_S;
}

export async function aiText(system: string, user: string, signal?: AbortSignal) {
  markUsed("text");
  const res = await fetch(TEXT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "openai", messages: [{ role: "system", content: system }, { role: "user", content: user }] }),
    signal,
  });
  const body = await res.text();
  if (res.status === 402 || res.status === 429) throw new AiLimitError(retryFrom(res, body));
  if (!res.ok) throw new Error(`The AI service answered ${res.status}. Please try again in a minute.`);
  let out = body;
  try { out = JSON.parse(body).choices?.[0]?.message?.content ?? body; } catch { /* plain text reply */ }
  return String(out).trim();
}

export function aiImageUrl(prompt: string, o: { width: number; height: number; seed: number }) {
  const q = new URLSearchParams({ width: String(o.width), height: String(o.height), seed: String(o.seed), safe: "true", nologo: "true" });
  return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?${q}`;
}

// Fetch (rather than <img src>) so a rate limit comes back as 402 instead of a "limit reached" picture.
export async function aiImage(prompt: string, o: { width: number; height: number; seed: number }, signal?: AbortSignal) {
  markUsed("image");
  const res = await fetch(aiImageUrl(prompt, o), { signal, headers: { Accept: "application/json, */*;q=0.1" } });
  if (res.status === 402 || res.status === 429) throw new AiLimitError(retryFrom(res, await res.text()));
  const type = res.headers.get("content-type") || "";
  if (!res.ok || !type.startsWith("image/")) throw new Error("The image could not be created. The free service may be busy or your daily limit is used up. Try again later.");
  return res.blob();
}
