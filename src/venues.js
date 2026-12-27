import { spectacle } from './spectacle.js'
import { btn } from './common.js'
import { read, write } from './storage.js'

const venues = [
  ['city', 'Neon City', 0],
  ['alps', 'Polarlicht', -132],
  ['orbit', 'Sternenflug', -74],
  ['festival', 'Feuernacht', 64],
]
const overrides = read('svStages', {}, (v) => v && typeof v === 'object' && !Array.isArray(v))
export const showTime = {
  t: 0,
  energy: 0,
  bpm: 120,
  venue: 'city',
  bass: 0,
  high: 0,
  flash: 0,
  burst: 0,
  playing: false,
}
function auto(s) {
  if (s.id === 'warmup') return 1
  if (s.id === 'morgen') return 0
  if (/rock|metal|punk|grunge|alternative/i.test(s.genre)) return 3
  if (/electro|dance|disco|house|techno/i.test(s.genre)) return 2
  if (/folk|ballad|akustik|schlager|soul|acoustic/i.test(s.genre)) return 1
  if (/rap|hip.?hop|r&b|pop/i.test(s.genre)) return 0
  return [...s.title].reduce((a, c) => a + c.charCodeAt(0), 0) % venues.length
}
export function songTempo(song) {
  let tempo = Number.isFinite(song.bpm) && song.bpm > 0 ? song.bpm : 120
  while (tempo > 180) tempo /= 2
  while (tempo < 75 && tempo > 0) tempo *= 2
  return tempo
}
export function selectStage(s) {
  const selected = overrides[s.id] ?? -1
  const [id, name, hue] = venues[selected] || venues[auto(s)]
  showTime.venue = id
  showTime.bpm = songTempo(s)
  document.body.dataset.venue = id
  document.body.style.setProperty('--shift', hue + 'deg')
  const target = document.querySelector('#stageName')
  if (target) target.textContent = name
  const label = document.querySelector('#stageMode')
  if (label) label.textContent = selected < 0 ? 'Bühne · Auto' : 'Bühne'
}
export function cycleStage(s, dir) {
  const now = overrides[s.id] ?? -1
  // The automatic stage occupies its own slot. Every click changes the visible show.
  const current = auto(s)
  const order = venues.map((_, i) => (i === current ? -1 : i))
  const slot = now === -1 ? current : now
  overrides[s.id] = order[(slot + dir + order.length) % order.length]
  write('svStages', overrides)
  selectStage(s)
}
export function stageSelector() {
  return (
    '<aside class="stageSelect">' +
    btn('prevStage', 'Vorige Bühne', 'ChevronLeft', 'round') +
    '<div aria-live="polite"><small id="stageMode"></small><b id="stageName"></b></div>' +
    btn('nextStage', 'Nächste Bühne', 'ChevronRight', 'round') +
    '</aside>'
  )
}
// Deterministic silhouettes, generated once per size and venue.
const random = (i) => Math.abs(Math.sin(i * 128.31 + 5.293) * 43271.66) % 1
const tau = 2 * Math.PI
let backdrop, cacheKey
function landscape(key, w, h, playing) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d')
  const palette = {
    city: ['#080b23', '#652076', '#ff6663'],
    alps: ['#021523', '#074959', '#31e4d4'],
    orbit: ['#080a27', '#28185d', '#6978f5'],
    festival: ['#1b090f', '#6c1520', '#ff8a28'],
  }[key]
  const g = c.createLinearGradient(0, 0, 0, h * 0.84)
  g.addColorStop(0, palette[0])
  g.addColorStop(0.7, palette[1])
  g.addColorStop(1, palette[2])
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 1; i < 200; i++) {
    c.fillStyle = i % 4 ? '#fff9' : '#fff4'
    c.fillRect(random(i) * w, random(-i) * h * 0.75, 1 + random(i) * 1.3, 1 + random(i) * 1.3)
  }
  if (key === 'city') {
    for (let layer = 0; layer < 3; layer++) {
      const n = layer === 2 ? 34 : 58
      for (let i = 0; i < n; i++) {
        const a = i + layer * 91,
          d = w / n,
          x = i * d,
          y = h * (0.34 + layer * 0.15 + random(a) * 0.35)
        c.fillStyle = ['#220f4e99', '#110c39db', '#0c0927'][layer]
        c.fillRect(x, y, d + 1, h - y)
        c.fillRect(x + d * 0.4, y - d * 0.38, d * 0.22, d * 0.4)
        c.fillStyle = layer === 2 ? '#fb36ac' : '#8c78ff'
        c.fillRect(x, y, d, 1.4)
        if (i % 3 === 0) c.fillRect(x + d * 0.54, y - h * 0.09, 1, h * 0.09)
        for (let j = 0; j < 20; j++) {
          c.fillStyle = random(j + a) > 0.6 ? '#ffc859cc' : '#7778ff9c'
          if (random(j + 11 * a) > 0.3) c.fillRect(x + d * 0.19, y + 6 + j * 8, d * 0.17, 2)
          if (random(j + 51 * a) > 0.5) c.fillRect(x + d * 0.59, y + 6 + j * 8, d * 0.27, 2)
        }
      }
    }
  } else if (key === 'alps') {
    for (let k = 0; k < 3; k++) {
      for (let i = -1; i < 10; i++) {
        const x = (i / 8 + random(i + 7 * k) * 0.11) * w,
          y = (0.25 + random(i * 7 + k) * 0.28 + 0.134 * k) * h,
          r = (0.17 + random(i + 20 * k) * 0.1) * w
        const polygon = (col, pts) => {
          c.fillStyle = col
          c.beginPath()
          for (const [a, b] of pts) c.lineTo(a, b)
          c.closePath()
          c.fill()
        }
        polygon(['#236477', '#123e58', '#081f34'][k], [
          [x, y],
          [x - r, h],
          [x + r, h],
        ])
        polygon('#040e265e', [
          [x, y],
          [x + r, h],
          [x - r * 0.18, h],
          [x + r * 0.07, y + (h - y) * 0.34],
        ])
        const s = (h - y) * 0.22
        polygon(k === 2 ? '#589ca4' : '#affffbdd', [
          [x, y],
          [x - r * 0.22, y + s],
          [x - r * 0.07, y + s * 0.63],
          [x, y + s * 0.88],
          [x + r * 0.045, y + s * 0.56],
          [x + r * 0.22, y + s],
        ])
      }
    }
    for (let i = 0; i < 120; i++) {
      const x = w * random(i),
        r = (0.035 + random(i + 74) * 0.15) * h
      c.fillStyle = '#061421'
      c.beginPath()
      for (let j = 0; j < 4; j++) {
        const y = h * 0.89 - r + j * r * 0.23
        c.moveTo(x, y)
        c.lineTo(x - r * 0.21, y + r * 0.48)
        c.lineTo(x + r * 0.21, y + r * 0.48)
      }
      c.fill()
    }
    c.fillRect(0, h * 0.88, w, h * 0.12)
  } else if (key === 'orbit') {
    c.save()
    c.translate(w * (playing ? 0.16 : 0.93), h * 0.27)
    c.rotate(-0.36)
    const r = h * 0.09
    const planet = c.createRadialGradient(-r * 0.64, -r * 0.55, 1, 0, 0, r)
    planet.addColorStop(0, '#ffbce1')
    planet.addColorStop(0.55, '#8e60e7')
    planet.addColorStop(1, '#191943')
    c.fillStyle = planet
    c.beginPath()
    c.arc(0, 0, r, 0, tau)
    c.fill()
    for (let i = 1; i < 6; i++) {
      c.strokeStyle = i % 2 ? '#ffcdffaf' : '#7474bc7a'
      c.lineWidth = r * 0.038
      c.beginPath()
      c.ellipse(0, 0, r * (1.4 + i * 0.12), r * 0.24, 0, -0.8, Math.PI + 0.8)
      c.stroke()
    }
    c.restore()
  } else {
    for (let i = 0; i < 9; i++) {
      const x = (i * w) / 8,
        y = h * (0.57 + 0.15 * random(i))
      c.fillStyle = '#1f0a19'
      c.fillRect(x, y, w * 0.025, h)
      c.strokeStyle = '#ff922c'
      c.lineWidth = 1.5
      for (let j = 0; j < 14; j++) {
        c.beginPath()
        c.moveTo(x, y + j * 22)
        c.lineTo(x + w * 0.025, y + j * 22 + 11)
        c.lineTo(x, y + j * 22 + 22)
        c.stroke()
      }
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#ffcf73'
        c.fillRect(x + j * w * 0.009, y - 7, w * 0.007, 7)
      }
    }
    for (let i = 0; i < 130; i++) {
      const x = w * random(i),
        y = h * (0.79 + 0.1 * random(-i))
      c.fillStyle = '#170818'
      c.beginPath()
      c.arc(x, y, 10, 0, tau)
      c.fill()
      c.fillRect(x - 13, y + 8, 26, h - y)
      if (i % 3 === 0) {
        c.strokeStyle = '#170818'
        c.lineWidth = 6
        c.beginPath()
        c.moveTo(x, y + 21)
        c.lineTo(x + 20, y - 29)
        c.stroke()
      }
    }
  }
  if (!playing) {
    const mask = c.createLinearGradient(0, 0, w, 0)
    mask.addColorStop(0, '#090815')
    mask.addColorStop(0.42, '#090815f7')
    mask.addColorStop(0.66, '#09081526')
    c.fillStyle = mask
    c.fillRect(0, 0, w, h)
  }
  return canvas
}
// Moving heads sit outside the note lanes. All motion uses the song clock,
// so the lights freeze with the game and resume on the same beat.
function lightRig(c, w, h, phase, hue, state) {
  const { bands, bass, flash, finale } = state
  const power = finale ? 1 : state.energy
  const sweep = Math.sin((phase * tau) / 8)
  const tint = finale ? 38 : hue
  const lens = Math.min(w * 0.017, h * 0.032)
  const reach = Math.min(w * 0.42, h * 0.68)
  const y = h * 0.802
  const beam = c.createLinearGradient(0, y, 0, 0)
  beam.addColorStop(0, '#fff')
  beam.addColorStop(0.21, `hsl(${tint},100%,70%)`)
  beam.addColorStop(1, `hsla(${tint + 45},100%,62%,0)`)
  c.save()
  for (let side = 0; side < 2; side++) {
    if (side) {
      c.translate(w, 0)
      c.scale(-1, 1)
    }
    c.translate(w * 0.025, 0)
    // Three extra beams open progressively with the singers' streaks.
    c.strokeStyle = c.fillStyle = beam
    c.lineWidth = Math.max(1, h * 0.002)
    for (let i = 0; i < 4; i++) {
      const active = i ? Math.min(1, Math.max(0, power * 4 - i)) : 1
      if (!active) continue
      const x = reach * (0.15 + 0.095 * sweep + i * (0.13 + 0.075 * power) + 0.065 * bass)
      const aperture = reach * (0.034 + 0.029 * bass)
      const light = active * (0.23 + 0.26 * bands[10 + i * 8] + 0.28 * power + 0.2 * flash)
      c.globalAlpha = light * 0.39
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(x - aperture, 0)
      c.lineTo(x + aperture, 0)
      c.fill()
      c.globalAlpha = light
      c.beginPath()
      c.moveTo(0, y)
      c.lineTo(x, 0)
      c.stroke()
    }
    // A strip of 20 LEDs mirrors low-to-high frequencies up each wing.
    const gap = h * 0.021
    for (let i = 0; i < 20; i++) {
      const j = 6 + 2 * i
      const level = (bands[j] + bands[j + 1]) * 0.5
      const size = lens * (0.14 + 0.68 * level * level + 0.1 * flash)
      c.fillStyle = `hsl(${tint + i * 2},100%,70%)`
      c.globalAlpha = 0.08 + 0.64 * level * level + 0.15 * power
      c.fillRect(-size, y - gap * (i + 4), size * 2, gap * 0.39)
    }
    const radius = lens * (1.9 + bass + flash)
    const flare = c.createRadialGradient(0, y, 0, 0, y, radius)
    flare.addColorStop(0, 'white')
    flare.addColorStop(0.28, `hsl(${tint},100%,60%)`)
    flare.addColorStop(1, `hsla(${tint},100%,60%,0)`)
    c.globalAlpha = 0.5 + 0.3 * power + 0.2 * bass
    c.fillStyle = flare
    c.fillRect(-radius, y - radius, 2 * radius, 2 * radius)
    c.fillStyle = '#fffc'
    c.beginPath()
    c.ellipse(0, y, lens * 0.83, lens * 0.19, 0, 0, tau)
    c.fill()
    c.translate(-w * 0.025, 0)
  }
  c.restore()
}
export function drawVenue(c, w, h, ms, reduce) {
  const state = showTime
  const playing = document.body.classList.contains('playing')
  if (!playing && !document.body.matches('.songs,.result')) return false
  const key = state.venue
  const k = [key, w, h, playing].join(':')
  if (k !== cacheKey) {
    backdrop = landscape(key, w, h, playing)
    cacheKey = k
  }
  c.save()
  c.globalCompositeOperation = 'source-over'
  c.globalAlpha = playing ? 0.47 : 0.87
  c.drawImage(backdrop, 0, 0, w, h)
  const t = reduce ? 0 : playing ? state.t : ms / 1000
  const phase = (t * state.bpm) / 60
  const power = reduce ? 0 : playing ? state.energy : 0.3
  const beat = reduce ? 0.25 : playing ? state.bass : 0.5 + 0.45 * Math.cos(phase * tau)
  const flash = playing && !reduce ? state.flash : 0
  c.globalCompositeOperation = 'lighter'
  const center = playing ? 0.5 : 0.73
  const hue = { city: 318, alps: 163, orbit: 227, festival: 20 }[key]
  c.globalAlpha = playing ? 0.17 + 0.1 * power : 0.36
  const glow = c.createRadialGradient(
    w * center,
    h * 0.5,
    0,
    w * center,
    h * 0.5,
    h * (0.42 + 0.2 * beat + 0.15 * flash),
  )
  glow.addColorStop(0, 'hsl(' + hue + ',90%,60%)')
  glow.addColorStop(1, 'transparent')
  c.fillStyle = glow
  c.fillRect(0, 0, w, h)
  if (key === 'city') {
    for (let i = 0; i < 50; i++) {
      const x = (i * w) / 50,
        y = h * 0.88
      const strength =
        playing && !reduce ? (state.bands?.[i] ?? 0) : 0.18 + 0.15 * Math.sin(t * 5 + i * 0.3)
      c.fillStyle = 'hsl(' + (250 + i * 1.7) + ',100%,66%)'
      c.fillRect(x, y, w / 64, -h * (0.02 + strength * (0.12 + power * 0.09)))
    }
  } else if (key === 'alps') {
    for (let j = 0; j < 58; j++) {
      c.beginPath()
      for (let i = 0; i <= 65; i++) {
        const x = i / 65,
          y =
            h *
            (0.18 +
              0.13 * Math.cos(x * 8 + t * 0.65) +
              0.08 * Math.sin(13 * x + t + j * 0.014) -
              j * 0.0036)
        c.lineTo(x * w, y)
      }
      c.lineWidth = 2
      c.strokeStyle = 'hsla(' + (145 + 1.6 * j) + ',100%,62%,' + (0.35 + beat * 0.4 - j * 0.005) + ')'
      c.stroke()
    }
  } else if (key === 'orbit') {
    for (let i = 1; i < 201; i++) {
      const r = (((random(i) + t * 0.16) % 1) + 1) % 1,
        a = i * 17.82
      const x = Math.cos(a) * w * 0.73,
        z = Math.sin(a) * h * 0.77
      c.beginPath()
      c.moveTo(w * center + x * r, h * 0.51 + z * r)
      const trail = r + 0.035 * r * (1 + 3 * power + 2 * beat)
      c.lineTo(w * center + x * trail, h * 0.51 + z * trail)
      c.strokeStyle = i % 3 ? '#8bdbff' : '#ffb5f6'
      c.lineWidth = 1.6 * r
      c.stroke()
    }
  } else {
    for (let i = 0; i <= 8; i++) {
      const x = (i * w) / 8,
        y = h * (0.57 + 0.15 * random(i)),
        r = h * (0.085 + 0.15 * beat + 0.23 * power + 0.1 * flash)
      const a = c.createLinearGradient(x, y, x, y - r)
      a.addColorStop(0, '#fff7a7')
      a.addColorStop(0.5, '#ff620d')
      a.addColorStop(1, '#ff3e0600')
      c.fillStyle = a
      c.beginPath()
      c.moveTo(x, y)
      c.quadraticCurveTo(x - r * 0.05, y - r * 0.55, x + r * 0.13 * Math.cos(i + t * 6), y - r)
      c.lineTo(x + w * 0.026, y)
      c.fill()
    }
  }
  if (!reduce) spectacle(c, w, h, state, t, playing, center)
  if (!reduce && playing && t >= 0 && state.bands) lightRig(c, w, h, phase, hue, state)
  if (!reduce && playing && (state.finale || (t - state.cue >= 0 && t - state.cue < 2.1))) {
    c.globalAlpha = state.finale ? 0.94 : 0.72
    for (let i = 0; i < 5; i++) {
      const u = (((t * 0.69 + i * 0.39) % 1) + 1) % 1
      const x = w * (0.04 + random(i + 11) * 0.92),
        y = h * (0.08 + random(i + 3) * 0.65)
      c.strokeStyle = 'hsla(' + (hue + i * 48) + ',95%,68%,' + (1 - u) + ')'
      c.lineWidth = 1.7
      const d = h * Math.sqrt(u) * (0.12 + 0.17 * power)
      c.beginPath()
      for (let j = 0; j < 26; j++) {
        const a = (j * tau) / 26
        c.moveTo(x + d * Math.cos(a), y + d * Math.sin(a) + u * u * 60)
        c.lineTo(x + d * 1.19 * Math.cos(a), y + d * 1.19 * Math.sin(a) + u * u * 60)
      }
      c.stroke()
    }
  }
  c.restore()
  return true
}
