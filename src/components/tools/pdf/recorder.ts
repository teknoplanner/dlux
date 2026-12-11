// Shared MediaRecorder helpers for the screen and voice recorders.
export function pickMime(kind: "video" | "audio") {
  const list = kind === "video"
    ? ["video/mp4;codecs=avc1", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"]
    : ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"];
  return list.find((m) => typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(m)) ?? "";
}
export const extFor = (mime: string) => (mime.includes("mp4") ? (mime.startsWith("audio") ? "m4a" : "mp4") : mime.includes("ogg") ? "ogg" : "webm");
export const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
export const stamp = () => new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
