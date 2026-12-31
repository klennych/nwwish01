import type { TextStyleConfig } from "./types";

export function getTextStyleClasses(style?: Partial<TextStyleConfig>): {
  fontClass: string;
  alignClass: string;
  glowClass: string;
  scaleClass: string;
} {
  const font = style?.fontFamily ?? "serif";
  const align = style?.alignment ?? "center";
  const glow = style?.glowIntensity ?? "radiant";
  const scale = style?.scale ?? "standard";

  const fontClass =
    font === "cinzel"
      ? "font-display"
      : font === "sans"
      ? "font-sans"
      : "font-poetic";

  const alignClass = align === "left" ? "text-left" : "text-center";

  const glowClass =
    glow === "intense"
      ? "glow-intense"
      : glow === "subtle"
      ? "glow-subtle"
      : "glow-radiant";

  const scaleClass =
    scale === "grand"
      ? "text-4xl sm:text-6xl md:text-7xl"
      : scale === "compact"
      ? "text-2xl sm:text-3xl md:text-4xl"
      : "text-3xl sm:text-5xl md:text-6xl";

  return { fontClass, alignClass, glowClass, scaleClass };
}
