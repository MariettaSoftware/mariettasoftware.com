import type { Song, SongSection, SongLine, SectionType } from '../types/song'

const METADATA_TAGS = new Set(['words', 'melody', 'copyright', 'source', 'ccli', 'capo'])

const SECTION_TAGS: Record<string, SectionType> = {
  v: 'verse',
  verse: 'verse',
  chorus: 'chorus',
  refrain: 'refrain',
  bridge: 'bridge',
  coda: 'coda',
}

// A "chord line" is made up entirely of chord-shaped tokens, e.g.
// "G   C/B   Am7   D/F#". Used to pair a chord line with the lyric
// line beneath it.
const CHORD_TOKEN = /^[A-G](#|b)?(maj|min|dim|aug|sus[24]?|add\d|m)?\d{0,2}(\/[A-G](#|b)?)?$/

function isChordLine(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed) return false
  const tokens = trimmed.split(/\s+/)
  return tokens.every((t) => CHORD_TOKEN.test(t))
}

function matchSectionTag(line: string): SectionType | undefined {
  const m = line.trim().match(/^([A-Za-z]+):\s*$/)
  if (!m) return undefined
  return SECTION_TAGS[m[1].toLowerCase()]
}

function parseSectionBody(lines: string[]): SongLine[] {
  const result: SongLine[] = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (line.trim() === '') {
      i++
      continue
    }
    const next = lines[i + 1]
    if (isChordLine(line) && next !== undefined && next.trim() !== '' && !isChordLine(next)) {
      // trimEnd (not trim) - leading spaces are what position each chord
      // over its word, so they must survive into the rendered output.
      result.push({ chords: line.trimEnd(), text: next.trimEnd() })
      i += 2
    } else if (isChordLine(line) && (next === undefined || next.trim() === '')) {
      // Trailing chord line with no lyric under it - keep as an
      // instrumental line so it isn't silently dropped.
      result.push({ chords: line.trimEnd(), text: '' })
      i++
    } else {
      result.push({ text: line.trimEnd() })
      i++
    }
  }
  return result
}

export function parseMsong(raw: string, fallbackTitle: string): Omit<Song, 'id' | 'bookId'> {
  const lines = raw.replace(/\r\n/g, '\n').split('\n')
  let i = 0

  // Header: "Song:" tag, then title on its own line, then "Tag: value"
  // metadata lines, ending at the first blank line.
  let title = fallbackTitle
  let number: number | undefined
  const metadata: Record<string, string> = {}

  if (lines[i]?.trim().toLowerCase() === 'song:') {
    i++
    const titleLine = (lines[i] ?? '').trim()
    const numMatch = titleLine.match(/^(\d+)\.\s*(.*)$/)
    if (numMatch) {
      number = parseInt(numMatch[1], 10)
      title = numMatch[2] || fallbackTitle
    } else if (titleLine) {
      title = titleLine
    }
    i++

    while (i < lines.length && lines[i].trim() !== '') {
      const m = lines[i].match(/^([A-Za-z]+):\s*(.*)$/)
      if (m && METADATA_TAGS.has(m[1].toLowerCase())) {
        metadata[m[1].toLowerCase()] = m[2].trim()
      } else {
        break
      }
      i++
    }
  }

  // Skip blank lines separating the header from the body.
  while (i < lines.length && lines[i].trim() === '') i++

  const sections: SongSection[] = []
  let currentType: SectionType = 'verse'
  let currentLines: string[] = []

  const flush = () => {
    const body = parseSectionBody(currentLines)
    if (body.length > 0) {
      sections.push({ type: currentType, lines: body })
    }
    currentLines = []
  }

  for (; i < lines.length; i++) {
    const tag = matchSectionTag(lines[i])
    if (tag) {
      flush()
      currentType = tag
    } else {
      currentLines.push(lines[i])
    }
  }
  flush()

  return {
    number,
    title,
    words: metadata.words,
    melody: metadata.melody,
    copyright: metadata.copyright,
    source: metadata.source,
    ccli: metadata.ccli,
    capo: metadata.capo,
    sections,
  }
}
