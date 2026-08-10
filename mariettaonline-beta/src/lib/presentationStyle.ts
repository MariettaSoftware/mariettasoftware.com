import { measureTextWidth } from './textMeasure'

export const PRESENTATION_FONT_FAMILY = "'Georgia', 'Times New Roman', serif"
// Chords must render in the same monospace font/size as the lyric line
// they're paired with, or the raw file's column alignment (chord letter
// positioned over its word via leading spaces) can't be reproduced.
export const MONO_FONT_FAMILY = "'SFMono-Regular', Menlo, 'Courier New', monospace"
export const LINE_HEIGHT_RATIO = 1.35

/**
 * Picks one font size for the whole song: as large as the screen height
 * allows, but shrunk if needed so the longest line doesn't wrap. Sizing
 * per-song (not per-slide) keeps the look consistent across a song's
 * slides.
 */
export function computeFittedFontSize(
  containerWidth: number,
  containerHeight: number,
  longestLine: string,
  fontFamily: string,
): number {
  const heightCap = Math.max(28, Math.min(90, containerHeight * 0.075))
  if (!longestLine) return heightCap

  const textWidth = containerWidth * 0.9
  const measuredAtCap = measureTextWidth(longestLine, heightCap, fontFamily)
  if (measuredAtCap <= textWidth) return heightCap

  return Math.max(22, heightCap * (textWidth / measuredAtCap))
}

export function computeLineHeightPx(fontSizePx: number): number {
  return fontSizePx * LINE_HEIGHT_RATIO
}
