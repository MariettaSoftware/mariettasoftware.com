import booksJson from './songbooks.generated.json'
import type { Song, SongBook } from '../types/song'

export const books = booksJson as SongBook[]

const songsById = new Map<string, Song>()
for (const book of books) {
  for (const song of book.songs) {
    songsById.set(song.id, song)
  }
}

export function getSongById(id: string): Song | undefined {
  return songsById.get(id)
}
