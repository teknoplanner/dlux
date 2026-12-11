// Helpers for the live-data tools. All APIs used here are free, keyless and allow browser (CORS) calls.

export async function getJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const r = await fetch(url, { signal });
  if (r.status === 429) throw new Error("The free data service is busy right now. Wait a minute and try again.");
  if (!r.ok) throw new Error(`The data service answered with an error (${r.status}). Try again shortly.`);
  return r.json() as Promise<T>;
}

export const friendly = (e: unknown) =>
  (e as Error).message === "Failed to fetch" ? "Could not reach the data service. Check your connection and try again." : (e as Error).message;

export type Sky = "clear" | "partly" | "cloudy" | "fog" | "drizzle" | "rain" | "snow" | "storm";
// WMO weather codes as returned by Open-Meteo.
export function wmo(code: number): [string, Sky] {
  if (code === 0) return ["Clear sky", "clear"];
  if (code === 1) return ["Mainly clear", "clear"];
  if (code === 2) return ["Partly cloudy", "partly"];
  if (code === 3) return ["Overcast", "cloudy"];
  if (code === 45 || code === 48) return ["Fog", "fog"];
  if (code >= 51 && code <= 57) return ["Drizzle", "drizzle"];
  if (code >= 61 && code <= 67) return [code === 65 ? "Heavy rain" : code === 61 ? "Light rain" : "Rain", "rain"];
  if (code >= 71 && code <= 77) return ["Snow", "snow"];
  if (code >= 80 && code <= 82) return [code === 82 ? "Violent showers" : "Rain showers", "rain"];
  if (code === 85 || code === 86) return ["Snow showers", "snow"];
  if (code >= 95) return [code === 95 ? "Thunderstorm" : "Thunderstorm with hail", "storm"];
  return ["Unknown", "cloudy"];
}

// US EPA AQI bands.
export const AQI_BANDS = [
  { max: 50, label: "Good", bar: "bg-emerald-500", stroke: "stroke-emerald-500", text: "text-emerald-800", advice: "Air quality is fine. A good day to be outside." },
  { max: 100, label: "Moderate", bar: "bg-yellow-400", stroke: "stroke-yellow-400", text: "text-yellow-800", advice: "Acceptable. People who are unusually sensitive should take it easier outdoors." },
  { max: 150, label: "Unhealthy for sensitive groups", bar: "bg-orange-500", stroke: "stroke-orange-500", text: "text-orange-800", advice: "Children, older adults and people with asthma or heart problems should cut long outdoor effort." },
  { max: 200, label: "Unhealthy", bar: "bg-red-600", stroke: "stroke-red-600", text: "text-red-800", advice: "Everyone should reduce long or heavy outdoor effort. Consider a mask outdoors." },
  { max: 300, label: "Very unhealthy", bar: "bg-purple-700", stroke: "stroke-purple-700", text: "text-purple-800", advice: "Avoid outdoor exercise. Keep windows closed and use an air purifier if you have one." },
  { max: Infinity, label: "Hazardous", bar: "bg-rose-900", stroke: "stroke-rose-900", text: "text-rose-900", advice: "Health warning. Stay indoors and keep activity low." },
] as const;
export const aqiBand = (aqi: number) => AQI_BANDS.find((b) => aqi <= b.max)!;

export const convert = (amount: number, from: string, to: string, rates: Record<string, number>) =>
  rates[from] && rates[to] ? (amount / rates[from]) * rates[to] : NaN;

export function timeAgo(ms: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - ms) / 1000));
  if (s < 60) return `${s} s ago`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 48 ? `${h} h ago` : `${Math.round(h / 24)} days ago`;
}

// Great-circle distance in km.
export function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export const magBand = (m: number) =>
  m >= 7 ? "bg-red-700 text-white" : m >= 6 ? "bg-red-500 text-white" : m >= 5 ? "bg-orange-500 text-white" : m >= 4 ? "bg-amber-300 text-amber-950" : "bg-slate-200 text-slate-800";
