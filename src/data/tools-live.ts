import type { ToolMeta } from "./tools";

export const liveTools: ToolMeta[] = [
  {
    slug: "weather-forecast",
    name: "Weather Forecast",
    category: "Live data",
    title: "Weather Forecast: Hourly and 7-Day, Any City, Free",
    description: "Check the weather for any city: temperature, feels like, rain chance, wind, sunrise and sunset, a 24-hour forecast and 7 days ahead. Free, no sign-up.",
    intro: "Search your city or use your location to see the weather now, hour by hour for the next day and for the week ahead.",
    steps: ["Search a city, or press My location.", "Read the current weather at the top.", "Scroll the hourly strip and the 7-day list to plan ahead."],
    about: {
      heading: "Reading the forecast",
      body: [
        "The percentage under each hour is the chance of rain, not the amount. 30% means rain is possible but not likely; above 60% it is a good idea to take an umbrella. In the tropics, afternoon showers often come at 40 to 60% and pass quickly.",
        "The colored bar in the 7-day list shows each day’s low and high on the same scale as the rest of the week, so warmer and cooler days stand out at a glance. Feels like combines temperature, humidity and wind.",
      ],
    },
    faq: [
      ["Where does the data come from?", "From Open-Meteo, which combines forecasts from national weather services such as NOAA, DWD and ECMWF. It updates every hour."],
      ["Is my location stored?", "No. If you use My location, your browser shares rough coordinates only with the weather service, and the last place is kept on your own device for next time."],
      ["How accurate is a 7-day forecast?", "The next 2 to 3 days are usually reliable. Days 5 to 7 show the trend, and details like the exact hour of rain can change."],
    ],
  },
  {
    slug: "air-quality-index",
    name: "Air Quality Index (AQI)",
    category: "Live data",
    title: "Air Quality Index Today: AQI, PM2.5 and PM10 by City",
    description: "See today’s air quality for any city: the US AQI, PM2.5, PM10, ozone and NO2, what the level means for your health, and an hourly AQI forecast for the next day.",
    intro: "Is the air safe to go running today? Check the AQI for your city, what it means and how it will change over the next 24 hours.",
    steps: ["Search a city, or press My location.", "Read the AQI and the health advice.", "Check the hourly bars to pick the cleanest time to go outside."],
    about: {
      heading: "What the AQI numbers mean",
      body: [
        "The US Air Quality Index turns pollutant levels into one number from 0 to 500. Up to 50 is good, 51 to 100 moderate, and above 100 the air starts to affect sensitive people such as children, older adults and people with asthma.",
        "PM2.5, the fine particles from smoke and traffic, usually drives the index in big cities. A cloth mask does little against it; a well-fitted N95 or KN95 does much better on bad days.",
      ],
    },
    faq: [
      ["Why is it different from the number in another app?", "Apps use different sources. This one uses CAMS model estimates for your exact point, while others use the nearest monitoring station. Both are useful; a nearby official station is best for health decisions."],
      ["What is a safe level for exercise outdoors?", "Under 100 is fine for most people. Above 150, everyone should cut long or heavy effort outside."],
      ["Does it cover Indonesian cities?", "Yes, it works for any place on Earth, including Jakarta, Surabaya, Bandung and smaller towns."],
    ],
  },
  {
    slug: "currency-converter",
    name: "Currency Converter",
    category: "Live data",
    title: "Currency Converter: Live Rates for 160+ Currencies",
    description: "Convert between 160+ currencies with daily updated exchange rates: USD, EUR, IDR, JPY, SGD, MYR and more. Swap in one tap and see the amount in 10 currencies at once.",
    intro: "Type an amount and pick two currencies. You also see the same amount in the most used currencies, so comparing is quick.",
    steps: ["Type the amount.", "Pick the currency you have and the one you want.", "Tap any row below to switch the target currency."],
    about: {
      heading: "Why your bank gives a different rate",
      body: [
        "These are mid-market rates: the midpoint between buying and selling prices on the currency markets. Banks, cards and money changers add a margin on top, often 1 to 4%, and sometimes a fixed fee.",
        "To compare offers, convert here first, then compare with what the bank or changer will actually give you. The gap is what you pay.",
      ],
    },
    faq: [
      ["How often are the rates updated?", "Once a day. The time of the last update is shown under the result."],
      ["Can I use this for trading?", "No. Daily rates are fine for travel, shopping and budgeting, not for trading, where prices change by the second."],
      ["Does it include crypto?", "No. For Bitcoin and other coins, use the crypto price tracker on this site."],
    ],
  },
  {
    slug: "crypto-prices",
    name: "Crypto Price Tracker",
    category: "Live data",
    title: "Crypto Prices Today: Bitcoin, Ethereum and Top 50 Coins",
    description: "Live prices for the top 50 cryptocurrencies by market cap in USD, IDR or EUR, with 24-hour change and a 7-day chart. Filter by name and refresh any time, no sign-up.",
    intro: "Bitcoin, Ethereum, Solana and the rest of the top 50 in one clean list, priced in dollars, rupiah or euros.",
    steps: ["Pick USD, IDR or EUR.", "Type a name to filter the list.", "Press Refresh, or leave the page open and it updates every two minutes."],
    about: {
      heading: "How to read the list",
      body: [
        "Coins are ranked by market cap, the price times the number of coins in circulation. The small line shows the price over the last 7 days, and the percentage shows the change over the last 24 hours.",
        "Crypto prices move fast and differ slightly between exchanges. Use this list to follow the market, and check the exchange you use before you buy or sell.",
      ],
    },
    faq: [
      ["Where do the prices come from?", "From CoinGecko, which averages prices from hundreds of exchanges."],
      ["Why does the list sometimes not load?", "The free CoinGecko API allows a limited number of requests per minute for everyone. Wait a minute and press Try again."],
      ["Is this investment advice?", "No. It is market information only. Crypto is volatile and you can lose money."],
    ],
  },
  {
    slug: "earthquake-tracker",
    name: "Earthquake Tracker",
    category: "Live data",
    title: "Earthquake Today: Live Earthquake Tracker Worldwide",
    description: "See the latest earthquakes around the world with magnitude, depth and time, updated every few minutes. Filter by country, sort by strongest or nearest to you.",
    intro: "Felt a shake? See recent earthquakes worldwide, filter for your country and sort by distance from you.",
    steps: ["Pick a time range and minimum magnitude.", "Type a place such as Indonesia to filter.", "Sort by strongest, or by nearest after allowing location."],
    about: {
      heading: "Magnitude and depth, explained",
      body: [
        "Magnitude is the energy released, on a scale where each step is about 32 times more energy. Quakes under 4 are rarely felt far away, 5 can damage weak buildings, and 6 or more can be destructive near the center.",
        "Depth matters too. A shallow quake under about 70 km is felt much more strongly at the surface than a deep one of the same magnitude.",
      ],
    },
    faq: [
      ["How fast does a new earthquake appear?", "Usually within minutes for strong ones. Smaller quakes in remote areas can take longer, and early magnitudes are sometimes revised."],
      ["Is this an official warning service?", "No. For warnings and tsunami alerts, follow your national agency, such as BMKG in Indonesia."],
      ["Why is my local quake missing?", "The global feed lists quakes of magnitude 2.5 and up. Choose M2.5+ past day to see smaller ones."],
    ],
  },
  {
    slug: "english-dictionary",
    name: "English Dictionary",
    category: "Live data",
    title: "Free English Dictionary: Meaning, Pronunciation, Synonyms",
    description: "Look up any English word for its meaning, pronunciation with audio, example sentences, synonyms and opposites. Tap a synonym to look it up too. Free and fast.",
    intro: "Find what a word means, hear how to say it and get better words to use instead.",
    steps: ["Type an English word and press Look up.", "Press the speaker to hear it.", "Tap any synonym to look that word up."],
    about: {
      heading: "Get more from a lookup",
      body: [
        "Many words have several meanings in different parts of speech, so check whether you need the noun or the verb sense. The example sentences show how the word is used in practice.",
        "Synonyms are close, not identical. Before you swap a word in an essay, look the synonym up as well to make sure it fits.",
      ],
    },
    faq: [
      ["Where do the definitions come from?", "From the Free Dictionary API, which is built on Wiktionary."],
      ["Why is a word not found?", "Very new slang, names and some plural or past forms are missing. Try the base form of the word."],
      ["Can it translate to Indonesian?", "No, it explains words in English. For translation, use the AI translator on this site."],
    ],
  },
];
