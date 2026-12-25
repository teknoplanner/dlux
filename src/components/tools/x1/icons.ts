import { Apple, BookOpen, CalendarDays, CalendarHeart, CarFront, Coins, Fingerprint, Globe, History, KeyRound, LineChart, MoonStar, Radio, Rocket, Satellite, Server, SunMoon, TrendingUp, TriangleAlert, Tv, type LucideIcon } from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  "prayer-times": MoonStar, "hijri-date-converter": CalendarDays, "public-holidays": CalendarHeart, "gold-price-calculator": Coins, "exchange-rate-history": LineChart,
  "vin-decoder": CarFront, "car-recall-checker": TriangleAlert, "what-is-my-ip": Fingerprint, "dns-lookup": Server, "domain-age-checker": Globe,
  "password-leak-checker": KeyRound, "internet-radio": Radio, "iss-tracker": Satellite, "on-this-day": History, "barcode-food-lookup": Apple,
  "book-finder": BookOpen, "inflation-rate-by-country": TrendingUp, "aurora-forecast": SunMoon, "tv-episode-guide": Tv, "rocket-launch-schedule": Rocket,
};
