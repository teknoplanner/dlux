"use client";
import React from "react";
import { AQI_BANDS, aqiBand, getJSON } from "@/lib/tools/live";
import { Fade, LiveError, PlacePicker, Skeleton, Source, usePlace, useLive } from "./shared";

type A = {
  current: { time: string; us_aqi: number; pm2_5: number; pm10: number; ozone: number; nitrogen_dioxide: number; carbon_monoxide: number; sulphur_dioxide: number };
  hourly: { time: string[]; us_aqi: (number | null)[] };
};
const POLL: [keyof A["current"], string, string][] = [
  ["pm2_5", "PM2.5", "Fine particles from smoke, traffic and industry. The most harmful one."],
  ["pm10", "PM10", "Dust and pollen sized particles."],
  ["ozone", "Ozone (O₃)", "Forms in sunlight from traffic fumes."],
  ["nitrogen_dioxide", "NO₂", "Mostly from vehicle exhaust."],
  ["sulphur_dioxide", "SO₂", "From burning coal and oil."],
  ["carbon_monoxide", "CO", "From incomplete burning of fuel."],
];

export default function AirQuality() {
  const [place, pick] = usePlace();
  const { data: d, err, loading, reload } = useLive<A>(place && ((s) => getJSON<A>(
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${place.lat}&longitude=${place.lon}&timezone=auto&forecast_days=2` +
    "&current=us_aqi,pm2_5,pm10,ozone,nitrogen_dioxide,carbon_monoxide,sulphur_dioxide&hourly=us_aqi", s)), `${place?.lat},${place?.lon}`);

  const aqi = Math.round(d?.current.us_aqi ?? 0), band = aqiBand(aqi);
  const start = d ? Math.max(0, d.hourly.time.findIndex((t) => t >= d.current.time.slice(0, 13))) : 0;
  const hours = d ? d.hourly.us_aqi.slice(start, start + 24).map((v, i) => [d.hourly.time[start + i], Math.round(v ?? 0)] as const) : [];
  const peak = Math.max(100, ...hours.map((h) => h[1]));
  const angle = Math.min(aqi, 300) / 300;

  return (
    <div className="space-y-5">
      <PlacePicker place={place} onPick={pick} />
      <div aria-live="polite" className="space-y-5">
        {err && <LiveError msg={err} retry={reload} />}
        {!d && loading && <><Skeleton className="h-48" /><Skeleton className="h-40" /></>}
        {d && (
          <Fade key={place?.lat} className={`space-y-5 transition-opacity ${loading ? "opacity-60" : ""}`}>
            <section className="grid items-center gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-[auto_1fr] sm:p-6">
              <div className="relative mx-auto h-36 w-36">
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden>
                  <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" className="stroke-slate-100" />
                  <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" strokeLinecap="round" pathLength={100} strokeDasharray={`${Math.max(2, angle * 100)} 100`} className={`live-bar ${band.stroke}`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-4xl font-bold tabular-nums text-slate-900">{aqi}</span>
                  <span className="text-xs text-slate-500">US AQI</span>
                </div>
              </div>
              <div className="min-w-0 text-center sm:text-left">
                <p className={`font-display text-2xl font-bold ${band.text}`}>{band.label}</p>
                <p className="mt-1 text-slate-700">{band.advice}</p>
                <p className="mt-2 text-xs text-slate-500">Updated {d.current.time.slice(11, 16)} local time. Values are model estimates, not a single station.</p>
              </div>
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-slate-900">Next 24 hours</h3>
              <div className="flex h-32 items-end gap-[3px] rounded-2xl border border-slate-200 bg-white p-3" role="img" aria-label={`AQI for the next 24 hours, from ${hours[0]?.[1]} to a peak of ${Math.max(...hours.map((h) => h[1]))}`}>
                {hours.map(([t, v]) => (
                  <div key={t} className="group relative flex h-full min-w-0 flex-1 items-end">
                    <div className={`live-bar w-full rounded-t ${aqiBand(v).bar}`} style={{ height: `${Math.max(4, (v / peak) * 100)}%` }} title={`${t.slice(11, 16)}: AQI ${v}`} />
                  </div>
                ))}
              </div>
              <div className="mt-1 flex justify-between text-xs text-slate-500"><span>Now</span><span>+12 h</span><span>+24 h</span></div>
            </section>

            <section>
              <h3 className="mb-2 font-semibold text-slate-900">Pollutants now (µg/m³)</h3>
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {POLL.map(([k, name, about]) => (
                  <div key={k} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <dt className="text-sm font-semibold text-slate-900">{name}</dt>
                    <dd className="font-display text-xl font-bold tabular-nums text-slate-900">{Math.round(d.current[k] as number)}</dd>
                    <dd className="mt-1 text-xs leading-snug text-slate-500">{about}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
              {AQI_BANDS.map((b, i) => <li key={b.label} className="flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-full ${b.bar}`} aria-hidden />{i ? AQI_BANDS[i - 1].max + 1 : 0}{b.max === Infinity ? "+" : `-${b.max}`} {b.label}</li>)}
            </ul>
          </Fade>
        )}
      </div>
      <Source>Air quality data by <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo.com</a> (CC BY 4.0), based on CAMS forecasts. For health decisions, also check your local official monitor.</Source>
    </div>
  );
}
