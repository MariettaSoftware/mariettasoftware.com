export type SectionType = 'verse' | 'chorus' | 'refrain' | 'bridge' | 'coda' | 'other'

export interface SongLine {
  chords?: string
  text: string
}

export interface SongSection {
  type: SectionType
  lines: SongLine[]
}

export interface Song {
  id: string
  bookId: string
  number?: number
  title: string
  words?: string
  melody?: string
  wordsAndMusic?: string
  copyright?: string
  source?: string
  ccli?: string
  capo?: string
  sections: SongSection[]
}

export interface SongBook {
  id: string
  name: string
  songs: Song[]
}
