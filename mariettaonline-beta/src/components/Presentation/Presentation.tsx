import { useEffect, useRef, useState, type TouchEvent as ReactTouchEvent } from 'react'
import { getSongById } from '../../data'
import { usePlannerStore } from '../../state/plannerStore'
import { useElementSize } from '../../hooks/useElementSize'
import { useSlides } from '../../hooks/useSlides'
import { SlideView } from './SlideView'
import { BlankOverlay } from './BlankOverlay'
import { ListEditorOverlay } from './ListEditorOverlay'
import { PresentationFooter } from './PresentationFooter'
import { PresentationNavBar } from './PresentationNavBar'

type BlankMode = 'none' | 'black' | 'white'

export function Presentation({ initialIndex, onExit }: { initialIndex: number; onExit: () => void }) {
  const plannedIds = usePlannerStore((s) => s.plannedIds)
  const songs = plannedIds.map((id) => getSongById(id)).filter((s): s is NonNullable<typeof s> => Boolean(s))

  const rootRef = useRef<HTMLDivElement>(null)
  const { ref: slideContainerRef, size } = useElementSize<HTMLDivElement>()

  const [songIndex, setSongIndex] = useState(() => Math.min(initialIndex, Math.max(0, songs.length - 1)))
  const [slideIndex, setSlideIndex] = useState(0)
  const [blankMode, setBlankMode] = useState<BlankMode>('none')
  const [listEditorOpen, setListEditorOpen] = useState(false)
  const [editorFocusIndex, setEditorFocusIndex] = useState(0)
  const [showChords, setShowChords] = useState(false)
  const removeFromPlanned = usePlannerStore((s) => s.removeFromPlanned)

  const currentSong = songs[songIndex]
  const { slides, fontSizePx, lineHeightPx, fontFamily } = useSlides(currentSong, size, showChords)

  // Keep indices in range as the planned list changes (e.g. songs removed
  // via the list editor) or as slide counts change with screen size.
  useEffect(() => {
    if (songs.length === 0) {
      onExit()
      return
    }
    if (songIndex > songs.length - 1) setSongIndex(songs.length - 1)
  }, [songs.length, songIndex, onExit])

  useEffect(() => {
    if (slideIndex > slides.length - 1) setSlideIndex(Math.max(0, slides.length - 1))
  }, [slides.length, slideIndex])

  useEffect(() => {
    const el = rootRef.current
    if (el && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {
        /* fullscreen may be blocked (e.g. no user-gesture context) - the
           view still renders full-viewport via CSS as a fallback. */
      })
    }
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) onExit()
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const jumpToSong = (idx: number) => {
    setSongIndex(idx)
    setSlideIndex(0)
  }

  // Removes the song at `idx` and keeps songIndex/editorFocusIndex pointing
  // at the same songs as before, since removing an earlier item shifts
  // everything after it down by one.
  const removeSongAt = (idx: number) => {
    const song = songs[idx]
    if (!song) return
    removeFromPlanned(song.id)

    setSongIndex((current) => (idx < current ? current - 1 : current))
    if (idx === songIndex) setSlideIndex(0)

    const newMaxIndex = Math.max(0, songs.length - 2)
    setEditorFocusIndex((current) => Math.min(idx < current ? current - 1 : current, newMaxIndex))
  }

  // Page navigation crosses song boundaries: going back from a song's
  // first slide lands on the previous song's last slide, and going
  // forward from a song's last slide moves to the next song. Shared by
  // the arrow keys and the on-screen bar.
  const canGoBack = slideIndex > 0 || songIndex > 0
  const canGoForward = slideIndex < slides.length - 1 || songIndex < songs.length - 1

  const goPrevSlide = () => {
    if (slideIndex <= 0 && songIndex > 0) {
      setSongIndex((i) => i - 1)
      // Land on the previous song's last slide once its slides are
      // computed - the clamp effect above corrects this.
      setSlideIndex(Number.MAX_SAFE_INTEGER)
    } else {
      setSlideIndex((i) => Math.max(0, i - 1))
    }
  }

  const goNextSlide = () => {
    if (slideIndex >= slides.length - 1 && songIndex < songs.length - 1) {
      setSongIndex((i) => i + 1)
      setSlideIndex(0)
    } else {
      setSlideIndex((i) => Math.min(slides.length - 1, i + 1))
    }
  }

  // Swipe left = next page, swipe right = previous page. A swipe has to be
  // mostly horizontal and long enough that a plain tap (or a scroll in the
  // list editor) is never mistaken for one.
  const SWIPE_MIN_PX = 50
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  const handleTouchStart = (e: ReactTouchEvent) => {
    const t = e.touches[0]
    touchStart.current = t ? { x: t.clientX, y: t.clientY } : null
  }

  const handleTouchEnd = (e: ReactTouchEvent) => {
    const start = touchStart.current
    touchStart.current = null
    if (!start || listEditorOpen) return
    const t = e.changedTouches[0]
    if (!t) return
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(dy) * 1.5) return
    if (dx < 0) goNextSlide()
    else goPrevSlide()
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (listEditorOpen) {
        switch (e.key) {
          case 'Escape':
          case 'l':
          case 'L':
            e.preventDefault()
            setListEditorOpen(false)
            break
          case 'ArrowUp':
            e.preventDefault()
            setEditorFocusIndex((i) => Math.max(0, i - 1))
            break
          case 'ArrowDown':
            e.preventDefault()
            setEditorFocusIndex((i) => Math.min(songs.length - 1, i + 1))
            break
          case 'Enter':
            e.preventDefault()
            jumpToSong(editorFocusIndex)
            setListEditorOpen(false)
            break
          case 'Delete':
          case 'Backspace':
            e.preventDefault()
            removeSongAt(editorFocusIndex)
            break
        }
        return
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault()
          setSongIndex((i) => Math.max(0, i - 1))
          setSlideIndex(0)
          break
        case 'ArrowRight':
          e.preventDefault()
          setSongIndex((i) => Math.min(songs.length - 1, i + 1))
          setSlideIndex(0)
          break
        case 'ArrowUp':
          e.preventDefault()
          goPrevSlide()
          break
        case 'ArrowDown':
          e.preventDefault()
          goNextSlide()
          break
        case ' ':
          e.preventDefault()
          setShowChords((v) => !v)
          break
        case 'b':
        case 'B':
          e.preventDefault()
          setBlankMode((m) => (m === 'black' ? 'none' : 'black'))
          break
        case 'w':
        case 'W':
          e.preventDefault()
          setBlankMode((m) => (m === 'white' ? 'none' : 'white'))
          break
        case 'l':
        case 'L':
          e.preventDefault()
          setEditorFocusIndex(songIndex)
          setListEditorOpen(true)
          break
        case 'Escape':
          e.preventDefault()
          if (blankMode !== 'none') setBlankMode('none')
          else onExit()
          break
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    songs.length,
    songIndex,
    slides.length,
    slideIndex,
    blankMode,
    listEditorOpen,
    editorFocusIndex,
    onExit,
  ])

  const slide = slides[slideIndex] ?? []

  return (
    <div className="presentation" ref={rootRef} onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      <SlideView
        containerRef={slideContainerRef}
        slide={slide}
        fontSizePx={fontSizePx}
        lineHeightPx={lineHeightPx}
        fontFamily={fontFamily}
        showChords={showChords}
      />
      {blankMode === 'none' && songs.length > 0 && (
        <>
          <PresentationFooter
            songNumber={songIndex + 1}
            songCount={songs.length}
            pageNumber={slideIndex + 1}
            pageCount={Math.max(1, slides.length)}
          />
          <PresentationNavBar
            songNumber={songIndex + 1}
            songCount={songs.length}
            pageNumber={slideIndex + 1}
            pageCount={Math.max(1, slides.length)}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onBack={goPrevSlide}
            onForward={goNextSlide}
            onOpenList={() => {
              setEditorFocusIndex(songIndex)
              setListEditorOpen(true)
            }}
            onCancel={onExit}
          />
        </>
      )}
      {blankMode !== 'none' && <BlankOverlay mode={blankMode} />}
      {listEditorOpen && (
        <ListEditorOverlay
          songs={songs}
          currentIndex={songIndex}
          focusIndex={editorFocusIndex}
          onJump={(idx) => {
            jumpToSong(idx)
            setListEditorOpen(false)
          }}
          onRemove={removeSongAt}
          onClose={() => setListEditorOpen(false)}
        />
      )}
    </div>
  )
}
