"use client";
import React, { useState } from "react";
import { Droplets, Sunrise, Sunset, Wind } from "lucide-react";
import { Segmented } from "@/components/ui/form";
import { getJSON, wmo } from "@/lib/tools/live";
import { Fade, LiveError, PlacePicker, Skeleton, SkyIcon, Source, usePlace, useLive } from "./shared";

type W = {
  current: { time: string; temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number; precipitation: number };
  hourly: { time: string[]; temperature_2m: number[]; precipitation_probability: number[]; weather_code: number[]; is_day: number[] };
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[]; sunrise: string[]; sunset: string[]; uv_index_max: number[] };
};
const hhmm = (iso: string) => iso.slice(11, 16);

export default function WeatherForecast() {
  const [place, pick] = usePlace();
  const [unit, setUnit] = useState<"celsius" | "fahrenheit">("celsius");
  const wind = unit === "celsius" ? "kmh" : "mph";
  const { data, err, loading, reload } = useLive<W>(place && ((s) => getJSON<W>(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&timezone=auto&forecast_days=7&temperature_unit=${unit}&wind_speed_unit=${wind}` +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day,precipitation" +
    "&hourly=temperature_2m,precipitation_probability,weather_code,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max", s)), `${place?.lat},${place?.lon},${unit}`);

  const d = data, deg = "°";
  const start = d ? Math.max(0, d.hourly.time.findIndex((t) => t >= d.current.time.slice(0, 13))) : 0;
  const lo = d ? Math.min(...d.daily.temperature_2m_min) : 0, hi = d ? Math.max(...d.daily.temperature_2m_max) : 1;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start">
        <PlacePicker place={place} onPick={pick} />
        <Segmented value={unit} onChange={setUnit} options={[["celsius", "°C"], ["fahrenheit", "°F"]]} />
      </div>
      <div aria-live="polite" className="space-y-5">
        {err && <LiveError msg={err} retry={reload} />}
        {!d && loading && <><Skeleton className="h-40" /><Skeleton className="h-28" /><Skeleton className="h-64" /></>}
        {d && (
          <Fade key={`${place?.lat}${unit}`} className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
            <section className="rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm text-slate-300">Now, {hhmm(d.current.time)} local time</p>
                  <p className="font-display text-6xl font-bold tabular-nums leading-none sm:text-7xl">{Math.round(d.current.temperature_2m)}{deg}</p>
                  <p className="mt-2 text-lg font-semibold">{wmo(d.current.weather_code)[0]}</p>
                  <p className="text-sm text-slate-300">Feels like {Math.round(d.current.apparent_temperature)}{deg}</p>
                </div>
                <SkyIcon sky={wmo(d.current.weather_code)[1]} night={!d.current.is_day} className="h-20 w-20 shrink-0 text-emerald-300 sm:h-24 sm:w-24" />
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                {[
                  [Droplets, "Humidity", `${d.current.relative_humidity_2m}%`],
                  [Wind, "Wind", `${Math.round(d.current.wind_speed_10m)} ${wind === "kmh" ? "km/h" : "mph"}`],
                  [Sunrise, "Sunrise", hhmm(d.daily.sunrise[0])],
                  [Sunset, "Sunset", hhmm(d.daily.sunset[0])],
                ].map(([I, k, v]) => {
                  const Icon = I as typeof Wind;
                  return (
                    <div key={k as string} className="rounded-xl bg-white/10 px-3 py-2.5">
                      <dt className="flex items-center gap-1.5 text-slate-300"><Icon className="h-4 w-4" aria-hidden />{k as string}</dt>
                      <dd className="mt-0.5 font-semibold tabular-nums">{v as string}</dd>
                    </div>
                  );
                })}
              </dl>
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-slate-900">Next 24 hours</h3>
              <div className="-mx-1 overflow-x-auto pb-2">
                <ol className="flex min-w-max gap-2 px-1">
                  {d.hourly.time.slice(start, start + 24).map((t, i) => {
                    const j = start + i;
                    return (
                      <li key={t} className="flex w-16 flex-col items-center gap-1 rounded-xl border border-slate-200 bg-white py-3 text-sm">
                        <span className="text-xs text-slate-500">{i === 0 ? "Now" : hhmm(t)}</span>
                        <SkyIcon sky={wmo(d.hourly.weather_code[j])[1]} night={!d.hourly.is_day[j]} className="h-6 w-6 text-slate-700" />
                        <span className="font-semibold tabular-nums text-slate-900">{Math.round(d.hourly.temperature_2m[j])}{deg}</span>
                        <span className={`text-xs tabular-nums ${d.hourly.precipitation_probability[j] >= 50 ? "font-semibold text-sky-700" : "text-slate-500"}`}>{d.hourly.precipitation_probability[j] ?? 0}%</span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-slate-900">7-day forecast</h3>
              <ol className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
                {d.daily.time.map((t, i) => {
                  const mn = d.daily.temperature_2m_min[i], mx = d.daily.temperature_2m_max[i], span = hi - lo || 1;
                  return (
                    <li key={t} className="grid grid-cols-[4.5rem_1.75rem_2.75rem_minmax(0,1fr)] items-center gap-2 px-3 py-3 text-sm sm:grid-cols-[6rem_2rem_3rem_minmax(0,1fr)] sm:px-4">
                      <span className="font-semibold text-slate-900">{i === 0 ? "Today" : new Date(t + "T12:00").toLocaleDateString("en", { weekday: "short", day: "numeric" })}</span>
                      <SkyIcon sky={wmo(d.daily.weather_code[i])[1]} className="h-6 w-6 text-slate-700" />
                      <span className="text-xs tabular-nums text-sky-700">{d.daily.precipitation_probability_max[i] ?? 0}%</span>
                      <span className="flex items-center gap-2 tabular-nums">
                        <span className="w-8 text-right text-slate-500">{Math.round(mn)}{deg}</span>
                        <span className="relative h-1.5 min-w-0 flex-1 rounded-full bg-slate-100">
                          <span className="live-bar absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 to-amber-400" style={{ left: `${((mn - lo) / span) * 100}%`, width: `${Math.max(4, ((mx - mn) / span) * 100)}%` }} />
                        </span>
                        <span className="w-8 font-semibold text-slate-900">{Math.round(mx)}{deg}</span>
                      </span>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 text-sm text-slate-600">UV index today: <strong className="tabular-nums">{d.daily.uv_index_max[0]?.toFixed(0) ?? "n/a"}</strong>. Percentages are the chance of rain.</p>
            </section>
          </Fade>
        )}
      </div>
      <Source>Weather data by <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0), from national weather services. Your location stays in your browser.</Source>
    </div>
  );
}
