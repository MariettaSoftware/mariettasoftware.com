import { getSongById } from '../../data'
import { usePlannerStore } from '../../state/plannerStore'
import { SongPreview } from './SongPreview'

export function PlannedPane() {
  const plannedIds = usePlannerStore((s) => s.plannedIds)
  const selectedPlannedId = usePlannerStore((s) => s.selectedPlannedId)
  const selectPlanned = usePlannerStore((s) => s.selectPlanned)
  const removeFromPlanned = usePlannerStore((s) => s.removeFromPlanned)

  const previewSong = selectedPlannedId ? getSongById(selectedPlannedId) : undefined

  return (
    <div className="pane planned-pane">
      <div className="pane__header">
        <h2>Session List</h2>
      </div>
      <ul className="song-list planned-list">
        {plannedIds.map((id, idx) => {
          const song = getSongById(id)
          if (!song) return null
          return (
            <li
              key={id}
              className={`song-list__item ${id === selectedPlannedId ? 'song-list__item--selected' : ''}`}
              onClick={() => selectPlanned(id)}
              onDoubleClick={() => removeFromPlanned(id)}
              title="Double-click to remove from the list"
            >
              <span className="planned-list__order">{idx + 1}.</span>
              <span className="song-list__title">{song.title}</span>
              <button
                type="button"
                className="song-list__action song-list__action--remove"
                onClick={(e) => {
                  e.stopPropagation()
                  removeFromPlanned(id)
                }}
                aria-label={`Remove ${song.title} from the session list`}
              >
                &times;
              </button>
            </li>
          )
        })}
        {plannedIds.length === 0 && <li className="song-list__empty">Double-click songs on the left to add them here.</li>}
      </ul>
      <div className="planned-pane__preview">
        <SongPreview song={previewSong} />
      </div>
    </div>
  )
}
