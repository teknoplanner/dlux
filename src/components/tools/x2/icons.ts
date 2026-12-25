import { AudioLines, BookOpen, BookOpenCheck, CircleHelp, Compass, Dices, FlipHorizontal2, Grid3x3, ImageDown, Laugh, Mailbox, MapPin, MessageCircle, Moon, Music2, Quote, Replace, Route, Shuffle, Sunrise } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  "rhyming-dictionary": Music2,
  "synonym-finder": BookOpen,
  "word-unscrambler": Shuffle,
  "crossword-solver": Grid3x3,
  "random-word-generator": Dices,
  "citation-generator": Quote,
  "youtube-thumbnail-downloader": ImageDown,
  "latitude-longitude-finder": MapPin,
  "distance-between-cities": Route,
  "zip-code-lookup": Mailbox,
  "trivia-quiz": CircleHelp,
  "dad-joke-generator": Laugh,
  "readability-checker": BookOpenCheck,
  "syllable-counter": AudioLines,
  "sunrise-sunset-calculator": Sunrise,
  "moon-phase-today": Moon,
  "qibla-direction": Compass,
  "whatsapp-link-generator": MessageCircle,
  "find-and-replace-text": Replace,
  "reverse-text-generator": FlipHorizontal2,
};
