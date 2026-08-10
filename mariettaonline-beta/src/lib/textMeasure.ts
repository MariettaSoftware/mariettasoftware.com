let measurer: HTMLDivElement | null = null

function getMeasurer(): HTMLDivElement {
  if (!measurer) {
    measurer = document.createElement('div')
    measurer.style.position = 'absolute'
    measurer.style.visibility = 'hidden'
    measurer.style.pointerEvents = 'none'
    measurer.style.top = '-9999px'
    measurer.style.left = '-9999px'
    measurer.style.whiteSpace = 'normal'
    measurer.style.wordBreak = 'break-word'
    document.body.appendChild(measurer)
  }
  return measurer
}

let canvas: HTMLCanvasElement | null = null

/** Pixel width of `text` at the given font - used to auto-fit font size. */
export function measureTextWidth(text: string, fontSizePx: number, fontFamily: string): number {
  if (!canvas) canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = `${fontSizePx}px ${fontFamily}`
  return ctx.measureText(text).width
}

/** How many visual rows `text` wraps to at the given width/font. */
export function countWrappedRows(
  text: string,
  widthPx: number,
  fontSizePx: number,
  lineHeightPx: number,
  fontFamily: string,
): number {
  const el = getMeasurer()
  el.style.width = `${widthPx}px`
  el.style.fontSize = `${fontSizePx}px`
  el.style.lineHeight = `${lineHeightPx}px`
  el.style.fontFamily = fontFamily
  el.textContent = text || ' '
  const rows = Math.round(el.scrollHeight / lineHeightPx)
  return Math.max(1, rows)
}
