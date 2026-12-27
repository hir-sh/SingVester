import { ovation, resetReaction } from './ovation.js'
import { settle } from './items.js'
import { drawItem, updateItems, trails } from './arcade.js'
import { ui, $, icon, esc, btn, clock } from './common.js'
import { quality, diff, Score, sungNote, duelGap } from './songs.js'
import { threshold, play, inputs } from './mixer.js'
import { ctx } from './audio.js'
import { chartTime } from './timing.js'
import { burst, pickup, aura, particles } from './sparks.js'
import { synchronSeries, synchronBadge, updateBadge, drawLink } from './synchron.js'
import { goalText } from './goals.js'
import { showTime, songTempo } from './venues.js'
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
const colors = ['#ddff3f', '#60ddff']
const width = 5.6,
  marker = 0.24
const number = (n) => n.toLocaleString('de-DE')
function lane(p, i) {
  return (
    '<div class="lane" style="--color:' +
    colors[i] +
    '"><div class="row"><strong class="name">' +
    icon('Mic') +
    esc(p.name) +
    '</strong><span class="itemState" hidden></span><b class="response"></b><span class="combo">' +
    icon('Flame') +
    '<span>0</span><em>×1</em></span><strong class="points">0</strong></div><canvas></canvas><div class="pop"></div><div class="itemPop"></div></div>'
  )
}
function rounded(c, x, y, w, h, r) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}
function draw(p, t, notes) {
  const { canvas, history, color } = p
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    scale = Math.min(devicePixelRatio, 2)
  if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
    canvas.width = Math.round(w * scale)
    canvas.height = Math.round(h * scale)
  }
  const c = canvas.getContext('2d')
  c.setTransform(scale, 0, 0, scale, 0, 0)
  c.clearRect(0, 0, w, h)
  const x = (s) => w * (marker + (s - t) / width),
    bar = Math.min(h * 0.089, 24)
  const min = Math.min(...notes.map((n) => n.m)),
    max = Math.max(...notes.map((n) => n.m))
  const center = notes.length ? (min + max) / 2 : 60
  p.center ??= center
  p.center += (center - p.center) * 0.09
  const unit = Math.min(h / 13, h / Math.max(1, max - min + 5))
  const y = (m) => Math.max(10, Math.min(h - 10, h / 2 - (m - p.center) * unit))
  c.fillStyle = '#ffffff15'
  for (let i = 1; i < 6; i++) c.fillRect(0, (h * i) / 6, w, 1)
  for (const n of notes) {
    const l = x(n.t),
      a = y(n.m) - bar / 2,
      d = Math.max(4, (n.d * w) / width - 3)
    const future = n.t + n.d > t
    if (future && !n.free) {
      c.fillStyle = '#0c0819cb'
      rounded(c, l - 1, a - 1, d + 2, bar + 4, bar / 2 + 1)
    }
    c.fillStyle = n.free ? '#ffffff24' : future ? '#c5bcdcbd' : '#ffffff39'
    rounded(c, l, a, d, bar, bar / 2)
    if (future && !n.free) {
      c.fillStyle = '#f4f3ffb0'
      rounded(c, l + 2, a + 1, Math.max(1, d - 4), Math.max(1, bar * 0.24), bar * 0.11)
    }
    if (!n.free && t >= n.t && t <= n.t + n.d) {
      const recent = history.at(-1)
      const matched = recent?.good && recent.t >= n.t && t - recent.t < 0.18
      c.shadowColor = color
      c.shadowBlur = matched ? 14 : 0
      c.fillStyle = matched ? color : '#f9f8ff'
      rounded(c, l, a, Math.max(3, Math.min(d, x(t) - l)), bar, bar / 2)
      c.shadowBlur = 0
    }
  }
  for (const n of notes) {
    const prize = p.score.prizes.get(n)
    if (n.t + n.d < t) continue
    const id = p.score.tokens.get(n)
    if (id) {
      const size = Math.min(33, Math.max(14, h * 0.144))
      // Keep the pitch cursor visible as the token reaches it.
      const rise = Math.min(1, Math.max(0, 1 - (n.t + n.d * 0.5 - t) / 0.32))
      const pos = y(n.m)
      drawItem(
        c,
        id,
        x(Math.max(t, n.t + n.d * 0.5)),
        pos + (pos > h * 0.5 ? -1 : 1) * rise * size * 1.72,
        size,
        t,
      )
    }
    if (!prize) continue
    pickup(c, x(Math.max(t, n.t + n.d * 0.5)), y(n.m), Math.min(32, Math.max(14, h * 0.137)), prize, t)
  }
  c.fillStyle = '#ffffff75'
  c.fillRect(x(t), 0, 2, h)
  while (history[0]?.t < t - width * marker) history.shift()
  c.lineCap = 'round'
  c.lineWidth = Math.max(4, bar * 0.48)
  let prev
  for (const point of history) {
    if (prev && point.t - prev.t < 0.095) {
      c.beginPath()
      c.moveTo(x(prev.t), y(prev.m))
      c.lineTo(x(point.t), y(point.m))
      c.strokeStyle = point.good ? color : '#ff5588'
      c.stroke()
    }
    prev = point
  }
  const live = prev && performance.now() - prev.received < 190
  const target = notes.find((n) => t <= n.t + n.d)
  const pos = live ? y(prev.m) : y(target?.m ?? p.center)
  aura(p, c, w, h, x(t), pos, t)
  if (p.waveAt != null) {
    if (t - p.waveAt > 1) p.waveAt = null
    else drawLink(c, w, h, marker, t - p.waveAt, p.bottomEdge)
  }
  particles(p, c, x(t), h, t)
  trails(p, c, w, h, x(t), pos, t)
  ovation(p, c, x(t), h, t)
  c.fillStyle = live ? (prev.good ? color : '#ff5588') : '#fff'
  c.shadowColor = c.fillStyle
  c.shadowBlur = 18
  c.beginPath()
  c.arc(x(t), pos, bar * 0.75, 0, Math.PI * 2)
  c.fill()
  c.shadowBlur = 0
  c.fillStyle = '#181326'
  c.beginPath()
  c.arc(x(t), pos, bar * 0.31, 0, Math.PI * 2)
  c.fill()
}
export function game(
  track,
  buffer,
  singers,
  demo,
  team,
  onEnd,
  lost,
  solo = false,
  previous = null,
  arcade = true,
) {
  Object.assign(showTime, {
    cue: -Infinity,
    t: -3,
    energy: 0,
    flash: 0,
    bpm: songTempo(track),
    bass: 0,
    finale: false,
  })
  const players = singers.map((s, i) => ({
    ...s,
    color: colors[i],
    history: [],
    sparks: [],
    score: new Score(track.notes, { arcade, versus: !team && !solo && singers.length === 2 }),
  }))
  const scores = players.map((p) => p.score)
  const sync =
    team && players.length === 2 && (demo || players[0].input.source !== players[1].input.source)
      ? synchronSeries(players[0].score, players[1].score)
      : null
  const duel = !team && !solo && (previous || players.length === 2)
  const lines = []
  for (const n of track.notes) {
    if (lines.at(-1)?.[0].line !== n.line) lines.push([])
    lines.at(-1).push(n)
  }
  document.body.className = calm ? 'playing' : 'playing opening'
  ui.innerHTML =
    '<header><div class="trackTitle">' +
    icon('AudioLines') +
    '<span>' +
    esc(track.title) +
    '</span></div><div class="row">' +
    (demo ? '<b>Vorschau</b>' : '') +
    (sync ? synchronBadge : '') +
    (duel
      ? '<div id="duelLead" title="Punktabstand bei gleicher Notenzahl"><i></i><b>Gleichstand</b></div>'
      : '') +
    (team ? '<b id="team"></b>' : solo ? '<b id="soloGoal"></b>' : '') +
    '<span id="time"></span>' +
    btn('pause', 'Pause', 'Pause', 'round') +
    '</div></header><div class="timeline"><b></b></div><main class="stage">' +
    players.map(lane).join('') +
    '</main><div id="lyrics"><div></div><p></p></div><div id="count"></div>'
  players.forEach((p, i) => {
    p.node = document.querySelectorAll('.lane')[i]
    if (previous) {
      p.color = colors[1]
      p.node.style.setProperty('--color', colors[1])
    }
    p.bottomEdge = i === 0
    p.canvas = p.node.querySelector('canvas')
    p.input?.drain()
  })
  let previewAt = -3,
    offset = -3,
    active,
    stopped = false,
    frame,
    oldLine,
    wall = performance.now(),
    grace = wall
  const soloGoal = $('#soloGoal'),
    badge = $('#synchron'),
    text = $('#lyrics div'),
    next = $('#lyrics p'),
    count = $('#count')
  const race = $('#duelLead')
  let lastGap = 0
  if (soloGoal) soloGoal.textContent = goalText(players[0].score)
  let fitWidth,
    fitHeight,
    previousCount,
    previousFrame = performance.now()
  function lyrics(t) {
    const index = lines.findIndex((line) => line.at(-1).t + line.at(-1).d + 0.14 > t)
    const line = lines[index]
    if (index !== oldLine) {
      oldLine = index
      text.innerHTML = line ? line.map((n) => '<span>' + esc(n.text) + '</span>').join('') : ''
      next.textContent =
        lines[index + 1] && index !== -1 ? lines[index + 1].map((n) => n.text).join('') : ''
      fitWidth = null
    }
    if (fitWidth !== innerWidth || fitHeight !== innerHeight) {
      fitWidth = innerWidth
      fitHeight = innerHeight
      for (const row of [text, next]) {
        row.style.fontSize = ''
        if (row.scrollWidth > row.clientWidth && row.clientWidth > 0)
          row.style.fontSize =
            ((parseFloat(getComputedStyle(row).fontSize) * row.clientWidth) / row.scrollWidth) * 0.98 +
            'px'
      }
    }
    line?.forEach((n, j) => {
      const state = t < n.t ? '' : t < n.t + n.d ? 'now' : 'sung'
      if (text.children[j].className !== state) text.children[j].className = state
    })
    const wait = (line?.[0].t ?? 0) - t
    const digit =
      t < 0 ? Math.min(3, Math.ceil(-t)) : wait > 4 ? 'Einsatz in ' + Math.ceil(wait) + ' s' : ''
    if (previousCount !== digit) {
      previousCount = digit
      count.textContent = digit
      count.className = typeof digit === 'number' ? 'number' : ''
      if (digit && !calm) {
        count.getAnimations().forEach((a) => a.cancel())
        count.animate(
          [
            { scale: 1.26, opacity: 0.18 },
            { scale: 0.92, opacity: 1, offset: 0.46 },
            { scale: 1, opacity: 1 },
          ],
          { duration: 320, easing: 'ease-out' },
        )
      }
    }
    const previous = (index === -1 ? lines.at(-1) : lines[index - 1])?.at(-1)
    const breakStart = previous ? previous.t + previous.d : 0
    const breakLength = (line?.[0].t ?? track.duration) - breakStart
    const showBreak =
      breakLength > 7 && t >= breakStart + 0.42 && (line?.[0].t ?? track.duration) - t > 3.9
    const opening = (t < -1.6 || showBreak) && !calm
    if (document.body.classList.contains('opening') !== opening)
      document.body.classList.toggle('opening', opening)
    if (t < 0) count.style.setProperty('--remaining', Math.min(1, -t / 3) * 360 + 'deg')
  }
  function tick() {
    const now = performance.now(),
      graph = ctx.currentTime,
      raw = graph - active.base
    const t = raw - Math.min(0.45, (ctx.outputLatency || 0) + (ctx.baseLatency || 0))
    showTime.t = t
    const intensity =
      players.reduce(
        (sum, p) => sum + Math.min(1, p.score.streak / 8 + (p.score.remaining ? 0.3 : 0)),
        0,
      ) / players.length
    const delta = Math.min(0.12, (now - previousFrame) / 1000)
    previousFrame = now
    const decay = Math.exp(-delta * 6)
    showTime.energy += (intensity - showTime.energy) * (1 - decay)
    showTime.flash *= decay
    showTime.finale =
      t >= 0 &&
      track.duration - t < Math.min(track.duration * 0.29, 6) &&
      (intensity > 0.35 || showTime.finale)
    if (document.body.classList.contains('encore') !== showTime.finale)
      document.body.classList.toggle('encore', showTime.finale)
    const bands = (showTime.bands = active.spectrum())
    showTime.bass = t < 0 ? 0 : Math.min(1, Math.max(0, (bands[0] + bands[1]) * 0.94 - 0.46))
    const preview = []
    if (demo)
      while (previewAt <= t) {
        preview.push({ at: previewAt, time: now })
        previewAt += 0.015
      }
    const notes = track.notes.filter((n) => n.t + n.d > t - 1.6 && n.t < t + 4.4)
    let updated = false
    const deadlines = []
    for (const [i, p] of players.entries()) {
      const samples = demo ? preview : p.input.drain().sort((a, b) => a.time - b.time)
      if (!demo && now - grace > 2000 && (!p.input.latest() || now - p.input.latest().time > 1600)) {
        lost()
        return
      }
      for (const v of samples) {
        if (v.time < wall - 25) continue
        const at = demo ? v.at : chartTime(v, graph, now, active.base, p.input.latency)
        const n = (demo ? track.notes : notes).find((n) => at >= n.t && at <= n.t + n.d)
        const m = demo
          ? n
            ? n.m +
              Math.sin(t * 7 + i) * 0.3 +
              (i === 1 &&
              ((at >= 1.8 && at < (p.score.versus && p.score.notes.length > 16 ? 5.85 : 6.9)) ||
                (p.score.versus &&
                  (n === p.score.notes[14] ||
                    n === p.score.notes[22] ||
                    n === p.score.notes[26] ||
                    n === p.score.notes[30])))
                ? 3.5
                : 0)
            : null
          : sungNote(v, n, threshold(p.input, track))
        if (m == null) continue
        if (at >= (p.resumeFrom ?? -Infinity)) p.score.add(at, m)
        const ref = n || notes.find((n) => at < n.t)
        const target = ref?.m ?? 60
        const deviation = diff(m, target)
        const good = !n || n.free || quality(m, n) > 0.55
        if (!p.history.length || at > p.history.at(-1).t)
          p.history.push({ t: at, m: target + deviation, good, received: now })
        if (n && !good && now - (p.feedbackTime || 0) > 240) {
          p.node.querySelector('.response').textContent = deviation > 0 ? '↓ Tiefer' : '↑ Höher'
          p.node.querySelector('.response').className = 'response off'
        }
      }
      deadlines.push(demo ? t : raw - p.input.latency - (p.input.phone ? 0.18 : 0.06))
    }
    const { results, rebuild: rebuildSync } = settle(scores, deadlines)
    for (const [i, p] of players.entries()) {
      const result = results[i]
      const q = (sel) => p.node.querySelector(sel)
      if (result !== null) {
        updated = true
        if (soloGoal) soloGoal.textContent = goalText(p.score)
        if (
          p.score.index !== p.lastBurst &&
          p.score.streak > 0 &&
          [7, 12, 24, 36, 48].includes(p.score.streak) &&
          t - showTime.cue > 1.8
        )
          showTime.cue = t
        burst(p, result, t)
        updateItems(p, players[1 - i], t)
        p.node.classList.toggle('legend', p.score.streak >= 12)
        if (result > 0.85) showTime.flash = p.score.lastPrize ? 1 : 0.52
        p.node.classList.toggle('hot', p.score.streak >= 3)
        p.node.classList.toggle('iced', p.score.cold >= 2 || p.score.frost > 0)
        p.node.classList.toggle('prism', p.score.remaining > 0)
        const perfect = result >= 0.87,
          good = result >= 0.55
        q('.points').textContent = number(p.score.score)
        q('.combo span').textContent = p.score.streak
        q('.combo em').textContent =
          '×' +
          p.score.mult +
          (p.score.remaining && !p.score.frost ? ' · ' + p.score.remaining + '♪' : '')
        q('.response').textContent = perfect
          ? 'Perfekt!'
          : good
            ? 'Stark!'
            : result > 0.15
              ? 'Fast!'
              : 'Daneben'
        q('.response').className = 'response ' + (good ? '' : 'off')
        p.feedbackTime = now
        if (good && !calm) {
          q('.combo').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
            duration: 225,
          })
        }
      }
      if (
        now - (p.feedbackTime || 0) > 1000 &&
        (!p.history.some((s) => s.received > now - 90) || p.history.at(-1)?.good)
      )
        q('.response').textContent = ''
      draw(p, t, notes)
    }
    if (race && updated) {
      const { gap, left } = duelGap(previous || players[0].score, players.at(-1).score)
      const leader = gap > 0 ? 0 : 1
      race.firstChild.style.setProperty('--left', left + '%')
      if (gap !== lastGap) {
        race.lastChild.textContent = gap
          ? 'P' + (leader + 1) + ' +' + number(Math.abs(gap))
          : 'Gleichstand'
        race.style.color = gap ? colors[leader] : 'white'
        if (lastGap * gap < 0 && !matchMedia('(prefers-reduced-motion: reduce)').matches)
          race.animate([{ transform: 'scale(1.23)' }, { transform: 'scale(1)' }], { duration: 480 })
        lastGap = gap
      }
    }
    if (sync) {
      const wave = sync.update(rebuildSync)
      updateBadge(badge, sync.stats.streak, wave)
      if (wave) {
        players.forEach((p) => (p.waveAt = t))
        showTime.flash = 1
        if (t - showTime.cue > 1.8) showTime.cue = t
      }
    }
    if (team)
      $('#team').textContent =
        'Team ' + number(Math.round(players.reduce((sum, p) => sum + p.score.score, 0) / players.length))
    $('#time').textContent = clock(Math.ceil(Math.max(0, track.duration - Math.max(0, t))))
    $('.timeline b').style.width = Math.min(100, Math.max(0, (t / track.duration) * 100)) + '%'
    lyrics(t)
    if (
      raw >=
      track.duration +
        (demo ? 0.2 : Math.max(...players.map((p) => p.input.latency + (p.input.phone ? 0.85 : 0.22))))
    ) {
      stop()
      const final = settle(
        scores,
        scores.map(() => Infinity),
      )
      sync?.update(final.rebuild)
      onEnd(players, sync?.stats ?? null)
      return
    }
    frame = requestAnimationFrame(tick)
  }
  function pause() {
    if (!active) return
    cancelAnimationFrame(frame)
    const pausedAt = active.time()
    // Re-play the sound that may still be travelling to the mic when pausing.
    // Already settled notes remain locked and samples share the original score bins.
    offset = pausedAt > 0 ? Math.max(0, pausedAt - 1.25) : pausedAt
    previewAt = offset
    for (const p of players) {
      const last = p.score.notes[p.score.index - 1]
      p.resumeFrom = Math.max(last ? last.t + last.d : 0, pausedAt - (demo ? 0 : p.input.latency) - 0.3)
      p.history.length = 0
      p.sparks.length = 0
      p.burst = null
      p.waveAt = null
      p.impact = null
      resetReaction(p)
      p.node
        .querySelector('.itemPop')
        .getAnimations()
        .forEach((a) => a.cancel())
      p.node
        .querySelector('.pop')
        .getAnimations()
        .forEach((a) => a.cancel())
    }
    document.querySelectorAll('.projectile').forEach((el) => el.remove())
    showTime.cue = -Infinity
    active.stop()
    active = null
  }
  function resume() {
    if (stopped || active) return
    wall = grace = performance.now()
    active = play(track, buffer, Math.min(offset, track.duration - 0.01))
    frame = requestAnimationFrame(tick)
  }
  function stop() {
    pause()
    stopped = true
  }
  resume()
  function missing(changed) {
    const connected = inputs().filter(Boolean)
    return (
      !demo &&
      players.some(
        (p) => p.input.source === changed || !connected.some((i) => i.source === p.input.source),
      )
    )
  }
  return { pause, resume, stop, missing }
}
