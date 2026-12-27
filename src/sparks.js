import { react } from './ovation.js'
const tau = 2 * Math.PI
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const palette = ['#ff387c', '#ff7724', '#ffdc38', '#97ff48', '#40fff0', '#5485ff', '#e567ff']
function star(c, x, y, r, n = 5, rotation = 0) {
  c.beginPath()
  for (let i = 0; i < 2 * n; i++) {
    const a = rotation + (i * Math.PI) / n,
      d = i % 2 ? r * 0.48 : r
    c.lineTo(x + d * Math.sin(a), y - d * Math.cos(a))
  }
  c.closePath()
}
export function pickup(c, x, y, r, prize, t) {
  const glow = prize === 2 ? '#ffbf2f' : '#e164ff'
  const size = r * (reduced ? 1 : 1 + 0.095 * Math.sin(6 * t))
  c.save()
  c.shadowBlur = 14
  c.shadowColor = glow
  c.fillStyle = glow
  c.lineWidth = 2
  c.strokeStyle = '#fff'
  if (prize === 2) star(c, x, y, size, 5, reduced ? 0 : 0.13 * Math.sin(t * 5))
  else {
    c.beginPath()
    c.moveTo(x, y - size)
    c.lineTo(x + size * 0.83, y)
    c.lineTo(x, y + size)
    c.lineTo(x - size * 0.83, y)
    c.closePath()
  }
  c.fill()
  c.stroke()
  c.shadowBlur = 0
  c.fillStyle = '#280d38'
  c.font = '900 ' + 0.78 * size + 'px Montserrat'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('×' + prize, x, y + 1)
  c.restore()
}
export function burst(p, result, t) {
  const { score: s } = p,
    prize = s.lastPrize,
    ice = s.cold >= 3
  const fire = s.streak >= 3,
    superstar = result >= 0.55 && s.streak > 0 && s.streak % 7 === 0
  const good = result >= 0.55
  if (p.lastBurst === s.index) return
  p.lastBurst = s.index
  const comeback = good && p.wasCold
  const reaction = comeback
    ? 'comeback'
    : s.cold >= 5 && s.cold % 9 === 5
      ? 'tomato'
      : s.cold % 9 === 3
        ? 'boo'
        : good && s.streak > 0 && s.streak % 24 === 0
          ? 'legend'
          : superstar
            ? 'superstar'
            : null
  if (reaction) react(p, reaction, t)
  if (s.cold >= 3) p.wasCold = true
  if (good) p.wasCold = false
  const title = comeback
    ? 'Comeback!'
    : prize
      ? 'Rainbow ×' + prize
      : s.streak === 12
        ? 'Mega-Serie!'
        : good && s.streak > 0 && s.streak % 24 === 0
          ? 'Legende!'
          : superstar
            ? 'Superstar!'
            : s.streak === 3
              ? 'On fire!'
              : ice && s.cold % 9 === 3
                ? 'Buuuh!'
                : s.cold === 2
                  ? 'Eiskalt!'
                  : ''
  const label = p.node.querySelector('.pop')
  if (title && (reduced || (!p.reaction && !reaction))) {
    label.getAnimations().forEach((a) => a.cancel())
    label.textContent = title
    label.className = 'pop ' + (prize ? 'rainbow' : good ? 'burn' : 'frozen')
    if (reduced) label.animate([{ opacity: 1 }, { opacity: 1 }], { duration: 860 })
    else
      label.animate(
        [
          { opacity: 0, transform: 'rotate(-14deg) scale(.3)' },
          { opacity: 1, transform: 'rotate(-8deg) scale(1.2)', offset: 0.15 },
          { opacity: 1, transform: 'rotate(-5deg) scale(1)', offset: 0.29 },
          { opacity: 1, transform: 'translateY(-8%) rotate(-5deg)', offset: 0.77 },
          { opacity: 0, transform: 'translateY(-55%) rotate(2deg)' },
        ],
        { duration: 1060 },
      )
  }
  if (reduced) return
  p.burst = { t, y: p.pos, prize, cold: !good, big: !!title }
  const colors = prize
    ? palette
    : !good
      ? ['#a4e0ff', '#65baff', '#c8ffff']
      : fire
        ? ['#fff17a', '#ff6a17', '#f63c5c', '#fff']
        : ['#fff', p.color]
  const count = title ? 88 : fire ? 46 : good ? 24 : 12
  for (let i = 0; i < count; i++) {
    const a = Math.random() * tau,
      d = (0.25 + Math.random()) * (title ? 1.12 : 0.64)
    p.sparks.push({
      t,
      x: 0,
      y: p.pos ?? p.canvas.clientHeight / 2,
      vx: Math.cos(a) * d,
      vy: Math.sin(a) * d - 0.24,
      color: colors[i % colors.length],
      life: 0.35 + Math.random() * 0.55,
      size: 1.9 + Math.random() * 5.4,
      spin: a,
      star: i % 5 === 0,
    })
  }
}
function ice(c, w, h, t) {
  const shade = c.createLinearGradient(0, 0, 0, h)
  shade.addColorStop(0, '#83deff96')
  shade.addColorStop(0.24, '#1c97e71a')
  shade.addColorStop(0.8, '#154b971c')
  shade.addColorStop(1, '#82ccff83')
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 45; i++) {
    const x = (i * w) / 44,
      d = (0.08 + 0.11 * Math.sin(31 * i) ** 2) * h
    c.beginPath()
    c.moveTo(x - 15, 0)
    c.lineTo(x + 3, d)
    c.lineTo(x + 16, 0)
    c.fillStyle = '#6fcaff8c'
    c.fill()
    c.beginPath()
    c.moveTo(x - 10, 0)
    c.lineTo(x + 3, d)
    c.lineTo(x + 2, 0)
    c.fillStyle = '#c2faff95'
    c.fill()
    const y = ((reduced ? 0 : t * 36) + i * 73) % h
    c.fillStyle = '#d2f6ffaf'
    star(c, x + 10 * Math.sin(i + t), y, 3 + (i % 5), 6, i + t * 0.7)
    c.fill()
  }
}
export function aura(p, c, w, h, x, y, t) {
  p.pos = y
  const { score: s } = p
  if (s.cold >= 2 || s.frost) {
    ice(c, w, h, reduced ? 0 : t)
    return
  }
  if (s.remaining > 0) {
    if (reduced) t = 0
    c.save()
    c.lineWidth = Math.min(8, h * 0.045)
    c.globalAlpha = 0.9
    for (let i = 0; i < 7; i++) {
      c.strokeStyle = palette[i]
      c.beginPath()
      for (let j = 0; j <= 60; j++) {
        const f = j / 60
        c.lineTo(
          x * f,
          y + ((i - 3) * c.lineWidth + Math.sin(8 * f - t * 5) * h * 0.09) * (1 - f) ** 0.52,
        )
      }
      c.stroke()
    }
    c.restore()
  }
  if (s.streak >= 12 && !reduced) {
    c.save()
    c.globalCompositeOperation = 'lighter'
    const tint = s.remaining ? '#ff8af9' : '#ffce55'
    for (let i = 0; i < 26; i++) {
      const u = (t * 1.6 + i * 0.357 + 10) % 1
      const d = (0.12 + 0.78 * u) * h * 0.47
      const a = i * 43.048 + 0.34 * t
      c.beginPath()
      c.moveTo(x + Math.cos(a) * d * 0.55, y + Math.sin(a) * d * 0.55)
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d)
      c.lineWidth = 1 + (i % 3)
      c.strokeStyle = tint
      c.globalAlpha = 0.74 * (1 - u) ** 1.25
      c.stroke()
    }
    c.restore()
  }
  if (s.streak < 3 || reduced) return
  const hot = Math.min(1, s.streak / 9)
  c.save()
  c.globalCompositeOperation = 'lighter'
  const r = Math.min(120, h * 0.36) * (0.52 + hot * 0.5)
  const g = c.createRadialGradient(x, y, 1, x, y, r * 1.7)
  g.addColorStop(0, '#ffb015b0')
  g.addColorStop(0.42, '#ff500354')
  g.addColorStop(1, '#ff001100')
  c.fillStyle = g
  c.fillRect(x - 2 * r, y - 2 * r, r * 4, r * 4)
  for (let i = 0; i < 32; i++) {
    const f = i / 32,
      wave = Math.sin(9 * t + i * 35),
      a = x - f * r * 2.35,
      b = y + Math.sin(f * 12 - t * 5) * r * 0.08
    const l = r * (0.66 + 0.32 * wave + 0.19 * Math.cos(i * 13 + t * 15)) * (1 - 0.83 * f)
    const v = l * 0.25
    c.fillStyle = i % 3 ? '#ff501574' : '#ffb3208b'
    c.beginPath()
    c.moveTo(a - v, b + 4)
    c.bezierCurveTo(a - 2 * v, b - l * 0.36, a + v * wave, b - l * 0.63, a + wave * v, b - l)
    c.bezierCurveTo(a + v * 1.7, b - l * 0.5, a + v * 1.9, b - l * 0.35, a + v, b + 5)
    c.fill()
  }
  c.restore()
}
export function particles(p, c, x, h, t) {
  c.save()
  const b = p.burst
  if (b && t - b.t < 0.42) {
    const u = Math.max(0, (t - b.t) / 0.42)
    c.strokeStyle = b.cold ? '#79ddff' : b.prize ? '#ff98f0' : '#fff899'
    c.globalAlpha = (1 - u) ** 2
    c.lineWidth = 3 + 9 * (1 - u)
    c.beginPath()
    c.arc(x, b.y ?? h / 2, (0.075 + u * (b.big ? 0.8 : 0.43)) * h, 0, tau)
    c.stroke()
  }
  for (let i = p.sparks.length - 1; i >= 0; i--) {
    const a = p.sparks[i],
      dt = t - a.t,
      u = dt / a.life
    if (u >= 1) {
      p.sparks.splice(i, 1)
      continue
    }
    const d = Math.min(260, h) * 0.61 * (1 - (1 - u) ** 3)
    const px = x + d * a.vx,
      py = a.y + d * a.vy + dt * dt * 130
    c.fillStyle = a.color
    c.globalAlpha = (1 - u) ** 0.75
    if (a.star) {
      star(c, px, py, a.size * 1.6, 4, a.spin + dt * 8)
      c.fill()
    } else {
      c.beginPath()
      c.ellipse(px, py, a.size * 1.25, a.size * 0.36, a.spin, 0, tau)
      c.fill()
    }
  }
  c.restore()
}
