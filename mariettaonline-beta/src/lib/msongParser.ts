import type { Song, SongSection, SongLine, SectionType } from '../types/song'

// Maps a header tag (as it appears before the colon, lowercased) to the
// Song field it fills in. "Music" is a synonym for "Melody", and "Words
// and Music" means one person wrote both - it gets its own field rather
// than being split across `words`/`melody`.
const METADATA_FIELDS: Record<string, keyof Pick<Song, 'words' | 'melody' | 'wordsAndMusic' | 'copyright' | 'source' | 'ccli' | 'capo'>> = {
  words: 'words',
  melody: 'melody',
  music: 'melody',
  'words and music': 'wordsAndMusic',
  copyright: 'copyright',
  source: 'source',
  ccli: 'ccli',
  capo: 'capo',
}

const SECTION_TAGS: Record<string, SectionType> = {
  v: 'verse',
  verse: 'verse',
  chorus: 'chorus',
  'final chorus': 'chorus',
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

// Tag keys can be multiple words ("Words and Music", "Final Chorus"), so
// this allows internal spaces while still requiring the line to start
// with letters and end at the colon.
const TAG_LINE = /^([A-Za-z][A-Za-z ]{0,30}[A-Za-z]|[A-Za-z]):\s*(.*)$/

function matchSectionTag(line: string): SectionType | undefined {
  const m = line.trim().match(/^([A-Za-z][A-Za-z ]{0,30}[A-Za-z]|[A-Za-z]):\s*$/)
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

  let title = fallbackTitle
  let number: number | undefined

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
  }

  // "Tag: value" metadata lines aren't always grouped in a header right
  // after the title - some files instead put them as a trailing footer
  // after the last section (after a Coda, for instance). So rather than
  // only looking right after the title, pull metadata lines out of the
  // whole rest of the file wherever they occur, and parse everything
  // left over as section content.
  const metadata: Record<string, string> = {}
  const bodyLines: string[] = []
  for (; i < lines.length; i++) {
    const line = lines[i]
    const m = line.trim() !== '' ? line.match(TAG_LINE) : null
    const field = m && METADATA_FIELDS[m[1].toLowerCase()]
    if (m && field) {
      metadata[field] = m[2].trim()
    } else {
      bodyLines.push(line)
    }
  }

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

  for (const line of bodyLines) {
    const tag = matchSectionTag(line)
    if (tag) {
      flush()
      currentType = tag
    } else {
      currentLines.push(line)
    }
  }
  flush()

  return {
    number,
    title,
    words: metadata.words,
    melody: metadata.melody,
    wordsAndMusic: metadata.wordsAndMusic,
    copyright: metadata.copyright,
    source: metadata.source,
    ccli: metadata.ccli,
    capo: metadata.capo,
    sections,
  }
}
