import { useState } from 'react'
import { books } from '../../data'
import { usePlannerStore } from '../../state/plannerStore'

export function LibraryPane() {
  const [bookId, setBookId] = useState(books[0]?.id)
  const [filter, setFilter] = useState('')
  const plannedIds = usePlannerStore((s) => s.plannedIds)
  const addToPlanned = usePlannerStore((s) => s.addToPlanned)

  const book = books.find((b) => b.id === bookId)
  const plannedSet = new Set(plannedIds)
  const query = filter.trim().toLowerCase()

  const songs = (book?.songs ?? []).filter((song) => {
    if (plannedSet.has(song.id)) return false
    if (!query) return true
    return (
      song.title.toLowerCase().includes(query) || (song.number !== undefined && String(song.number).includes(query))
    )
  })

  return (
    <div className="pane library-pane">
      <div className="pane__header">
        <div className="book-tabs">
          {books.map((b) => (
            <button
              key={b.id}
              className={`book-tab ${b.id === bookId ? 'book-tab--active' : ''}`}
              onClick={() => setBookId(b.id)}
            >
              {b.name}
            </button>
          ))}
        </div>
        <input
          className="filter-input"
          type="text"
          placeholder="Filter songs..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>
      <ul className="song-list">
        {songs.map((song) => (
          <li key={song.id} className="song-list__item" onDoubleClick={() => addToPlanned(song.id)} title="Double-click to add to the planned list">
            {song.number !== undefined && <span className="song-list__number">{song.number}.</span>}
            <span className="song-list__title">{song.title}</span>
            <button
              type="button"
              className="song-list__action"
              onClick={(e) => {
                e.stopPropagation()
                addToPlanned(song.id)
              }}
              aria-label={`Add ${song.title} to the session list`}
            >
              +
            </button>
          </li>
        ))}
        {songs.length === 0 && <li className="song-list__empty">No songs found.</li>}
      </ul>
    </div>
  )
}
