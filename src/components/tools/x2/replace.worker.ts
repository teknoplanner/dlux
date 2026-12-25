import { findReplace, type FindOpts } from "../../../lib/tools/x2";

self.onmessage = (e: MessageEvent<{ text: string; find: string; rep: string; opts: FindOpts }>) => {
  const { text, find, rep, opts } = e.data;
  try { self.postMessage(findReplace(text, find, rep, opts)); } catch (err) { self.postMessage({ error: (err as Error).message }); }
};
