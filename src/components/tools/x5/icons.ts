import { Barcode, Blend, CloudRain, Contrast, Crop, Database, FileOutput, Gamepad, Gauge, Heading, LayoutGrid, MonitorCheck, Palette, Pipette, Scissors, Smile, Star, Table, Video, Volume2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export const icons: Record<string, LucideIcon> = {
  "image-cropper": Crop, "image-color-picker": Pipette, "meme-generator": Smile, "photo-collage-maker": LayoutGrid, "svg-to-png": FileOutput, "favicon-generator": Star,
  "color-palette-generator": Palette, "color-contrast-checker": Contrast, "barcode-generator": Barcode, "json-to-csv": Table, "css-gradient-generator": Blend, "sql-formatter": Database,
  "markdown-editor": Heading, "webcam-test": Video, "speaker-test": Volume2, "refresh-rate-test": MonitorCheck, "gamepad-tester": Gamepad, "audio-cutter": Scissors, "bpm-counter": Gauge, "white-noise-generator": CloudRain,
};
