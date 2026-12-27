// Pickups are attached to scored notes, so both microphones get the same opportunities.
export const items = {
  bomb: {
    name: 'Frostbombe',
    tone: '#71e9ff',
    rule: 'Setzt den gegnerischen Multiplikator für zwei Noten auf ×1.',
  },
  zap: {
    name: 'Blitz',
    tone: '#ffe348',
    rule: 'Zieht bei den nächsten drei Bonusnoten je eine Stufe vom gegnerischen Multiplikator ab.',
  },
  shield: {
    name: 'Plasmaschild',
    tone: '#46ffb7',
    rule: 'Blockiert den nächsten Angriff. In Runden ohne Angriffe rettet er einmal die Serie.',
  },
  rocket: { name: 'Rakete', tone: '#ff7845', rule: 'Verdoppelt die Punkte der nächsten zwei Noten.' },
  tomato: { name: 'Tomate', tone: '#ff6366', rule: 'Blockiert die nächste Discokugel der Gegenseite.' },
  disco: {
    name: 'Discokugel',
    tone: '#f693ff',
    rule: 'Die nächsten drei Noten zählen ×2, dann ×3 und zuletzt ×4.',
  },
  magnet: { name: 'Magnet', tone: '#65d9ff', rule: 'Beim nächsten goldenen Stern reichen schon 50 %.' },
  comet: {
    name: 'Komet',
    tone: '#ffcf55',
    rule: 'Verdreifacht die nächste Note, wenn sie perfekt ist (ab 87 %).',
  },
}
export function itemAt(i, count, versus) {
  if (i >= count - 1) return null
  switch (i % 16) {
    case 2:
      return i % 32 === 18 ? 'comet' : i + 3 < count ? 'magnet' : null
    case 6:
      if (i % 32 === 22 && i + 3 < count) return versus ? 'tomato' : null
      return versus ? 'bomb' : null
    case 8:
      return i % 32 === 24 ? 'disco' : 'rocket'
    case 10:
      return !versus || i + 5 < count ? 'shield' : null
    case 14:
      return versus ? 'zap' : null
    default:
      return null
  }
}
export const isAttack = (id) => id === 'bomb' || id === 'zap' || id === 'tomato'
// These windows never overlap. Share the same factors with perfect-score normalization.
export const bonuses = { rocket: [2, 2], disco: [2, 3, 4], comet: [3] }
export const boostFactor = (s) => (s.disco ? bonuses.disco[3 - s.disco] : s.rocket ? 2 : 1)
export function resetItems(score) {
  score.shield = false
  score.magnet = score.comet = score.tomato = false
  score.disco = 0
  score.frost = score.zap = score.rocket = score.strikes = score.blocks = 0
  score.discharging = false
  score.event = null
}
export function rating(bins) {
  return Math.min(1, (bins.reduce((s, x) => s + x, 0) / bins.length) * 1.14)
}
export function stepItems(score, rival, i, value) {
  const id = score.items[i],
    got = value >= 0.72
  const status = (kind, type = id) => {
    score.event = { kind, type, index: i }
  }
  if (score.frost) score.frost--
  if (score.discharging) score.zap--
  if (score.rocket) score.rocket--
  if (score.disco) score.disco--
  if (score.comet) {
    if (value >= 0.87) status('perfect', 'comet')
    score.comet = false
  }
  let saved = false
  if (score.shield && !score.versus && value < 0.55 && score.streak) {
    score.shield = false
    score.blocks++
    saved = true
    status('saved', 'shield')
  }
  if (!id) return saved
  if (id === 'disco' && score.tomato) {
    score.tomato = false
    status('denied', 'tomato')
    return saved
  }
  if (got) score.collected++
  if (isAttack(id)) {
    const other = rating(rival.frames[i]) >= 0.72
    if (got && other) status('clash')
    else if (got) status('launch')
    else if (other) {
      if (score.shield) {
        score.shield = false
        score.blocks++
        status('block')
      } else {
        if (id === 'bomb') score.frost = 2
        else if (id === 'tomato') score.tomato = true
        else score.zap = 3
        score.strikes++
        status('hit')
      }
    }
  } else if (got) {
    if (id === 'shield') score.shield = true
    if (id === 'rocket') score.rocket = 2
    if (id === 'disco') score.disco = 3
    if (id === 'magnet') score.magnet = true
    if (id === 'comet') score.comet = true
    status('equip')
  }
  return saved
}
// Late packets can change both sides of a contested note. Replay from the same raw bins
// without emitting a second projectile, using the slower input's settlement watermark.
export function settle(scores, times) {
  const battle = scores.length === 2 && scores.every((s) => s.versus)
  const rebuild = scores.some((s) => s.dirty)
  if (battle && rebuild) for (const s of scores) s.dirty = true
  const through = Math.min(...times)
  const results = scores.map((s, i) =>
    s.advance(battle ? through : times[i], battle ? scores[1 - i] : null),
  )
  return { results, rebuild }
}
