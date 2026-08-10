export function BlankOverlay({ mode }: { mode: 'black' | 'white' }) {
  return (
    <div className={`blank-overlay blank-overlay--${mode}`}>
      <span className="blank-overlay__label">BLANK</span>
    </div>
  )
}
