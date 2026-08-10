import type { Song, SongLine, SectionType } from '../types/song'

export interface PresentationBlock {
  type: SectionType
  lines: SongLine[]
}

export interface SlideLine extends SongLine {
  sectionType: SectionType
  blockStart: boolean
}

export type Slide = SlideLine[]

/**
 * Flattens a song's sections into the order they should be presented in.
 * A chorus/refrain is not shown at its literal position in the file -
 * it's injected after every verse, since hymnals only write it out once.
 * Bridges and codas stay wherever they appear in the source.
 */
export function buildBlocks(song: Song): PresentationBlock[] {
  const chorus = song.sections.find((s) => s.type === 'chorus' || s.type === 'refrain')
  const blocks: PresentationBlock[] = []

  for (const section of song.sections) {
    if (section === chorus) continue
    blocks.push({ type: section.type, lines: section.lines })
    if (section.type === 'verse' && chorus) {
      blocks.push({ type: chorus.type, lines: chorus.lines })
    }
  }

  if (blocks.length === 0 && chorus) {
    blocks.push({ type: chorus.type, lines: chorus.lines })
  }

  return blocks
}

/**
 * Greedily packs blocks into slides given a row budget. A block that fits
 * entirely within the remaining space of the current slide is appended to
 * it (this is how a chorus ends up sharing a screen with the verse before
 * it); otherwise it starts a fresh slide. A block too long to fit on an
 * empty slide by itself is split line-by-line across multiple slides.
 */
export function paginateBlocks(
  blocks: PresentationBlock[],
  maxRows: number,
  rowsFor: (line: SongLine) => number,
): Slide[] {
  const slides: Slide[] = []
  let current: Slide = []
  let currentRows = 0

  const pushCurrent = () => {
    if (current.length > 0) {
      slides.push(current)
      current = []
      currentRows = 0
    }
  }

  for (const block of blocks) {
    if (block.lines.length === 0) continue
    const blockRows = block.lines.reduce((sum, l) => sum + rowsFor(l), 0)

    if (blockRows <= maxRows) {
      if (currentRows + blockRows > maxRows) pushCurrent()
      block.lines.forEach((line, idx) => {
        current.push({ ...line, sectionType: block.type, blockStart: idx === 0 })
        currentRows += rowsFor(line)
      })
    } else {
      // Too long to fit on an empty slide by itself - spill across as
      // many slides as it takes, line by line.
      block.lines.forEach((line, idx) => {
        const rows = rowsFor(line)
        if (currentRows + rows > maxRows && current.length > 0) pushCurrent()
        current.push({ ...line, sectionType: block.type, blockStart: idx === 0 })
        currentRows += rows
      })
    }
  }
  pushCurrent()

  return slides.length > 0 ? slides : [[]]
}
