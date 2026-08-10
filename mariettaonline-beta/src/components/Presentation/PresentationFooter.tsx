export function PresentationFooter({
  songNumber,
  songCount,
  pageNumber,
  pageCount,
}: {
  songNumber: number
  songCount: number
  pageNumber: number
  pageCount: number
}) {
  return (
    <div className="presentation-footer">
      <span>
        Page {pageNumber} of {pageCount}
      </span>
      <span>
        Song {songNumber} of {songCount}
      </span>
    </div>
  )
}
