import dynamic from "next/dynamic";
import type React from "react";

export const widgets: Record<string, React.ComponentType> = {
  "image-cropper": dynamic(() => import("./ImageCropper")),
  "image-color-picker": dynamic(() => import("./ImageColorPicker")),
  "meme-generator": dynamic(() => import("./MemeGenerator")),
  "photo-collage-maker": dynamic(() => import("./CollageMaker")),
  "svg-to-png": dynamic(() => import("./SvgToPng")),
  "favicon-generator": dynamic(() => import("./FaviconGenerator")),
  "color-palette-generator": dynamic(() => import("./PaletteGenerator")),
  "color-contrast-checker": dynamic(() => import("./ContrastChecker")),
  "barcode-generator": dynamic(() => import("./BarcodeGenerator")),
  "json-to-csv": dynamic(() => import("./JsonToCsv")),
  "css-gradient-generator": dynamic(() => import("./GradientGenerator")),
  "sql-formatter": dynamic(() => import("./SqlFormatter")),
  "markdown-editor": dynamic(() => import("./MarkdownEditor")),
  "webcam-test": dynamic(() => import("./WebcamTest")),
  "speaker-test": dynamic(() => import("./SpeakerTest")),
  "refresh-rate-test": dynamic(() => import("./RefreshRateTest")),
  "gamepad-tester": dynamic(() => import("./GamepadTester")),
  "audio-cutter": dynamic(() => import("./AudioCutter")),
  "bpm-counter": dynamic(() => import("./BpmCounter")),
  "white-noise-generator": dynamic(() => import("./WhiteNoise")),
};
