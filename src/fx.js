import { marquee } from './spectacle.js'
import { drawVenue, showTime } from './venues.js'
const canvas = document.querySelector('#wave'),
  c = canvas.getContext('2d')
let last = -100,
  w,
  h,
  flash = 0
const dust = Array.from({ length: 320 }, () => [
  Math.random(),
  Math.random(),
  Math.random(),
  Math.random(),
])
const bits = []
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
function resize() {
  const ratio = Math.min(devicePixelRatio, 1.25, 2000 / innerWidth)
  w = innerWidth
  h = innerHeight
  canvas.width = w * ratio
  canvas.height = h * ratio
  c.scale(ratio, ratio)
}
resize()
addEventListener('resize', resize)
export function hit(x, y, color, n = 18) {
  if (reduce) return
  flash = 0.4
  for (let i = 0; i < n; i++) {
    const a = 6.28 * Math.random(),
      v = 1 + Math.random() * 6
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 3 + 1, color, t: 1 })
  }
}
function draw(ms) {
  requestAnimationFrame(draw)
  if (ms - last < (document.querySelector('dialog[open]') ? 125 : 32)) return
  last = ms
  const t = reduce ? 2 : ms / 1000,
    home = document.body.classList.contains('menu')
  c.clearRect(0, 0, w, h)
  c.globalCompositeOperation = 'lighter'
  const venue = drawVenue(c, w, h, ms, reduce)
  for (let layer = 0; !venue && layer < 2; layer++) {
    const g = c.createLinearGradient(w * 0.18, 0, w, 0)
    g.addColorStop(0, '#00000000')
    g.addColorStop(0.4, '#6022fc')
    g.addColorStop(0.7, layer ? '#ff3e86' : '#9036ff')
    g.addColorStop(1, layer ? '#ff4055' : '#de45ff')
    c.strokeStyle = g
    for (let i = 0; i < 55; i++) {
      const n = i / 55
      c.beginPath()
      for (let j = 0; j <= 100; j++) {
        const x = j / 100,
          a = x * 8 + t * 0.37,
          b = x * 6.6 - t * 0.31
        const base = home ? 0.81 - 0.38 * x : 0.93 - 0.1 * x
        const y =
          base +
          0.094 * Math.sin(b + layer * 0.6) +
          0.047 * Math.cos(a * 1.65 + n * 2) +
          (n - 0.5) * (0.35 + flash * 0.2) * Math.sin(7 * x + t * 0.5 + layer * 1.7) +
          layer * 0.065
        c.lineTo(x * w, y * h)
      }
      c.lineWidth = i < 3 ? 10 - i * 3 : i % 9 === 0 ? 1.4 : 0.72
      c.globalAlpha = (i < 3 ? 0.05 : 0.07 + 0.22 * n ** 4) * (home ? 1 : 0.46)
      c.stroke()
    }
  }
  if (home) marquee(c, w, h, t)
  flash *= 0.88
  for (const [x, y, z, s] of dust) {
    if (venue && z < 0.48) continue
    const X = x * w,
      Y = ((((y + 2 - t * (0.006 + s * 0.014)) % 1) + 1) % 1) * h
    c.fillStyle = venue && showTime.venue === 'alps' ? '#d8fcff' : s > 0.45 ? '#ffa859' : '#b591ff'
    c.globalAlpha = (0.42 + 0.4 * Math.sin(t * 2 + z * 48)) * Math.min(1, x * 1.7) * z
    c.beginPath()
    c.arc(X, Y, s * s * 2.1 + 0.36, 0, 6.29)
    c.fill()
    if (s > 0.86) {
      c.globalAlpha *= 0.09
      c.beginPath()
      c.arc(X, Y, 6, 0, 6.29)
      c.fill()
    }
  }
  for (let i = bits.length - 1; i >= 0; i--) {
    const b = bits[i]
    b.x += b.vx
    b.y += b.vy
    b.vy += 0.17
    b.t -= 0.024
    if (b.t <= 0) {
      bits.splice(i, 1)
      continue
    }
    c.globalAlpha = b.t
    c.fillStyle = b.color
    c.fillRect(b.x, b.y, b.r * 1.6, b.r)
  }
  c.globalAlpha = 1
}
requestAnimationFrame(draw)
