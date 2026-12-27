// Each Score uses the same song-aligned bins, already corrected for its mic's own latency.
// Two good individual notes are insufficient if the singers covered different halves.
export function synchronSeries(a, b) {
  let index = 0,
    lastWave = -1
  const stats = { best: 0, streak: 0, hits: 0, total: a.notes.length }
  function update(rebuild = false) {
    if (rebuild) {
      index = 0
      stats.best = stats.streak = stats.hits = 0
    }
    const settled = Math.min(a.index, b.index)
    let wave = false
    while (index < settled) {
      const first = a.frames[index],
        second = b.frames[index]
      let overlap = 0
      for (let j = 0; j < first.length; j++) overlap += Math.min(first[j], second[j])
      index++
      // Same tolerance and hit threshold as Score.advance; a miss resets only the shared streak.
      if ((overlap / first.length) * 1.14 < 0.55) {
        stats.streak = 0
        continue
      }
      stats.hits++
      stats.streak++
      stats.best = Math.max(stats.best, stats.streak)
      if (stats.streak % 4 === 0 && index > lastWave) {
        lastWave = index
        wave = true
      }
    }
    return wave
  }
  return { stats, update }
}

export const synchronBadge =
  '<div id="synchron" style="display:grid;gap:.22em;white-space:nowrap;color:var(--cyan);font-variant-numeric:tabular-nums"><b>Synchron 0</b><div style="display:flex;gap:.22em">' +
  '<i style="flex:1;height:.28em;border-radius:1em;background:#ffffff38"></i>'.repeat(4) +
  '</div></div>'

export function updateBadge(badge, streak, wave) {
  const title = 'Synchron ' + streak
  if (badge.firstChild.textContent !== title) {
    badge.firstChild.textContent = title
    const filled = streak ? ((streak - 1) % 4) + 1 : 0
    const segments = badge.lastChild.children
    for (let i = 0; i < segments.length; i++) {
      segments[i].style.background =
        i < filled ? 'linear-gradient(90deg,var(--acid),var(--cyan))' : '#ffffff38'
    }
  }
  if (wave && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    badge.animate(
      [
        { transform: 'scale(1.2)', color: '#fff', textShadow: '0 0 .45em var(--cyan)' },
        { transform: 'scale(1)', color: 'var(--cyan)' },
      ],
      { duration: 570 },
    )
}

// Mirrored crests run along the two inside edges, leaving the notes and pitch trace legible.
export function drawLink(c, w, h, marker, age, bottom) {
  if (age < 0 || age > 1 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  c.save()
  if (bottom) {
    c.translate(0, h)
    c.scale(1, -1)
  }
  const fade = 1 - age * age
  c.globalAlpha = fade
  const palette = c.createLinearGradient(0, 0, w, 0)
  palette.addColorStop(0, '#e1ff39')
  palette.addColorStop(0.5, '#fff')
  palette.addColorStop(1, '#5be6ff')
  c.fillStyle = palette
  c.shadowColor = bottom ? '#e1ff39' : '#5be6ff'
  c.shadowBlur = 9
  const front = 1 - (1 - age) ** 2
  for (let i = 0; i < 104; i++) {
    const x = i / 104
    const distance = x > marker ? (x - marker) / (1 - marker) : (marker - x) / marker
    const pulse = 1 - Math.abs(distance - front) * 5
    if (pulse > 0)
      c.fillRect(x * w, 0, w / 145, 2 + pulse * h * (0.065 + 0.06 * Math.sin(i * 17 + age * 7) ** 2))
  }
  c.restore()
}
