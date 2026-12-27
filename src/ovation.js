// The left quarter of each lane is already sung. Keep large crowd reactions there.
const tau = 2 * Math.PI
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const gold = ['#fff5b4', '#ffc329', '#ff782f', '#fff', '#ff4b86']
function shape(c, pts, fill, outline, width = 3) {
  c.beginPath()
  for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
  c.closePath()
  if (outline) {
    c.strokeStyle = outline
    c.lineWidth = width
    c.stroke()
  }
  c.fillStyle = fill
  c.fill()
}
function oval(c, x, y, w, h, tone, a = 0) {
  c.fillStyle = tone
  c.beginPath()
  c.ellipse(x, y, w, h, a, 0, tau)
  c.fill()
}
function star(c, x, y, r, tone, a = 0, n = 5) {
  c.fillStyle = tone
  c.beginPath()
  for (let i = 0; i < 2 * n; i++) {
    const d = i % 2 ? r * (n === 4 ? 0.22 : 0.49) : r
    c.lineTo(x + d * Math.sin(a + (i * Math.PI) / n), y - d * Math.cos(a + (i * Math.PI) / n))
  }
  c.closePath()
  c.fill()
}
function title(c, text, width, y, colors, shade) {
  c.save()
  c.font = '400 41px Anton'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.translate(0, y)
  c.scale(Math.min(1.35, width / c.measureText(text).width), 1)
  c.lineWidth = 10
  c.strokeStyle = '#170a34'
  c.strokeText(text, 0, 4)
  c.strokeStyle = shade
  c.lineWidth = 6
  c.strokeText(text, 0, 3)
  c.lineWidth = 3
  c.strokeStyle = '#220e39'
  c.strokeText(text, 0, 0)
  const g = c.createLinearGradient(0, -16, 0, 20)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  c.fillStyle = g
  c.fillText(text, 0, 0)
  c.restore()
}
function crown(c, u, legend) {
  const t = u * 1.6
  c.save()
  c.rotate(t * 0.33)
  for (let i = 0; i < 24; i++) {
    c.rotate(tau / 24)
    shape(c, [-2, 0, -8, 104 + (i % 3) * 15, 7, 104], i % 2 ? '#ffcd3c52' : '#fff79d27')
  }
  c.restore()
  for (let i = 0; i < 36; i++) {
    const p = (u * 1.8 + i * 0.617) % 1,
      a = i * 13.57
    const d = 25 + 108 * p
    c.save()
    c.translate(Math.sin(a) * d, Math.cos(a) * d + 32 * p * p)
    c.rotate(a + p * 7)
    c.fillStyle = gold[i % 5]
    c.fillRect(-2, -4, 4, 9 * Math.sin(p * 6))
    c.restore()
  }
  c.save()
  c.rotate(-0.108 + Math.sin(7 * t) * 0.032)
  const scale = Math.min(1, u * 7) + 0.26 * Math.sin(u * 19) * Math.exp(-u * 5)
  c.scale(scale, scale)
  for (const sign of [-1, 1]) {
    c.save()
    c.scale(sign, 1)
    c.rotate(-0.09 * Math.sin(t * 9))
    for (let i = 0; i < 3; i++) {
      const dy = i * 13,
        dx = 104 - i * 10
      shape(
        c,
        [14, -12 + dy, dx, -35 + dy, dx - 13, -15 + dy, 26, 3 + dy],
        i ? '#ffcb36' : '#fff4bf',
        '#3b1145',
        5,
      )
      shape(c, [33, -5 + dy, dx - 13, -25 + dy, dx - 19, -19 + dy], '#fff')
    }
    c.restore()
  }
  star(c, 0, -8, 58, '#290d37')
  star(c, 0, -8, 53, '#ff8134')
  star(c, 0, -10, 49, '#ffde47')
  shape(c, [-24, -26, -30, -53, -11, -42, 0, -61, 11, -42, 30, -53, 24, -26], '#ffc532', '#390f46', 5)
  shape(c, [-22, -29, -24, -44, -10, -36, 0, -54, 8, -33], '#fffcd7')
  shape(c, [0, -44, 6, -36, 0, -29, -6, -36], '#f63284')
  for (const x of [-30, 0, 30]) oval(c, x, x ? -53 : -61, 4, 4, '#fff8cf')
  title(
    c,
    legend ? 'LEGENDE!' : 'SUPERSTAR!',
    190,
    3,
    ['#fff', '#fffce0', '#ffda30', '#ff8921'],
    '#d4340a',
  )
  for (let i = -1; i <= 1; i++) star(c, i * 19, 34 - Math.abs(i) * 3, i ? 8 : 11, '#fff9a4', 0.1)
  for (let i = 0; i < 6; i++)
    star(
      c,
      Math.sin(i * 12 + 1) * 89,
      Math.cos(i * 8) * 42,
      8 + 5 * Math.sin(t * 9 + i * 3),
      '#fff',
      t * 2,
      4,
    )
  c.restore()
}
function crowd(c, u) {
  const t = u * 12
  for (let i = 0; i < 5; i++) {
    c.save()
    c.translate(36 * i - 74, 39 + 6 * Math.sin(i * 4 + t))
    c.rotate(0.17 * Math.cos(t + i))
    oval(c, 0, 30, 26, 31, '#151337')
    oval(c, 0, 0, 20, 20, '#170725')
    oval(c, 0, -2, 18, 17, i % 2 ? '#ff8457' : '#ffc044')
    for (const dir of [-1, 1]) {
      oval(c, dir * 7, -5, 6, 2.4, '#310b32', -0.47 * dir)
      oval(c, dir * 6, -1, 2.5, 3, '#310b32')
    }
    oval(c, 0, 8, 6, 5, '#280f32')
    oval(c, 0, 10, 4, 2, '#ff577d')
    c.restore()
  }
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(sign * 89, 2 + Math.sin(t * 1.9 + sign) * 6)
    c.scale(sign, 1)
    c.rotate(0.14 * Math.sin(t))
    shape(
      c,
      [-10, -15, 10, -16, 8, 5, 0, 7, -4, 20, -10, 19, -9, 4, -21, 4, -24, -10],
      '#ff9663',
      '#200b32',
      5,
    )
    shape(c, [7, -18, 18, -19, 18, 6, 8, 6], '#ff3363', '#200b32', 4)
    c.restore()
  }
  c.save()
  c.translate(0, -23 + 4 * Math.cos(t * 1.5))
  c.rotate(-0.1 + 0.05 * Math.sin(t * 2))
  shape(
    c,
    [
      -71, -18, -49, -16, -56, -35, -16, -23, 10, -39, 23, -24, 67, -33, 58, -16, 78, -14, 62, 3, 72, 23,
      37, 19, 23, 38, 12, 22, -18, 26, -32, 41, -35, 23, -74, 26, -61, 7, -78, 0,
    ],
    '#fff',
    '#461133',
    7,
  )
  title(c, 'BUUUH!', 115, 1, ['#ffcb83', '#ff674c', '#ff3569'], '#8d194e')
  c.restore()
}
function comeback(c, u) {
  c.save()
  c.rotate(-0.11)
  for (let i = 0; i < 6; i++) {
    const k = (i / 6 + 1.6 * u) % 1
    c.save()
    c.globalAlpha *= Math.sin(Math.PI * k)
    const y = 70 - 124 * k
    shape(
      c,
      [-62, y + 14, 0, y - 9, 62, y + 14, 62, y + 24, 0, y + 1, -62, y + 24],
      i % 2 ? '#24efd7' : '#afff54',
    )
    c.restore()
  }
  c.translate(0, 32 * Math.exp(-10 * u))
  title(c, 'COMEBACK!', 183, -4, ['#fff', '#dffffc', '#63ffaf', '#19c5ee'], '#5917bd')
  for (let i = 0; i < 10; i++)
    star(
      c,
      Math.sin(i * 8) * 93,
      52 - ((u * 141 + i * 19) % 106),
      4 + 2 * Math.cos(i + u * 6),
      '#fff',
      u * 2,
      4,
    )
  c.restore()
}
function tomato(c, t, thrown) {
  const flight = thrown ? 0.38 : 0.5
  if (t < flight) {
    if (thrown) return
    const k = t / flight
    c.translate(-150 * (1 - k), 95 * (1 - k) - 86 * Math.sin(k * Math.PI))
    c.rotate(k * 6.9)
    const s = 0.48 + 0.65 * k
    c.scale(s, s)
    oval(c, 0, 2, 43, 38, '#340b32')
    oval(c, 0, 2, 39, 34, '#c82235')
    oval(c, -4, -3, 34, 29, '#ff4738')
    oval(c, -20, -9, 6, 12, '#ffc586', 0.6)
    star(c, 3, -27, 21, '#16754b', 0.5, 6)
    star(c, 2, -30, 18, '#8de443', 0.5, 6)
    return
  }
  const u = (t - flight) / 0.94
  c.save()
  const b = Math.min(1, (u + 0.02) * 10) + 0.15 * Math.sin(16 * u) * Math.exp(-3 * u)
  c.scale(b, b)
  for (let i = 0; i < 17; i++) {
    const a = 2.4 * i,
      r = 26 + ((i * 31) % 29)
    oval(
      c,
      Math.cos(a) * r,
      Math.sin(a) * r * 0.72,
      16 + 9 * Math.sin(i * 7),
      6 + 3 * Math.sin(i),
      '#ed2435',
      a,
    )
    const d = 40 + Math.sin(i) * 10 + 60 * u
    oval(c, d * Math.cos(a), d * 0.69 * Math.sin(a) + u * u * 22, 7, 3, '#ff4f32', a)
  }
  oval(c, 0, 2, 58, 33, '#c51834')
  oval(c, -4, -5, 53, 30, '#ff412c')
  for (let i = 0; i < 5; i++) {
    const x = i * 18 - 37,
      len = 18 + u * (24 + 14 * Math.sin(i * 4))
    oval(c, x, len, 4, len, '#ef2631')
  }
  for (let i = 0; i < 14; i++) oval(c, Math.cos(7 * i) * 47, Math.sin(i * 7) * 27, 4, 1.9, '#ffd680', i)
  star(c, -29, -22, 19, '#79db44', 0.38, 6)
  c.rotate(-0.17)
  title(c, 'SPLATSCH!', 142, 2, ['#fff', '#fff3b1', '#ffbc41'], '#9d0d28')
  c.restore()
}
export function react(p, id, t) {
  if (calm) return
  p.reaction = { id, t }
  p.node.dataset.reaction = id
  p.node
    .querySelector('.pop')
    .getAnimations()
    .forEach((a) => a.cancel())
}
export function resetReaction(p) {
  p.reaction = null
  delete p.node.dataset.reaction
}
export function ovation(p, c, x, h, t) {
  const r = p.reaction
  if (!r) return
  const dt = t - r.t,
    food = r.id === 'tomato' || r.id === 'splat'
  const duration = food ? (r.id === 'splat' ? 1.32 : 1.44) : r.id === 'boo' ? 1.12 : 1.55
  if (dt >= duration) {
    resetReaction(p)
    return
  }
  if (dt < 0) return
  const u = dt / duration
  c.save()
  c.translate(x * 0.465, h * 0.49)
  const scale = Math.min(x / 242, h / 147)
  c.scale(scale, scale)
  c.globalAlpha = Math.max(0, Math.min(1, u * 12, (1 - u) * 5))
  if (food) tomato(c, dt, r.id === 'splat')
  else if (r.id === 'comeback') comeback(c, u)
  else if (r.id === 'boo') crowd(c, u)
  else crown(c, u, r.id === 'legend')
  c.restore()
}
