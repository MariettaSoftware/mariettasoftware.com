import type { Song } from '../../types/song'

export function ListEditorOverlay({
  songs,
  currentIndex,
  focusIndex,
  onJump,
  onRemove,
  onClose,
}: {
  songs: Song[]
  currentIndex: number
  focusIndex: number
  onJump: (index: number) => void
  onRemove: (index: number) => void
  onClose: () => void
}) {
  return (
    <div className="list-editor-overlay" onClick={onClose}>
      <div className="list-editor-overlay__panel" onClick={(e) => e.stopPropagation()}>
        <div className="list-editor-overlay__header">
          <h2>Session List</h2>
          <button className="list-editor-overlay__close" onClick={onClose}>
            Close (L)
          </button>
        </div>
        <div className="list-editor-overlay__hint">
          &uarr;/&darr; to select &middot; Enter to jump &middot; Delete to remove
        </div>
        <ul className="song-list">
          {songs.map((song, idx) => (
            <li
              key={song.id}
              className={`song-list__item ${idx === currentIndex ? 'song-list__item--selected' : ''} ${
                idx === focusIndex ? 'song-list__item--focused' : ''
              }`}
              onClick={() => onJump(idx)}
              onDoubleClick={() => onRemove(idx)}
              title="Click to jump to this song, double-click to remove it"
            >
              <span className="planned-list__order">{idx + 1}.</span>
              <span className="song-list__title">{song.title}</span>
              <button
                type="button"
                className="song-list__action song-list__action--remove"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(idx)
                }}
                aria-label={`Remove ${song.title} from the session list`}
              >
                &times;
              </button>
            </li>
          ))}
          {songs.length === 0 && <li className="song-list__empty">The session list is empty.</li>}
        </ul>
      </div>
    </div>
  )
}
