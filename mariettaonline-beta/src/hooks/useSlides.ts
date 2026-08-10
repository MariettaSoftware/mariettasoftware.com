import { useMemo } from 'react'
import type { Song } from '../types/song'
import { buildBlocks, paginateBlocks, type Slide } from '../lib/paginate'
import { countWrappedRows } from '../lib/textMeasure'
import {
  MONO_FONT_FAMILY,
  PRESENTATION_FONT_FAMILY,
  computeFittedFontSize,
  computeLineHeightPx,
} from '../lib/presentationStyle'
import type { Size } from './useElementSize'

export interface SlidesResult {
  slides: Slide[]
  fontSizePx: number
  lineHeightPx: number
  fontFamily: string
}

export function useSlides(song: Song | undefined, containerSize: Size, showChords: boolean): SlidesResult {
  return useMemo(() => {
    const fontFamily = showChords ? MONO_FONT_FAMILY : PRESENTATION_FONT_FAMILY

    if (!song || containerSize.width === 0 || containerSize.height === 0) {
      const fallback = computeFittedFontSize(containerSize.width || 1280, containerSize.height || 720, '', fontFamily)
      return { slides: [], fontSizePx: fallback, lineHeightPx: computeLineHeightPx(fallback), fontFamily }
    }

    const blocks = buildBlocks(song)

    // When chords are shown, a padded chord line (leading spaces used for
    // alignment) can be longer than its lyric - it has to be considered
    // too, or the font could be sized too large and the chord line would
    // overflow.
    const candidateLines = blocks
      .flatMap((b) => b.lines)
      .flatMap((l) => (showChords && l.chords ? [l.text, l.chords] : [l.text]))
    const longestLine = candidateLines.reduce((longest, t) => (t.length > longest.length ? t : longest), '')

    const fontSizePx = computeFittedFontSize(containerSize.width, containerSize.height, longestLine, fontFamily)
    const lineHeightPx = computeLineHeightPx(fontSizePx)

    const verticalPadding = fontSizePx * 2.2
    // Mirrors .slide-view__content { max-width: 90% } so wrap measurement
    // matches what actually renders.
    const textWidth = Math.max(100, containerSize.width * 0.9)
    const maxRows = Math.max(1, Math.floor((containerSize.height - verticalPadding) / lineHeightPx))

    const slides = paginateBlocks(blocks, maxRows, (line) => {
      if (showChords) {
        // Chord/lyric rows are rendered with white-space: pre (no
        // wrapping) so column alignment can't be broken by a line-break -
        // each chorded line is exactly two fixed rows.
        return line.chords ? 2 : 1
      }
      return countWrappedRows(line.text, textWidth, fontSizePx, lineHeightPx, fontFamily)
    })
    return { slides, fontSizePx, lineHeightPx, fontFamily }
  }, [song, containerSize.width, containerSize.height, showChords])
}
