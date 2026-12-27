import { parseSong, validateTrack } from './songs.js'
const filename = (s) => s.normalize('NFC').trim().toLowerCase()
const stem = (s) => filename(s).replace(/\.[^.]+$/, '')
export async function collectSongs(files, prepare, progress, active) {
  const texts = files.filter((f) => /\.txt$/i.test(f.name))
  const audio = files.filter((f) => !texts.includes(f))
  if (!texts.length || audio.length !== texts.length)
    throw Error('Bitte je Song eine TXT und eine Audiodatei gemeinsam auswählen.')
  const songs = [],
    used = new Set()
  for (const data of texts) {
    if (!active()) return
    progress('Prüfe Song ' + (songs.length + 1) + ' / ' + texts.length + ' · ' + data.name)
    try {
      const raw = await data.arrayBuffer()
      let text = new TextDecoder().decode(raw)
      if (text.includes('�')) text = new TextDecoder('windows-1252').decode(raw)
      const song = parseSong(text)
      const declared = song.audio?.split(/[\\/]/).at(-1)
      const candidates =
        audio.length === 1
          ? audio
          : audio.filter((f) =>
              declared ? filename(f.name) === filename(declared) : stem(f.name) === stem(data.name),
            )
      if (candidates.length !== 1 || used.has(candidates[0]))
        throw Error(
          'Keine eindeutige Audiodatei für „' +
            (declared || stem(data.name)) +
            '“. Dateinamen prüfen oder einzeln importieren.',
        )
      const file = candidates[0]
      used.add(file)
      // Decode one file at a time. Store only the original file, never the large PCM buffer.
      const item = { ...song, file, added: Date.now(), id: 'song:' + crypto.randomUUID() }
      item.duration = (await prepare(item)).duration
      validateTrack(item)
      songs.push(item)
    } catch (e) {
      throw Error(data.name + ' · ' + (e.message || 'Datei nicht lesbar.'))
    }
  }
  return songs
}
