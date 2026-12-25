import dynamic from "next/dynamic";
import type React from "react";

export const widgets: Record<string, React.ComponentType> = {
  "prayer-times": dynamic(() => import("./PrayerTimes")),
  "hijri-date-converter": dynamic(() => import("./HijriConverter")),
  "public-holidays": dynamic(() => import("./PublicHolidays")),
  "gold-price-calculator": dynamic(() => import("./GoldPrice")),
  "exchange-rate-history": dynamic(() => import("./ExchangeRateHistory")),
  "vin-decoder": dynamic(() => import("./VinDecoder")),
  "car-recall-checker": dynamic(() => import("./CarRecalls")),
  "what-is-my-ip": dynamic(() => import("./MyIp")),
  "dns-lookup": dynamic(() => import("./DnsLookup")),
  "domain-age-checker": dynamic(() => import("./DomainAge")),
  "password-leak-checker": dynamic(() => import("./PasswordLeak")),
  "internet-radio": dynamic(() => import("./InternetRadio")),
  "iss-tracker": dynamic(() => import("./IssTracker")),
  "on-this-day": dynamic(() => import("./OnThisDay")),
  "barcode-food-lookup": dynamic(() => import("./FoodBarcode")),
  "book-finder": dynamic(() => import("./BookFinder")),
  "inflation-rate-by-country": dynamic(() => import("./InflationRate")),
  "aurora-forecast": dynamic(() => import("./AuroraForecast")),
  "tv-episode-guide": dynamic(() => import("./TvGuide")),
  "rocket-launch-schedule": dynamic(() => import("./RocketLaunches")),
};
