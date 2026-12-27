import test from 'node:test'
import assert from 'node:assert/strict'
import { Score, originals } from '../src/songs.js'
import { settle } from '../src/items.js'
function pair() {
  const notes = Array.from({ length: 42 }, (_, t) => ({ t, d: 0.5, m: 60 }))
  return [0, 1].map(() => new Score(notes, { arcade: true, versus: true }))
}
test('Both hit: attacks cancel and 10000 remains attainable in every mode', () => {
  for (let n = 1; n < 60; n++) {
    const notes = originals[0].notes.slice(0, n)
    for (const versus of [false, true]) {
      const scores = [0, 1].map(() => new Score(notes, { arcade: true, versus }))
      for (const s of scores) for (const f of s.frames) f.fill(1)
      settle(scores, [Infinity, Infinity])
      for (const s of scores) {
        assert.equal(s.score, 10000)
        assert.equal(s.strikes, 0)
      }
    }
  }
})
test('Frost, rocket, shield, discharge and bonus expiration', () => {
  const pairScores = pair(),
    [a, b] = pairScores
  for (const s of pairScores) for (const f of s.frames) f.fill(1)
  for (const i of [6, 14, 30, 26]) b.frames[i].fill(0)
  const through = (i) => settle(pairScores, [i + 1, i + 1])
  through(6)
  assert.deepEqual([a.event.kind, b.event.kind, b.frost, b.mult], ['launch', 'hit', 2, 1])
  through(7)
  assert.equal(b.frost, 1)
  through(8)
  assert.equal(b.frost, 0)
  assert.equal(a.rocket, 2)
  assert.equal(a.mult, 6)
  through(10)
  assert.ok(b.shield)
  assert.equal(a.rocket, 0)
  through(14)
  assert.deepEqual([b.shield, b.zap, b.blocks], [false, 0, 1])
  through(30)
  assert.equal(b.zap, 3)
  assert.equal(b.strikes, 2)
  through(31)
  assert.equal(b.zap, 3)
  through(33)
  assert.equal(b.mult, 1)
  through(34)
  assert.equal(b.zap, 2)
  through(36)
  assert.equal(b.zap, 0)
})
test('Different latencies and an out-of-order correction reverse an attack on both tracks', () => {
  const scores = pair(),
    [a, b] = scores
  for (const s of scores) for (const f of s.frames) f.fill(1)
  b.frames[6].fill(0)
  settle(scores, [13, 6])
  assert.equal(a.index, 6)
  assert.equal(b.frost, 0)
  settle(scores, [13, 7])
  assert.equal(b.frost, 2)
  settle(scores, [13, 13])
  for (let t = 6; t < 6.5; t += 0.01) b.add(t, 60)
  settle(scores, [13, 13])
  assert.equal(b.strikes, 0)
  assert.equal(a.score, b.score)
  assert.equal(a.collected, b.collected)
})
test('Solo shield preserves one combo, never gives credit for a missed note', () => {
  const score = new Score(originals[1].notes, { arcade: true })
  for (const f of score.frames) f.fill(1)
  score.frames[11].fill(0)
  score.advance(Infinity)
  assert.equal(score.blocks, 1)
  assert.equal(score.streak, 15)
  assert.ok(score.score < 10000)
  assert.equal(score.accuracy, 94)
})
test('Magnet rescues one half-hit star and expires even if the star was missed', () => {
  for (const strength of [0, 0.45, 0.6]) {
    const [s] = pair()
    s.frames[2].fill(1)
    s.frames[4].fill(strength)
    s.advance(3)
    assert.ok(s.magnet)
    s.advance(5)
    assert.equal(s.magnet, false)
    assert.equal(s.lastPrize, strength * 1.14 >= 0.5 ? 2 : 0)
  }
})
test('Comet only triples the very next note at a perfect rating', () => {
  for (const fraction of [0.74, 0.78]) {
    const scores = pair(),
      [a, b] = scores
    for (const s of scores) for (const f of s.frames) f.fill(1)
    b.frames[18].fill(0.6)
    for (const s of scores) s.frames[19].fill(fraction)
    settle(scores, [19, 19])
    assert.ok(a.comet && !b.comet)
    const prev = scores.map((s) => s.points)
    settle(scores, [20, 20])
    assert.equal(a.comet, false)
    assert.ok(
      Math.abs((a.points - prev[0]) / (b.points - prev[1]) - (fraction * 1.14 >= 0.87 ? 3 : 1)) <
        0.00001,
    )
    assert.equal(a.mult, b.mult)
  }
})
test('Tomato suppresses only disco, a shield blocks it, late pitch restores the full chain', () => {
  for (const shield of [true, false]) {
    const scores = pair(),
      [a, b] = scores
    for (const s of scores) for (const f of s.frames) f.fill(1)
    if (!shield) b.frames[10].fill(0)
    b.frames[22].fill(0)
    const through = (i) => settle(scores, [i + 1, i + 1])
    through(22)
    assert.equal(b.tomato, !shield)
    assert.equal(b.event.kind, shield ? 'block' : 'hit')
    through(24)
    assert.equal(b.tomato, false)
    assert.equal(b.disco, shield ? 3 : 0)
    assert.equal(a.mult, 8)
    through(25)
    assert.equal(a.mult, 12)
    through(26)
    assert.equal(a.mult, 16)
    through(27)
    assert.equal(a.mult, 4)
    for (const i of [10, 22]) for (let t = i; t < i + 0.5; t += 0.01) b.add(t, 60)
    through(27)
    assert.equal(b.score, a.score)
    assert.equal(b.strikes, 0)
  }
})
test('All eight extras in a long duel, no attacks when singing alone or together', () => {
  const solo = new Score(originals[0].notes, { arcade: true })
  assert.deepEqual(
    new Set(solo.items.filter(Boolean)),
    new Set(['magnet', 'rocket', 'shield', 'comet', 'disco']),
  )
  assert.equal(new Set(pair()[0].items.filter(Boolean)).size, 8)
  assert.ok(new Score(originals[0].notes).items.every((id) => id === null))
})
