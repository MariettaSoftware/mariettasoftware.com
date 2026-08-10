import { readdirSync, readFileSync, statSync, writeFileSync, mkdirSync } from 'node:fs'
import { join, dirname, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseMsong } from '../src/lib/msongParser'
import type { SongBook } from '../src/types/song'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BOOKSHELF_DIR = join(__dirname, '..', '..', 'songfinder', 'Bookshelf')
const OUT_FILE = join(__dirname, '..', 'src', 'data', 'songbooks.generated.json')

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function main() {
  const bookDirs = readdirSync(BOOKSHELF_DIR).filter((name) =>
    statSync(join(BOOKSHELF_DIR, name)).isDirectory(),
  )

  const books: SongBook[] = bookDirs.map((bookName) => {
    const bookId = slugify(bookName)
    const dir = join(BOOKSHELF_DIR, bookName)
    const files = readdirSync(dir).filter((f) => extname(f).toLowerCase() === '.msong')

    const songs = files.map((file) => {
      const raw = readFileSync(join(dir, file), 'utf-8')
      const fallbackTitle = basename(file, extname(file))
      const parsed = parseMsong(raw, fallbackTitle)
      return {
        id: `${bookId}/${slugify(fallbackTitle)}`,
        bookId,
        ...parsed,
      }
    })

    songs.sort((a, b) => {
      if (a.number !== undefined && b.number !== undefined) return a.number - b.number
      return a.title.localeCompare(b.title)
    })

    return { id: bookId, name: bookName, songs }
  })

  mkdirSync(dirname(OUT_FILE), { recursive: true })
  writeFileSync(OUT_FILE, JSON.stringify(books, null, 2))

  const totalSongs = books.reduce((sum, b) => sum + b.songs.length, 0)
  console.log(`Wrote ${books.length} book(s), ${totalSongs} song(s) -> ${OUT_FILE}`)
}

main()
