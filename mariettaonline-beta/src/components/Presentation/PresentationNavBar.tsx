/**
 * Touch navigation for presentation mode. Only shown on phones/tablets
 * (see the CSS) - on a desktop driving a projector the keyboard is used
 * and the screen stays clean.
 */
export function PresentationNavBar({
  songNumber,
  songCount,
  pageNumber,
  pageCount,
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  onOpenList,
  onCancel,
}: {
  songNumber: number
  songCount: number
  pageNumber: number
  pageCount: number
  canGoBack: boolean
  canGoForward: boolean
  onBack: () => void
  onForward: () => void
  onOpenList: () => void
  onCancel: () => void
}) {
  return (
    <nav className="presentation-navbar" aria-label="Presentation controls">
      <button
        type="button"
        className="presentation-navbar__button"
        onClick={onBack}
        disabled={!canGoBack}
        aria-label="Previous page"
      >
        &#8249; Back
      </button>
      <div className="presentation-navbar__status">
        <div>
          Page {pageNumber} of {pageCount}
        </div>
        <div>
          Song {songNumber} of {songCount}
        </div>
      </div>
      <button
        type="button"
        className="presentation-navbar__button"
        onClick={onForward}
        disabled={!canGoForward}
        aria-label="Next page"
      >
        Next &#8250;
      </button>
      <button
        type="button"
        className="presentation-navbar__button presentation-navbar__button--secondary"
        onClick={onOpenList}
        aria-label="Open the song list"
      >
        List
      </button>
      <button
        type="button"
        className="presentation-navbar__button presentation-navbar__button--secondary presentation-navbar__button--cancel"
        onClick={onCancel}
        aria-label="Exit presentation"
      >
        Cancel
      </button>
    </nav>
  )
}
