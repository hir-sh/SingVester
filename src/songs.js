import { itemAt, resetItems, stepItems, rating, bonuses, boostFactor } from './items.js'
const verse = [
  ['Sechs |Glä|ser |auf |dem |Tisch', [57, 60, 59, 57, 55, 57]],
  ['Der |Schnee |glänzt |sil|ber|weiß', [55, 60, 60, 59, 57, 55]],
  ['Wir |zäh|len |laut |zu|rück', [57, 60, 59, 57, 55, 57]],
  ['Und |plötz|lich |wird |es |heiß', [55, 60, 60, 62, 60, 59]],
]
const chorus = [
  ['Bis |der |Mor|gen |kommt', [64, 62, 60, 59, 57]],
  ['Sin|gen |wir |die |Nacht |hell', [60, 60, 64, 62, 60, 59]],
  ['Bis |der |Mor|gen |kommt', [64, 62, 60, 59, 57]],
  ['Dreht |sich |die |Welt |zu |schnell', [60, 60, 64, 62, 59, 60]],
]
function demo(warm) {
  const phrases = warm
    ? [
        ['Na |na |na |na', [57, 57, 57, 57]],
        ['Oh |oh |oh |oh', [60, 60, 59, 55]],
        ['Na |na |na |na', [57, 60, 60, 57]],
        ['Oh |oh |oh |oh', [60, 64, 62, 60]],
      ]
    : [...verse, ...chorus, ...chorus]
  const notes = []
  phrases.forEach(([text, tones], line) => {
    const syl = text.split('|'),
      beats = { 4: [0, 1.5, 2, 4, 7], 5: [0, 1, 2, 3, 4, 7], 6: [0, 1, 2, 3, 4, 5, 7] }[tones.length]
    tones.forEach((m, i) =>
      notes.push({
        t: line * 4 + beats[i] / 2,
        d: (beats[i + 1] - beats[i]) / 2 - 0.055,
        m,
        text: syl[i],
        line,
      }),
    )
  })
  return {
    id: warm ? 'warmup' : 'morgen',
    title: warm ? 'Na Na, Oh Oh' : 'Bis der Morgen kommt',
    artist: 'SingVester',
    year: 2026,
    language: warm ? '' : 'Deutsch',
    genre: warm ? 'Warm-up' : 'Dance-Pop',
    duration: phrases.length * 4,
    notes,
    builtin: true,
  }
}
export const originals = [demo(false), demo(true)]
export function parseSong(raw) {
  const tags = {},
    notes = []
  let line = 0,
    voice = 1
  for (const s of raw.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const header = s.match(/^#([^:]+):(.*)$/)
    if (header) {
      const key = header[1].toUpperCase()
      if (notes.length && ['BPM', 'GAP', 'RELATIVE'].includes(key))
        throw Error('Zeitangaben dürfen sich im Song nicht ändern.')
      tags[key] = header[2].trim()
      continue
    }
    if (/^P\s*\d/.test(s)) {
      voice = parseInt(s.slice(1))
      continue
    }
    if (voice !== 1) continue
    if (s.startsWith('-')) {
      line++
      continue
    }
    if (/^B\s/.test(s) || /^YES$/i.test(tags.RELATIVE))
      throw Error('Tempoänderungen und relative Zeitangaben werden noch nicht unterstützt.')
    const m = s.match(/^([:*FGR])\s+(-?\d+)\s+(\d+)\s+(-?\d+)\s?(.*)$/)
    if (!m) {
      if (/^[:*FGR]/.test(s)) throw Error('Ungültige Notenzeile.')
      continue
    }
    const unit = 15 / Number(tags.BPM?.replace(',', '.')),
      gap = Number((tags.GAP || '0').replace(',', '.')) / 1000
    const t = gap + unit * m[2],
      d = unit * m[3]
    if (!Number.isFinite(t + d) || unit <= 0 || d < 0) throw Error('BPM oder GAP ist ungültig.')
    if (!d) continue
    if (!Number.isSafeInteger(Number(m[4]))) throw Error('Ungültige Tonhöhe.')
    notes.push({
      t,
      d,
      m: 60 + Number(m[4]),
      text: m[5],
      line,
      free: m[1] === 'F',
      rap: 'GR'.includes(m[1]),
    })
  }
  if (!notes.some((n) => !n.free)) throw Error('Keine bewertbaren Noten in der TXT-Datei.')
  const middle = notes.map((n) => n.m).sort((a, b) => a - b)[Math.floor(notes.length / 2)]
  for (const n of notes) n.m += Math.round((60 - middle) / 12) * 12
  return {
    audio: tags.AUDIO || tags.MP3,
    bpm: Number(tags.BPM?.replace(',', '.')),
    title: tags.TITLE || 'Ohne Titel',
    artist: tags.ARTIST || 'Unbekannt',
    genre: tags.GENRE || 'Ohne Genre',
    year: Number(tags.YEAR?.match(/\b[1-2][0-9]{3}\b/)?.[0]) || null,
    language: tags.LANGUAGE || '',
    notes: notes.sort((a, b) => a.t - b.t),
  }
}
export function validateTrack(track) {
  if (
    !Number.isFinite(track.duration) ||
    track.duration <= 0 ||
    !Number.isFinite(track.bpm) ||
    track.bpm <= 0 ||
    !track.notes?.some((n) => !n.free)
  )
    throw Error('Ungültige Songdaten.')
  let end = 0
  for (const n of track.notes) {
    if (
      !Number.isFinite(n.t + n.d) ||
      !Number.isFinite(n.m) ||
      n.d <= 0 ||
      n.t < 0 ||
      n.t + n.d > track.duration + 0.001
    )
      throw Error('Mindestens eine Note liegt außerhalb der Aufnahme. Bitte TXT und Audiodatei prüfen.')
    if (n.t < end - 0.001) throw Error('Die erste Stimme enthält überlappende Noten.')
    end = n.t + n.d
  }
}
export const diff = (m, goal) => ((m - goal + 1206) % 12) - 6
export const quality = (m, n) =>
  m == null ? 0 : n.rap ? 1 : Math.min(1, Math.max(0, (2.25 - Math.abs(diff(m, n.m))) / 1.8))
// Spoken syllables need audible energy, even if the detector cannot identify a pitch.
export function sungNote(sample, n, gate) {
  if (!(sample.db >= gate)) return null
  return n?.rap ? n.m : sample.m
}
const factor = (s) => (s >= 12 ? 4 : s >= 7 ? 3 : s >= 3 ? 2 : 1)
// Both sides get identical bonus positions. Boosts affect subsequent notes.
export function prizeAt(i, count = Infinity) {
  if (i >= count - 1) return 0
  return i % 16 === 4 ? 2 : i % 16 === 12 ? 3 : 0
}
const duration = (prize) => (prize === 2 ? 3 : 2)
export class Score {
  constructor(notes, { arcade = false, versus = false } = {}) {
    this.notes = notes.filter((n) => !n.free)
    this.versus = arcade && versus
    this.items = this.notes.map((_, i) => (arcade ? itemAt(i, this.notes.length, this.versus) : null))
    this.tokens = new Map(this.notes.map((note, i) => [note, this.items[i]]))
    resetItems(this)
    this.best = this.streak = this.points = this.total = this.index = 0
    this.cold = this.boost = this.remaining = this.collected = this.lastPrize = 0
    this.mult = 1
    this.dirty = false
    this.frames = this.notes.map((n) => new Float32Array(Math.max(1, Math.round(n.d / 0.055))))
    this.cumulative = new Uint16Array(this.notes.length + 1)
    this.prizes = new Map(this.notes.map((note, i) => [note, prizeAt(i, this.notes.length)]))
    let max = 0,
      boosts = []
    for (let i = 0; i < this.notes.length; i++) {
      max += factor(i) * (boosts.shift() ?? 1)
      const prize = this.prizes.get(this.notes[i])
      if (prize) boosts = Array(duration(prize)).fill(prize)
      else if (bonuses[this.items[i]]) boosts = [...bonuses[this.items[i]]]
    }
    this.max = max
  }
  add(t, m) {
    if (m == null) return
    // Include earlier notes when a packet was delayed or arrived out of order.
    let start = this.index
    while (start > 0 && this.notes[start - 1].t + this.notes[start - 1].d > t) start--
    for (let i = start; i < this.notes.length; i++) {
      const n = this.notes[i]
      if (t < n.t) break
      if (t >= n.t + n.d) continue
      const bins = this.frames[i],
        k = Math.min(bins.length - 1, Math.floor(((t - n.t) / n.d) * bins.length))
      const value = quality(m, n)
      if (value > bins[k]) {
        bins[k] = value
        if (i < this.index) this.dirty = true
      }
    }
  }
  advance(t, rival = null) {
    let result = null
    if (this.dirty) {
      resetItems(this)
      this.best = this.streak = this.points = this.total = this.index = 0
      this.cold = this.boost = this.remaining = this.collected = this.lastPrize = 0
      this.dirty = false
      this.mult = 1
    }
    while (this.index < this.notes.length) {
      const n = this.notes[this.index]
      if (t < n.t + n.d) break
      const bins = this.frames[this.index++]
      const value = rating(bins)
      this.points += value * this.mult * (this.comet && value >= 0.87 ? 3 : 1)
      this.cumulative[this.index] = this.score
      this.total += value
      const saved = stepItems(this, rival, this.index - 1, value)
      this.streak = value >= 0.55 ? this.streak + 1 : saved ? this.streak : 0
      this.best = Math.max(this.streak, this.best)
      this.cold = value < 0.3 ? this.cold + 1 : 0
      if (this.remaining > 0) this.remaining--
      const prize = this.prizes.get(n)
      this.lastPrize = value >= (this.magnet && prize === 2 ? 0.5 : 0.72) ? prize : 0
      if (prize === 2) this.magnet = false
      if (this.lastPrize) {
        this.boost = this.lastPrize
        this.remaining = duration(this.boost)
        this.collected++
      }
      const normal = factor(this.streak) * (this.remaining > 0 ? this.boost : 1) * boostFactor(this)
      this.discharging = !!(this.zap && !this.frost && normal > 1)
      this.mult = this.frost ? 1 : this.discharging ? normal - 1 : normal
      result = value
    }
    return result
  }
  get score() {
    return Math.round((10000 * this.points) / this.max)
  }
  get accuracy() {
    return Math.round((100 * this.total) / this.notes.length)
  }
}

// Compare at the last note settled for both mics, including in a sequential duel.
export function duelGap(first, second) {
  const i = Math.min(first.index, second.index)
  const a = first.cumulative[i],
    b = second.cumulative[i]
  return { gap: a - b, left: a + b ? Math.round((100 * a) / (a + b)) : 50 }
}
