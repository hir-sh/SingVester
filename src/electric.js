// One branching discharge between the two markers. No full-screen white flash.
export function bolt(x, y, dy) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('class', 'projectile lightning')
  svg.setAttribute('aria-hidden', 'true')
  const span = Math.min(x * 0.36, Math.abs(dy) * 0.39)
  const point = (i) => [
    x + (x * 0.47 + span * Math.sin(i * 7.9) * 0.39) * Math.sin((i * Math.PI) / 14),
    y + (i * dy) / 14,
  ]
  let path = 'M' + point(0),
    forks = ''
  for (let i = 1; i <= 14; i++) {
    const [a, b] = point(i)
    path += 'L' + a + ',' + b
    if (i > 1 && i < 13 && i % 2 === 0) {
      const d = (i % 4 ? 1 : -1) * span
      forks +=
        'M' +
        a +
        ',' +
        b +
        'l' +
        d * 0.35 +
        ',' +
        dy * 0.08 +
        ' ' +
        -d * 0.09 +
        ',' +
        dy * 0.013 +
        ' ' +
        d * 0.47 +
        ',' +
        dy * 0.1
    }
  }
  svg.innerHTML =
    '<g stroke-linejoin="round" fill="none">' +
    [
      [path + forks, '#913afa', 23, 0.3],
      [path + forks, '#896dff', 11, 0.66],
      [path + forks, '#ffec3c', 5, 1],
      [path, '#fff', 3, 1],
      [forks, '#fff', 2, 0.95],
    ]
      .map(
        ([d, color, w, a]) =>
          '<path d="' + d + '" stroke="' + color + '" stroke-width="' + w + '" opacity="' + a + '"/>',
      )
      .join('') +
    '</g>'
  document.getElementById('ui').append(svg)
  const hide = dy > 0 ? 'inset(0 0 calc(100% - ' + y + 'px) 0)' : 'inset(' + y + 'px 0 0 0)'
  const a = svg.animate(
    [
      { clipPath: hide, opacity: 0.2 },
      { clipPath: 'inset(0)', opacity: 1, offset: 0.21 },
      { clipPath: 'inset(0)', opacity: 0.87, offset: 0.6 },
      { clipPath: 'inset(0)', opacity: 0 },
    ],
    { duration: 780, easing: 'linear' },
  )
  a.onfinish = a.oncancel = () => svg.remove()
}
const colors = ['#fa75ff', '#6fffea', '#8f82ff', '#ffe755', '#ff6495', '#a0eaff']
function disco(c, w, h, x, t) {
  const r = Math.min(41, h * 0.165),
    cx = x * 0.77,
    cy = r * 1.1
  c.save()
  c.translate(cx, cy)
  for (let i = 0; i < 15; i++) {
    const ang = i * 0.39 + t * 0.67
    const radius = w * 1.12
    c.fillStyle = colors[i % 6] + '36'
    c.beginPath()
    c.moveTo(0, 0)
    c.arc(0, 0, radius, ang, ang + 0.074)
    c.fill()
  }
  for (let i = 1; i < 58; i++) {
    const a = (i * 37.515 + t * 1.6) % 1
    c.fillStyle = colors[i % 6] + 'c9'
    c.fillRect(
      a * w - cx,
      (i % 2 ? 0.06 : 0.94) * h + Math.cos(a * 12 + i) * 0.04 * h - cy,
      5 + (i % 9),
      4 + (i % 5),
    )
  }
  c.beginPath()
  c.arc(0, 0, r, 0, Math.PI * 2)
  c.fillStyle = '#280938'
  c.fill()
  c.strokeStyle = '#fff'
  c.lineWidth = 1.6
  c.stroke()
  c.clip()
  c.rotate(0.17)
  const unit = Math.PI / 9
  for (let row = 0; row < 9; row++) {
    const v = -Math.PI * 0.5 + row * unit
    const a = r * Math.sin(v),
      b = r * Math.sin(v + unit)
    for (let i = 0; i < 18; i++) {
      const u = i * unit + t * 2.35
      if (Math.cos(u + unit * 0.5) < 0) continue
      c.beginPath()
      c.moveTo(Math.sin(u) * r * Math.cos(v), a)
      c.lineTo(Math.sin(u + unit) * r * Math.cos(v), a)
      c.lineTo(Math.sin(u + unit) * r * Math.cos(v + unit), b)
      c.lineTo(Math.sin(u) * r * Math.cos(v + unit), b)
      c.closePath()
      c.fillStyle = (i + 3 * row) % 7 === 0 ? '#fff' : colors[(i + row * 4) % 6]
      c.fill()
      c.strokeStyle = '#290652'
      c.lineWidth = 0.85
      c.stroke()
    }
  }
  c.restore()
}
export function lightShow(s, c, w, h, x, y, t, drawItem) {
  if (!s.disco && !s.comet && !s.magnet) return
  c.save()
  if (s.disco) disco(c, w, h, x, t)
  if (s.magnet) {
    for (let i = 0; i < 4; i++) {
      const u = (i * 0.25 + t * 1.6) % 1
      c.beginPath()
      c.ellipse(x, y, 10 + u * h * 0.44, 6 + u * h * 0.235, -0.32, 0, Math.PI * 2)
      c.lineWidth = 1 + 3 * (1 - u)
      c.globalAlpha = 0.94 - u * 0.82
      c.strokeStyle = i % 2 ? '#ff8aaa' : '#65edff'
      c.stroke()
    }
    c.globalAlpha = 1
    drawItem(c, 'magnet', x * 0.78, h * 0.32, Math.min(28, h * 0.13), t)
  }
  if (s.comet) {
    for (let i = 0; i < 14; i++) {
      const u = (t * 1.64 + 0.381 * i) % 1
      const px = ((i * 0.399) % 1) * w - u * h,
        py = u * h
      c.globalAlpha = Math.sin(u * Math.PI) * 0.74
      c.strokeStyle = i % 2 ? '#ff7b21' : '#ffe267'
      c.lineWidth = 2 + (i % 4)
      c.beginPath()
      c.moveTo(px, py)
      c.lineTo(px + h * 0.21, py - h * 0.21)
      c.stroke()
      c.fillStyle = '#fffbc2'
      c.beginPath()
      c.arc(px, py, 3 + (i % 3), 0, Math.PI * 2)
      c.fill()
    }
  }
  c.restore()
}
