import dynamic from "next/dynamic";
import type React from "react";

export const widgets: Record<string, React.ComponentType> = {
  "rhyming-dictionary": dynamic(() => import("./RhymingDictionary")),
  "synonym-finder": dynamic(() => import("./SynonymFinder")),
  "word-unscrambler": dynamic(() => import("./WordUnscrambler")),
  "crossword-solver": dynamic(() => import("./CrosswordSolver")),
  "random-word-generator": dynamic(() => import("./RandomWord")),
  "citation-generator": dynamic(() => import("./CitationGenerator")),
  "youtube-thumbnail-downloader": dynamic(() => import("./YoutubeThumbnail")),
  "latitude-longitude-finder": dynamic(() => import("./LatLongFinder")),
  "distance-between-cities": dynamic(() => import("./CityDistance")),
  "zip-code-lookup": dynamic(() => import("./ZipLookup")),
  "trivia-quiz": dynamic(() => import("./TriviaQuiz")),
  "dad-joke-generator": dynamic(() => import("./DadJoke")),
  "readability-checker": dynamic(() => import("./ReadabilityChecker")),
  "syllable-counter": dynamic(() => import("./SyllableCounter")),
  "sunrise-sunset-calculator": dynamic(() => import("./SunTimes")),
  "moon-phase-today": dynamic(() => import("./MoonPhase")),
  "qibla-direction": dynamic(() => import("./QiblaDirection")),
  "whatsapp-link-generator": dynamic(() => import("./WhatsappLink")),
  "find-and-replace-text": dynamic(() => import("./FindReplace")),
  "reverse-text-generator": dynamic(() => import("./ReverseText")),
};
