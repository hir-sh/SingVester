import { react } from './ovation.js'
import { bolt, lightShow } from './electric.js'
import { items } from './items.js'
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const paths = {
  tomato:
    '<ellipse cx="32" cy="36" rx="28" ry="24" fill="#bf133c" stroke="#ffe0bd" stroke-width="2"/><ellipse cx="30" cy="33" rx="25" ry="20" fill="#ff372d"/><path d="M12 32Q14 24 20 24" fill="none" stroke="#ffce96" stroke-width="5"/><path d="M30 13L20 6 22 13 10 17 26 19 29 28 36 19 51 20 42 13 45 7 36 11 34 3Z" fill="#93fa53" stroke="#135929" stroke-width="2"/>',
  comet:
    '<path d="M4 36 15 16 15 24 48 3 39 15 63 8 45 37 52 33 32 57Z" fill="#ff5621" stroke="#ff812f"/><path d="M10 41 26 18 27 26 51 16 29 49Z" fill="#ffbc28"/><circle fill="#fff18a" cx="21" cy="43" r="17" stroke="white"/><path d="M21 27 26 39 38 43 26 46 21 58 16 46 6 43 16 39Z" fill="white" stroke="none"/>',
  magnet:
    '<g transform="rotate(38 32 32)"><path d="M8 8H23V36C23 48 41 48 41 36V8H56V36C56 66 8 66 8 36Z" fill="#f53160" stroke="white" stroke-width="2.5"/><path d="M9 10H22V22H9ZM42 10H55V22H42Z" fill="#b8f5ff" stroke="none"/><path d="M13 29Q9 48 26 54" stroke="#ff997b" fill="none"/></g><path fill="#ffff84" stroke="none" d="M36 5 49 1 43 8 50 8 34 20 39 11 32 11Z"/>',
  disco:
    '<defs><clipPath id="ball"><circle cx="32" cy="35" r="26"/></clipPath><linearGradient id="glass" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset=".38" stop-color="#55e2ff"/><stop offset=".73" stop-color="#eb6dff"/><stop offset="1" stop-color="#802ade"/></linearGradient></defs><path d="M32 0V10" stroke="white"/><circle cx="32" cy="35" r="26" fill="url(#glass)" stroke="white" stroke-width="2"/><g clip-path="url(#ball)" stroke="#40118e" stroke-width="2" fill="none"><ellipse cx="32" cy="35" rx="10" ry="27"/><ellipse cx="32" cy="35" rx="20" ry="27"/><path d="M32 4V65M0 16Q32 29 64 16M0 27Q32 39 64 27M0 40Q32 49 64 40M0 51Q32 59 64 51"/></g><path d="M49 1 53 12 64 16 53 19 49 31 45 19 34 16 45 12ZM12 31 15 38 23 41 15 43 12 51 9 43 1 41 9 38Z" stroke="none" fill="white"/>',

  bomb: '<path d="M37 18 Q43 2 52 10" fill="none" stroke="#fdc475" stroke-width="4"/><path d="m52 1 2 6 8-2-5 6 4 5-7-2-3 6-1-6-6-2 6-3z" fill="#ffb02c"/><path fill="#285991" d="m30 19 3-10 12 4-3 12z"/><circle cx="29" cy="37" r="23" fill="url(#ink)" stroke-width="3"/><g stroke="#cfffff" stroke-width="3.3" stroke-linecap="round"><path d="M29 22v30M16 29l26 16m0-16L16 45M24 25l5 4 5-4m-10 24 5-4 5 4M16 35l6-2-1-7m0 22 1-7-6-2m26 0-6 2 1 7m0-22-1 7 6 2"/></g>',
  shield:
    '<path fill="url(#ink)" d="m32 3 25 10v16Q54 50 32 61 10 50 7 29V13z"/><path d="m32 11 17 7v12Q46 44 32 52 19 45 15 30V18z" stroke-width="2" fill="#2adfb5"/><path d="M32 13v37Q20 41 17 30V19z" fill="#afffe4" stroke="none"/><path stroke="#063966" fill="none" stroke-width="5" d="m22 30 7 8 13-15"/>',
  rocket:
    '<g transform="rotate(32 32 32)"><path d="M25 42 17 55 10 46 20 30h24l10 16-7 9-8-13" fill="#e52b51"/><path fill="#fff" d="M32 2Q49 18 42 45H22Q15 18 32 2z"/><path fill="#ff4545" d="M32 3 22 18h20z" stroke="none"/><circle cx="32" cy="28" r="6" fill="#28d4ff" stroke="#233966"/><path d="M24 48 Q24 55 32 63 40 55 40 48z" fill="#ffb827" stroke="#ff6339" stroke-width="2"/></g>',
  zap: '<path d="M14 7h30L32 24h21L19 61l7-25H9z" fill="#ffbe24" stroke-width="4"/><path d="M17 11h20L23 28h19L25 46l6-14H14z" fill="#fff9c8" stroke="none"/>',
}
const icons = {}
for (const [id, body] of Object.entries(paths)) {
  const img = new Image()
  const tone = items[id].tone
  img.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" viewBox="0 0 64 64" stroke="' +
        tone +
        '" stroke-linejoin="round" stroke-width="3"><defs><radialGradient id="ink" cx="30%" cy="20%" r="80%"><stop stop-color="#3785af"/><stop offset="1" stop-color="#090933"/></radialGradient></defs>' +
        body +
        '</svg>',
    )
  icons[id] = img
}
export function token(id) {
  return '<img class="token" alt="" src="' + icons[id].src + '" style="--power:' + items[id].tone + '">'
}
export function drawItem(c, id, x, y, r, t) {
  const image = icons[id]
  if (!image.complete || !image.naturalWidth) return
  c.save()
  c.translate(x, y)
  if (!reduced) c.rotate(0.13 * Math.sin(t * 5))
  const size = r * 1.22 * (reduced ? 1 : 1 + 0.07 * Math.cos(t * 6))
  c.shadowColor = items[id].tone
  c.shadowBlur = 11
  c.fillStyle = '#0f1129ef'
  c.beginPath()
  c.arc(0, 0, size * 0.91, 0, Math.PI * 2)
  c.fill()
  c.shadowBlur = 0
  c.drawImage(image, -size, -size, size * 2, size * 2)
  c.restore()
}
const ring = (c, x, y, r, n, angle) => {
  c.beginPath()
  for (let i = 0; i < n; i++)
    c.lineTo(
      x + r * Math.cos((i * 2 * Math.PI) / n + angle),
      y + r * Math.sin((i * 2 * Math.PI) / n + angle),
    )
  c.closePath()
}
export function trails(p, c, w, h, x, y, t) {
  const s = p.score
  lightShow(s, c, w, h, x, y, reduced ? 0 : t, drawItem)
  if (!s.shield && !s.frost && !s.rocket && !s.zap && !p.impact) return
  c.save()
  const now = reduced ? 0 : t
  const r = Math.min(h * 0.186, 47)
  if (s.shield) {
    c.strokeStyle = '#60ffce'
    c.lineWidth = 2.4
    c.fillStyle = '#00e9ad30'
    ring(c, x, y, r, 6, now * 0.85)
    c.fill()
    c.stroke()
    c.strokeStyle = '#e3fffb99'
    ring(c, x, y, r * 1.22, 6, -now * 0.42)
    c.stroke()
  }
  if (s.rocket) {
    const dye = ['#ff317a', '#ff8027', '#ffe99b']
    c.lineWidth = 3
    for (let i = 0; i < 18; i++) {
      const k = (i * 0.382 + now * 2.35) % 1
      const dy = Math.sin(87 * i) * r * (0.2 + 1.6 * k)
      c.globalAlpha = 1 - k
      c.strokeStyle = dye[i % 3]
      c.beginPath()
      c.moveTo(x - x * k, y + dy)
      c.lineTo(x - x * k - 23, y + dy * 1.14)
      c.stroke()
    }
    c.globalAlpha = 1
    drawItem(c, 'rocket', x - r * 1.74, y, r * 0.58, now)
  }
  if (s.frost) {
    c.fillStyle = '#328fff26'
    c.fillRect(0, 0, w, h)
    c.strokeStyle = '#cef7ff'
    c.lineWidth = 2
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      c.beginPath()
      for (let k = 1; k < 7; k++) {
        const len = r * (0.45 + k * 0.33),
          twist = 0.12 * Math.sin(k * 13 + j * 23)
        c.lineTo(x + len * Math.cos(a + twist), y + len * Math.sin(a + twist))
      }
      c.globalAlpha = 0.6
      c.stroke()
    }
  }
  if (s.zap) {
    c.globalAlpha = 0.84
    c.shadowColor = '#913bfd'
    c.shadowBlur = 8
    for (const side of [-1, 1]) {
      c.lineWidth = 2.5
      c.strokeStyle = '#fffe9b'
      c.beginPath()
      for (let k = 0; k <= 86; k++) {
        const u = k / 86
        const edge = h * (side < 0 ? 0.075 : 0.925)
        const jitter = 0.047 * h * Math.sin(Math.floor(now * 9) * 57 + k * 41)
        c.lineTo(w * u, edge + jitter)
      }
      c.stroke()
    }
  }
  const impact = p.impact
  if (impact && !reduced) {
    const f = (t - impact.start) / 0.67
    if (f >= 1) p.impact = null
    else if (f >= 0) {
      c.globalAlpha = 1 - f
      c.fillStyle = items[impact.type].tone
      for (let i = 0; i < 38; i++) {
        const a = i * 2.4,
          dist = (0.5 + f * (2 + (i % 4))) * r
        const u = x + Math.cos(a) * dist,
          v = impact.y + Math.sin(a) * dist
        ring(c, u, v, (1 - f) * (5 + (i % 8)), 3, a + f * 3)
        c.fill()
      }
    }
  }
  c.restore()
}
function throwItem(from, to, type, splat) {
  if (reduced) return

  const a = from.canvas.getBoundingClientRect(),
    b = to.canvas.getBoundingClientRect()
  const x = a.x + 0.24 * a.width,
    y = a.y + (from.pos ?? a.height * 0.5)
  const dy = b.y + (splat ? b.height * 0.49 : (to.pos ?? b.height * 0.5)) - y
  const dx = splat ? -b.width * 0.24 * 0.535 : 0
  if (type === 'zap') return bolt(x, y, dy)
  const fly = document.createElement('div')
  fly.className = 'projectile'
  fly.innerHTML = token(type)
  if (type === 'tomato') fly.style.filter = 'drop-shadow(0 0 14px #ff3919)'
  fly.style.left = x + 'px'
  fly.style.top = y + 'px'
  document.getElementById('ui').append(fly)
  const anim = fly.animate(
    [
      { transform: 'translate(-50%,-50%) scale(.55)' },
      {
        transform:
          'translate(calc(-50% - 13vw),calc(-50% + ' + dy * 0.5 + 'px)) rotate(-130deg) scale(1.34)',
        offset: 0.52,
      },
      {
        transform:
          'translate(calc(-50% + ' + dx + 'px),calc(-50% + ' + dy + 'px)) rotate(-330deg) scale(.8)',
      },
    ],
    { duration: 420, easing: 'cubic-bezier(.25,.57,.5,1)' },
  )
  anim.onfinish = anim.oncancel = () => fly.remove()
}
export function updateItems(p, other, t) {
  const s = p.score
  const id = s.frost
    ? 'bomb'
    : s.tomato
      ? 'tomato'
      : s.disco
        ? 'disco'
        : s.comet
          ? 'comet'
          : s.magnet
            ? 'magnet'
            : s.rocket
              ? 'rocket'
              : s.zap
                ? 'zap'
                : s.shield
                  ? 'shield'
                  : null
  const count = { bomb: s.frost, disco: s.disco, rocket: s.rocket, zap: s.zap }[id]
  const status = p.node.querySelector('.itemState')
  const value = id + (count || '')
  if (p.badge !== value) {
    p.badge = value
    status.hidden = !id
    status.innerHTML = id
      ? token(id) +
        '<b>' +
        {
          bomb: 'Frost',
          zap: 'Blitz',
          shield: 'Schild',
          rocket: 'Turbo',
          magnet: 'Magnet',
          comet: 'Komet',
          disco: 'Disco',
          tomato: 'Tomate',
        }[id] +
        (count ? ' · ' + count + '♪' : '') +
        '</b>'
      : ''
    status.style.color = items[id]?.tone || ''
    p.node.dataset.item = id || ''
  }
  const e = s.event
  if (!e || e.index <= (p.lastItem ?? -1)) return
  p.lastItem = e.index
  if (e.index < s.index - 2) return
  const incoming = e.kind === 'block' || e.kind === 'hit'
  const splat = e.kind === 'hit' && e.type === 'tomato'
  if (incoming && other) throwItem(other, p, e.type, splat)
  if (splat) react(p, 'splat', t)
  const display = e.kind === 'block' || e.kind === 'saved' ? 'shield' : e.type
  const title = {
    block: 'Geblockt!',
    clash: 'Konter!',
    saved: 'Gerettet!',
    launch: items[e.type].name,
    hit: { bomb: 'Frost!', tomato: 'Erwischt!', zap: 'Gezappt!' }[e.type],
    denied: 'Disco aus!',
    perfect: 'Volltreffer ×3',
    equip: {
      rocket: 'Turbo ×2',
      shield: 'Schild!',
      magnet: 'Magnet!',
      comet: 'Perfekt → ×3',
      disco: 'Disco-Fieber!',
    }[e.type],
  }[e.kind]
  if (!reduced)
    p.impact = { type: display, y: p.pos ?? p.canvas.clientHeight / 2, start: t + (incoming ? 0.33 : 0) }
  const badge = p.node.querySelector('.itemPop')
  badge.getAnimations().forEach((a) => a.cancel())
  badge.innerHTML = token(display) + '<strong>' + title + '</strong>'
  badge.style.setProperty('--power', items[display].tone)
  badge.animate(
    reduced
      ? [{ opacity: 1 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: 'scale(.42) rotate(-8deg)' },
          { opacity: 1, transform: 'scale(1.07) rotate(-4deg)', offset: 0.16 },
          { opacity: 1, transform: 'rotate(-3deg)', offset: 0.76 },
          { opacity: 0, transform: 'translateY(-28%) rotate(-2deg)' },
        ],
    { duration: 1060, delay: incoming && !reduced ? 290 : 0 },
  )
}
