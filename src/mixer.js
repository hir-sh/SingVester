import { capture, ctx, unlock } from './audio.js'
import { hostConnection } from './link.js'
import { options } from './storage.js'
export const settings = options()
export let local = []
export const phones = hostConnection((changed) =>
  document.dispatchEvent(new CustomEvent('deviceschange', { detail: changed })),
)
export function inputs() {
  const free = local.flatMap((dev) => dev.channels.map((channel, j) => ({ dev, channel, j })))
  return phones.map((p, i) => {
    const slot = p ? null : free.shift()
    if (!p && !slot) return null
    const src = p || slot.channel
    const label = p
      ? 'Handy ' + (i + 1)
      : slot.dev.label + (slot.dev.channels.length === 2 ? (slot.j ? ' · R' : ' · L') : '')
    return {
      source: src,
      phone: !!p,
      label,
      latest: () => src.latest,
      drain: () => src.queue.splice(0),
      get measured() {
        return src.measured
      },
      set measured(ms) {
        src.measured = ms
      },
      get latency() {
        return (src.measured ?? settings.offset) / 1000
      },
      info: p
        ? () =>
            (!p.relay && p.ch?.readyState === 'open' ? 'Direkt' : 'HTTPS') +
            ' · ' +
            (p.rtt ?? '…') +
            ' ms RTT'
        : undefined,
    }
  })
}
let generation = 0
export function disconnect() {
  generation++
  local.forEach((d) => d.close())
  local = []
  document.dispatchEvent(new Event('deviceschange'))
}
export async function connect(id = '', stereo = false, second = '') {
  const version = ++generation,
    opened = []
  try {
    if (id && id === second) throw Error('Zwei unterschiedliche Mikrofone wählen.')
    const dev = await capture(id, stereo)
    opened.push(dev)
    if (second && version === generation) {
      const other = await capture(second)
      opened.push(other)
      const sameGroup = dev.groupId && dev.groupId === other.groupId
      if (other.id === dev.id || (!id && sameGroup))
        throw Error('Zwei unterschiedliche Mikrofone wählen.')
    }
    if (version !== generation) {
      opened.forEach((d) => d.close())
      return
    }
    if (opened.some((d) => d.track.readyState !== 'live')) throw Error('Mikrofon nicht mehr verfügbar.')
    for (const device of opened)
      device.track.onended = () => {
        if (!local.includes(device)) return
        local = local.filter((d) => d !== device)
        device.close()
        document.dispatchEvent(new Event('deviceschange'))
      }
    local.forEach((d) => d.close())
    local = opened
    document.dispatchEvent(new Event('deviceschange'))
  } catch (e) {
    opened.forEach((d) => d.close())
    throw e
  }
}
let backing
export async function prepare(track) {
  const ac = unlock()
  if (track.builtin && backing) return backing
  const buffer = await ac.decodeAudioData(
    await (track.builtin ? (await fetch('/beat.wav')).arrayBuffer() : track.file.arrayBuffer()),
  )
  if (track.builtin) backing = buffer
  return buffer
}
// The pitched guide follows the same chart as the note lane, including after a pause.
export function play(track, buffer, start) {
  const base = ctx.currentTime - start
  const music = ctx.createBufferSource(),
    gain = ctx.createGain(),
    lead = ctx.createGain()
  music.buffer = buffer
  music.loop = !!track.builtin
  music.connect(gain)
  // Tap the backing track in parallel. No input samples, playback delay or scoring dependencies.
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  analyser.smoothingTimeConstant = 0.65
  analyser.maxDecibels = -12
  const bins = new Uint8Array(analyser.frequencyBinCount),
    bands = new Float32Array(50)
  music.connect(analyser)
  function spectrum() {
    analyser.getByteFrequencyData(bins)
    for (let i = 0; i < bands.length; i++) {
      const index = Math.min(bins.length - 1, Math.floor(Math.pow(1.115, i)))
      bands[i] = bins[index] / 255
    }
    return bands
  }
  gain.connect(ctx.destination)
  lead.connect(ctx.destination)
  gain.gain.value = settings.volume * 0.008
  lead.gain.value = settings.volume * settings.guide * 0.000018
  const from = Math.max(start, 0)
  music.start(base + from, from)
  gain.gain.setValueAtTime(gain.gain.value, base + Math.max(from, track.duration - 0.7))
  gain.gain.linearRampToValueAtTime(0, base + track.duration)
  music.stop(base + track.duration)
  let next = 0
  function schedule() {
    while (next < track.notes.length && track.notes[next].t < ctx.currentTime - base + 1.5) {
      const n = track.notes[next++]
      const a = base + Math.max(n.t, start),
        b = Math.min(base + n.t + n.d, base + track.duration)
      if (n.free || n.rap || b - a < 0.025 || b <= ctx.currentTime || !settings.guide) continue
      const osc = ctx.createOscillator(),
        env = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.value = 440 * 2 ** ((n.m - 69) / 12)
      env.gain.setValueAtTime(0, a)
      env.gain.linearRampToValueAtTime(0.85, a + 0.015)
      env.gain.exponentialRampToValueAtTime(0.32, b - 0.01)
      env.gain.linearRampToValueAtTime(0, b)
      osc.connect(env)
      env.connect(lead)
      osc.start(a)
      osc.stop(b)
    }
  }
  schedule()
  const timer = setInterval(schedule, 300)
  return {
    base,
    spectrum,
    time: () => ctx.currentTime - base,
    stop() {
      clearInterval(timer)
      music.stop()
      gain.disconnect()
      lead.disconnect()
    },
  }
}

import { testNotes, timeOf, estimate } from './timing.js'
export async function calibrate(sources, signal) {
  const ac = unlock(),
    start = ac.currentTime
  const master = ac.createGain()
  master.gain.value = 0.115
  master.connect(ac.destination)
  const samples = sources.map((s) => {
    s.drain()
    return []
  })
  testNotes.forEach((m, i) => {
    const n = ac.createOscillator(),
      env = ac.createGain(),
      a = start + 0.45 + i * 0.89
    n.frequency.value = 440 * 2 ** ((m - 69) / 12)
    env.gain.setValueAtTime(0, a)
    env.gain.linearRampToValueAtTime(1, a + 0.01)
    env.gain.setValueAtTime(1, a + 0.17)
    env.gain.linearRampToValueAtTime(0, a + 0.18)
    n.connect(env)
    env.connect(master)
    n.start(a)
    n.stop(a + 0.18)
  })
  const drain = () => {
    const now = performance.now(),
      graph = ac.currentTime
    sources.forEach((s, i) =>
      s.drain().forEach((v) => samples[i].push({ ...v, t: timeOf(v, graph, now) - start })),
    )
  }
  const timer = setInterval(drain, 80)
  await new Promise((resolve) => {
    const timeout = setTimeout(resolve, 5350)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timeout)
        resolve()
      },
      { once: true },
    )
  })
  clearInterval(timer)
  master.disconnect()
  drain()
  if (signal.aborted) return
  return samples.map((list, i) => {
    const ms = estimate(list)
    if (ms != null) sources[i].measured = ms
    return ms
  })
}

import { noiseFloor } from './timing.js'
function profileKey(song) {
  return [song.id, settings.volume, settings.guide, settings.gate].join('/')
}
export function threshold(input, song) {
  const profile = input.source.floor
  return profile?.key === profileKey(song) ? Math.max(settings.gate, profile.db) : settings.gate
}

export async function checkMusic(song, sources, signal) {
  const data = await prepare(song)
  if (signal.aborted) return
  const from = Math.min(song.notes[0].t, Math.max(0, song.duration - 3.5))
  const seconds = Math.min(song.duration - from, 3.5)
  sources.forEach((s) => s.drain())
  const player = play(song, data, from)
  const captured = sources.map(() => [])
  function measure() {
    const now = performance.now(),
      graph = ctx.currentTime
    sources.forEach((s, i) => {
      for (const sample of s.drain()) {
        const t = timeOf(sample, graph, now) - player.base - s.latency - from
        if (t >= 0 && t <= seconds) captured[i].push(sample)
      }
    })
  }
  const timer = setInterval(measure, 60)
  await new Promise((resolve) => {
    const timeout = setTimeout(resolve, seconds * 1000 + 650)
    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timeout)
        resolve()
      },
      { once: true },
    )
  })
  player.stop()
  clearInterval(timer)
  measure()
  if (signal.aborted) return
  return sources.map((s, i) => {
    const db = noiseFloor(captured[i])
    if (db != null && db <= -14) s.source.floor = { key: profileKey(song), db }
    return db
  })
}
