import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Score, originals, parseSong } from '../src/songs.js'
import { pitchReader } from '../src/audio.js'
import { estimate, testNotes, chartTime } from '../src/timing.js'
test('Pitch from simulated mic at 44.1/48/96 kHz and silence', () => {
  for (const rate of [44100, 48000, 96000]) {
    const n = rate > 52000 ? 4096 : 2048,
      read = pitchReader(n)
    assert.equal(read(new Float32Array(n), rate).m, null)
    for (const m of [39, 48, 57, 60, 67, 81]) {
      const f = 440 * 2 ** ((m - 69) / 12)
      const { m: result } = read(
        Float32Array.from(
          { length: n },
          (_, i) =>
            0.3 * Math.sin((i * Math.PI * 2 * f) / rate) + 0.16 * Math.sin((i * Math.PI * 4 * f) / rate),
        ),
        rate,
      )
      assert.ok(Math.abs(m - result) < 0.05)
    }
  }
})
test('Five pulse calibration tolerates dropout and rejects inconsistent readings', () => {
  const simulate = (delays) =>
    testNotes.flatMap((m, i) =>
      Array.from({ length: 16 }, (_, j) => ({ t: 0.45 + i * 0.89 + delays[i] + j * 0.011, m, db: -29 })),
    )
  assert.ok(Math.abs(estimate(simulate([0.121, 0.122, NaN, 0.12, 0.124])) - 120) < 12)
  assert.equal(estimate(simulate([0.1, 0.2, 0.3, 0.4, 0.5])), null)
  assert.equal(estimate([]), null)
})
test('Playback clock and retroactive correction under reordering, jitter and dropped video frames', () => {
  for (const song of originals) {
    for (const [remote, lag, octaves] of [
      [false, 0.015, 0],
      [false, 0.217, 1],
      [true, 0.372, -1],
      [true, 0.032, 0],
    ]) {
      const score = new Score(song.notes),
        base = 120
      const packets = []
      for (const n of song.notes)
        for (let dt = 0.006; dt < n.d; dt += 0.011) {
          const t = n.t + dt
          const capture = base + t + lag,
            delivery = capture + (remote ? 0.46 * (1 + Math.sin(7 * t)) : 0.023)
          packets.push({ t, capture, delivery, m: n.m + octaves * 12 })
        }
      packets.sort((a, b) => a.delivery - b.delivery)
      for (const v of packets) {
        const now = Math.ceil(v.delivery * 3) / 3
        const at = chartTime(
          remote ? { time: v.capture * 1000 } : { audioTime: v.capture },
          now,
          now * 1000,
          base,
          lag,
        )
        assert.ok(Math.abs(at - v.t) < 0.00001)
        score.add(at, v.m)
        score.advance(now - base - lag - 0.15)
      }
      score.advance(Infinity)
      assert.equal(score.score, 10000)
      assert.equal(score.best, song.notes.length)
      assert.equal(score.mult, 4)
    }
  }
})
test('Off pitch and silence earn zero, correct sustained tones earn more than transients', () => {
  const notes = originals[0].notes
  const run = (fn) => {
    const s = new Score(notes)
    for (const n of notes) fn(s, n)
    s.advance(Infinity)
    return s.score
  }
  assert.equal(
    run(() => {}),
    0,
  )
  assert.equal(
    run((s, n) => s.add(n.t, n.m + 4)),
    0,
  )
  assert.ok(run((s, n) => s.add(n.t, n.m)) < 1800)
})
test('TXT timings and decimal comma, first melody only', () => {
  const a = parseSong('#BPM:120,0\n#GAP:250\nP1\n: 2 4 0 Hey\n- 6\n: 8 4 3 du\nP2\n: 2 1 4 No')
  assert.equal(a.notes.length, 2)
  assert.equal(a.notes[0].t, 0.5)
  assert.equal(a.notes[0].d, 0.5)
  assert.equal(a.notes[1].line, 1)
})
test('Star and diamond affect the next three or two notes, never silently change the maximum', () => {
  const song = originals[1],
    s = new Score(song.notes)
  for (const [i, n] of song.notes.entries()) {
    for (let dt = 0.005; dt < n.d; dt += 0.01) s.add(n.t + dt, n.m)
    s.advance(n.t + n.d + 0.01)
    if (i === 4) assert.deepEqual([s.mult, s.remaining, s.collected], [4, 3, 1])
    if (i === 7) assert.deepEqual([s.mult, s.remaining], [3, 0])
    if (i === 12) assert.deepEqual([s.mult, s.remaining, s.collected], [12, 2, 2])
  }
  assert.equal(s.score, 10000)
  const frozen = new Score(song.notes)
  frozen.advance(Infinity)
  assert.equal(frozen.collected, 0)
  assert.equal(frozen.cold, 16)
})
