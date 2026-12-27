const collator = new Intl.Collator('de', { sensitivity: 'base', numeric: true })
export const clean = (s) =>
  String(s ?? '')
    .toLocaleLowerCase('de')
    .replaceAll('ß', 'ss')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
export const decade = (s) => (s.year ? Math.floor(s.year / 10) * 10 + 'er' : 'Ohne Jahr')
export const standard = () => ({ q: '', genre: '', decade: '', sort: 'default', stars: false })
export const genres = (s) =>
  (s.genre || 'Ohne Genre')
    .split(/[,;|]/)
    .map((g) => g.trim())
    .filter(Boolean)
export function facets(songs) {
  const values = new Map()
  songs.flatMap(genres).forEach((g) => values.set(clean(g), g))
  return {
    genres: [...values.values()].sort(collator.compare),
    decades: [...new Set(songs.map(decade))].sort(collator.compare),
  }
}
export function findSongs(songs, filter, stars) {
  const terms = clean(filter.q).split(' ').filter(Boolean)
  const indices = []
  songs.forEach((s, i) => {
    if (filter.stars && !stars.has(s.id)) return
    if (filter.genre && !genres(s).some((g) => clean(g) === clean(filter.genre))) return
    if (filter.decade && decade(s) !== filter.decade) return
    if (terms.length) {
      const combined = clean([s.artist, s.title, s.genre, s.year, s.language, decade(s)].join(' '))
      const searchable = combined.replaceAll(' ', '')
      if (
        !terms.every((q) => searchable.includes(q) || searchable.includes(q.replace(/([aou])e/g, '$1')))
      )
        return
    }
    indices.push(i)
  })
  const compare = {
    title: (a, b) => collator.compare(a.title, b.title),
    artist: (a, b) => collator.compare(a.artist, b.artist),
    year: (a, b) => (b.year || 0) - (a.year || 0),
    oldest: (a, b) => (a.year || 9999) - (b.year || 9999),
    short: (a, b) => a.duration - b.duration,
    recent: (a, b) => (b.added || 0) - (a.added || 0),
  }[filter.sort]
  if (compare)
    indices.sort(
      (i, j) => compare(songs[i], songs[j]) || collator.compare(songs[i].title, songs[j].title),
    )
  return indices
}
