import type { Song } from '../../types/song'

export function SongPreview({ song }: { song: Song | undefined }) {
  if (!song) {
    return <div className="song-preview song-preview--empty">Select a song in the list to preview it.</div>
  }

  return (
    <div className="song-preview">
      <div className="song-preview__header">
        <h3>
          {song.number ? `${song.number}. ` : ''}
          {song.title}
        </h3>
        <div className="song-preview__meta">
          {song.wordsAndMusic ? (
            <span>Words and Music: {song.wordsAndMusic}</span>
          ) : (
            <>
              {song.words && <span>Words: {song.words}</span>}
              {song.melody && <span>Melody: {song.melody}</span>}
            </>
          )}
          {song.copyright && <span>&copy; {song.copyright}</span>}
        </div>
      </div>
      <div className="song-preview__body">
        {song.sections.map((section, sIdx) => (
          <div className="song-preview__section" key={sIdx}>
            <div className="song-preview__section-label">{section.type}</div>
            {section.lines.map((line, lIdx) => (
              <div className="song-preview__line" key={lIdx}>
                {line.chords && <div className="song-preview__chords">{line.chords}</div>}
                <div className="song-preview__text">{line.text}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
