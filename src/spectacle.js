const tau = 2 * Math.PI
const random = (i) => Math.abs(Math.sin(i * 15.857 + 5.73) * 8547.234) % 1
const clamp = (x) => Math.min(1, Math.max(0, x))
const palettes = {
  city: ['#f551ab', '#ffb43e', '#ffe693', '#a287ff'],
  orbit: ['#976eff', '#61f8ff', '#ff67ed', '#d5edff'],
  alps: ['#86fff3', '#97caff', '#bfffff', '#fff'],
  festival: ['#ff5124', '#ffc329', '#ffe8a6', '#ec3374'],
  gold: ['#fff1c0', '#f5903b', '#ffcb39', '#fff'],
}
function glitter(c, x, y, r) {
  c.beginPath()
  c.moveTo(x, y - r)
  c.quadraticCurveTo(x, y, x + r * 0.66, y)
  c.quadraticCurveTo(x, y, x, y + r)
  c.quadraticCurveTo(x, y, x - r * 0.66, y)
  c.quadraticCurveTo(x, y, x, y - r)
  c.fill()
}
// Set pieces are shaped around the wings. Notes, HUD and lyrics always render in front.
export function spectacle(c, w, h, state, time, playing, center) {
  const key = state.venue
  const phase = (time * state.bpm) / 60
  const energy = playing ? state.energy : 0.38
  const end = playing && state.finale
  const beat = playing ? state.bass : 0.5 + 0.5 * Math.cos(tau * phase)
  const age = time - state.cue
  const show = playing && age >= 0 && age < 2.1
  const power = show ? Math.sin(Math.PI * Math.sqrt(age / 2.1)) : 0
  const pal = end ? palettes.gold : palettes[key]
  const strength = end ? 1 : Math.max(power, energy * 0.56)
  c.save()
  c.globalCompositeOperation = 'lighter'
  if (key === 'alps') {
    // Drifting six-point crystals in two depth layers.
    for (let i = 1; i <= 86; i++) {
      const depth = random(i + 72)
      const x = (random(i) * w + Math.cos(i + time * 0.64) * h * 0.06 + w) % w
      const y = ((random(i + 21) + time * (0.037 + 0.044 * depth) + 8) % 1) * h
      const r = (0.002 + 0.008 * depth ** 3) * h
      c.globalAlpha =
        (playing ? 0.43 : 0.88) * (0.14 + 0.8 * depth) * (x < w * 0.45 && !playing ? 0.12 : 1)
      c.fillStyle = pal[i % 4]
      if (i % 5 === 0) glitter(c, x, y, r * 1.35)
      else if (i % 3 === 0) {
        c.beginPath()
        c.strokeStyle = pal[i % 4]
        c.lineWidth = 1.2
        for (let j = 0; j < 3; j++) {
          const a = (j * tau) / 6 + i + time * 0.84,
            dx = r * Math.cos(a),
            dy = r * Math.sin(a)
          c.moveTo(x - dx, y - dy)
          c.lineTo(x + dx, y + dy)
        }
        c.stroke()
      } else c.fillRect(x, y, r * 0.54, r * 0.54)
    }
  } else if (key === 'orbit') {
    // A travelling aperture, drawn as broken arcs with parallax against the star field.
    for (let i = 0; i < 4; i++) {
      const u = (time * 0.31 + i / 4 + 5) % 1
      const r = h * (0.12 + u * u * 0.86)
      c.strokeStyle = pal[i]
      c.lineWidth = 0.9 + u * 4
      c.globalAlpha = Math.sin(u * Math.PI) * (0.19 + strength * 0.38)
      c.beginPath()
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8 + (i % 2 ? -1 : 1) * time * 0.21
        c.moveTo(w * center + r * Math.cos(a), h * 0.47 + r * Math.sin(a))
        c.arc(w * center, h * 0.47, r, a, a + 0.09 + 0.27 * beat)
      }
      c.stroke()
    }
  } else if (key === 'city') {
    // Receding synthwave grid under the skyline.
    const horizon = h * 0.795
    c.strokeStyle = pal[0]
    c.lineWidth = 1.55
    c.globalAlpha = 0.25 + 0.18 * strength
    c.beginPath()
    for (let j = -14; j <= 14; j++) {
      c.moveTo(w * center + w * j * 0.028, horizon)
      c.lineTo(w * center + w * j * 0.092, h)
    }
    for (let i = 0; i < 12; i++) {
      const f = (i + ((phase * 0.53 + 32) % 1)) / 12
      const y = horizon + (h - horizon) * f * f
      c.moveTo(0, y)
      c.lineTo(w, y)
    }
    c.stroke()
  } else {
    // Embers lift from the footlights.
    for (let i = 0; i < 112; i++) {
      const age = (random(i) + time * (0.31 + 0.46 * random(i + 8)) + 8) % 1
      const x = (random(i + 31) + 0.03 * Math.sin(age * 3 + i)) * w
      const y = h * (0.88 - age * (0.44 + strength * 0.38))
      c.globalAlpha = (1 - age) * (0.6 + beat * 0.31)
      c.fillStyle = pal[i % 4]
      c.fillRect(x, y, 1.9, 1.5 + random(i - 2) * 6)
    }
  }
  if (!playing) {
    c.restore()
    return
  }
  if (strength > 0.03) {
    // Paired fountains. Use a smooth envelope instead of a full-screen flash.
    for (let side = 0; side < 2; side++) {
      const sign = side ? -1 : 1,
        origin = side ? w : 0
      const x0 = origin + sign * 0.026 * w
      const col = c.createLinearGradient(0, 0.88 * h, 0, 0.24 * h)
      col.addColorStop(0, pal[2])
      col.addColorStop(0.55, pal[0])
      col.addColorStop(1, 'transparent')
      c.fillStyle = col
      for (let j = 0; j < 6; j++) {
        const top =
          h * (0.79 - (0.27 + 0.38 * strength) * (0.78 + 0.18 * Math.sin(phase * 1.42 + j * 14)))
        const x = x0 + sign * h * (0.02 + j * 0.059) * strength
        c.globalAlpha = (0.28 + 0.32 * beat) * strength
        c.beginPath()
        c.moveTo(x0, 0.84 * h)
        c.lineTo(x, top)
        c.lineTo(x + sign * h * 0.008, top)
        c.closePath()
        c.fill()
      }
      for (let i = 0; i < 65; i++) {
        const life = (random(i + 35) + time * (0.65 + 0.37 * random(i)) + 10) % 1
        const u = life * strength
        const x = x0 + sign * u * (0.39 * random(i + 3) - 0.08) * h
        const y = h * (0.856 - u * (1.06 + 0.6 * random(i - 17)) + life * u * 1.07)
        c.globalAlpha = (1 - life ** 2) * strength
        c.fillStyle = pal[i % 4]
        glitter(c, x, y, (i % 7 === 0 ? 9 : 4) * (1 - life * 0.58))
      }
    }
  }
  if (end || show) {
    // Paper streamers unfold on a milestone, then tumble in a gentle crosswind.
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 116; i++) {
      const u = end ? (time * 0.48 + random(i)) % 1 : clamp((age - random(i) * 0.27) / 1.8)
      if (!u || u === 1) continue
      const side = i % 2 ? 1 : -1
      const x =
        w * (0.5 + side * (0.515 - (0.025 + 0.32 * random(i + 29)) * Math.sin(u * 2.15))) +
        14 * Math.sin(i + time * 5)
      const y = end
        ? h * (u * 1.18 - 0.08)
        : h * (0.78 - u * (1.48 + random(i - 7) * 1.45) + 2.35 * u * u)
      c.save()
      c.globalAlpha = clamp(4 * u) * clamp(4 - 4 * u) * 0.94
      c.translate(x, y)
      c.rotate(i + u * 9)
      c.fillStyle = pal[Math.floor(i / 2) % 4]
      c.fillRect(-3, -5, 2 + 6 * Math.abs(Math.cos(i + 15 * u)), h * (0.008 + 0.015 * random(i + 18)))
      c.restore()
    }
  }
  c.restore()
}
// Pulsing meters behind the microphones on the mode screen.
export function marquee(c, w, h, t) {
  if (w / h < 1.17) return
  const mode = Number(document.body.dataset.mode) || 0
  const r = Math.min(w * 0.193, h * 0.328)
  c.save()
  c.translate(w * 0.7, h * 0.502)
  const spectrum = c.createLinearGradient(-r, 0, r, 0)
  const colors = [
    ['#a675ff', '#ff5298'],
    ['#e1ff39', '#47cdff'],
    ['#36ffda', '#ff54cf'],
  ][mode]
  spectrum.addColorStop(0, colors[0])
  spectrum.addColorStop(1, colors[1])
  c.strokeStyle = spectrum
  c.lineWidth = r * 0.004
  c.globalAlpha = 0.44
  c.beginPath()
  c.arc(0, 0, r, 0, tau)
  c.stroke()
  c.lineWidth = r * 0.009
  for (let i = 0; i < 130; i++) {
    const a = (tau * i) / 130
    const level = Math.sin(6 * a + t * 3) ** 2 * 0.36 + 0.5 * Math.cos(a * 4 - t * 1.6) ** 6 + 0.12
    const length = 0.028 + level * 0.112 * (1 + 0.26 * Math.cos(t * 4.4))
    const x = r * Math.cos(a),
      y = r * Math.sin(a)
    c.globalAlpha = 0.22 + level * 0.33
    c.beginPath()
    c.moveTo(x * 1.032, y * 1.032)
    c.lineTo(x * (1.032 + length), y * (1.032 + length))
    c.stroke()
  }
  c.lineCap = 'round'
  for (let i = 0; i < 3; i++) {
    const start = -t * 0.32 + (i * tau) / 3
    c.lineWidth = 0.014 * r
    c.globalAlpha = 0.71
    c.beginPath()
    c.arc(0, 0, r * 0.951, start, start + 0.35)
    c.stroke()
    c.fillStyle = '#fffd'
    c.beginPath()
    c.arc(Math.cos(start) * 0.951 * r, Math.sin(start) * 0.951 * r, 2.7, 0, tau)
    c.fill()
  }
  c.restore()
}
