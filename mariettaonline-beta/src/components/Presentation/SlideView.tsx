import type { RefObject } from 'react'
import type { Slide } from '../../lib/paginate'

export function SlideView({
  containerRef,
  slide,
  fontSizePx,
  lineHeightPx,
  fontFamily,
  showChords,
}: {
  containerRef: RefObject<HTMLDivElement>
  slide: Slide
  fontSizePx: number
  lineHeightPx: number
  fontFamily: string
  showChords: boolean
}) {
  return (
    <div className="slide-view" ref={containerRef}>
      <div
        className={`slide-view__content ${showChords ? 'slide-view__content--chords' : ''}`}
        style={{ fontSize: fontSizePx, lineHeight: `${lineHeightPx}px`, fontFamily }}
      >
        {slide.map((line, idx) => (
          <div
            key={idx}
            className={`slide-view__line slide-view__line--${line.sectionType} ${
              line.blockStart ? 'slide-view__line--block-start' : ''
            }`}
          >
            {line.blockStart && line.verseNumber !== undefined && (
              <div className="slide-view__verse-number">{line.verseNumber}</div>
            )}
            <div className="slide-view__line-inner">
              {showChords && line.chords && <div className="slide-view__chords">{line.chords}</div>}
              <div className="slide-view__lyric">{line.text}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
