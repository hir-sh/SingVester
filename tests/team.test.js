import test from 'node:test'
import assert from 'node:assert/strict'
import { Score } from '../src/songs.js'
import { synchronSeries } from '../src/synchron.js'

function pair() {
  const notes = Array.from({ length: 9 }, (_, t) => ({ t, d: 0.55, m: 60, free: t === 4 }))
  const a = new Score(notes),
    b = new Score(notes)
  return { a, b, sync: synchronSeries(a, b) }
}

function sing(s, t, from = 0, to = 10, m = 60) {
  for (let bin = from; bin < to; bin++) s.add(t + 0.055 * (bin + 0.5), m)
}

test('Two individual hits on opposite halves are not a shared hit', () => {
  const { a, b, sync } = pair()
  sing(a, 0, 0, 5)
  sing(b, 0, 5)
  a.advance(1)
  b.advance(1)
  assert.equal(a.best, 1)
  assert.equal(b.best, 1)
  sync.update()
  assert.equal(sync.stats.hits, 0)
})

test('Independent delays, octave freedom, free notes, missed notes and the shared best streak', () => {
  const { a, b, sync } = pair()
  for (let i = 0; i < 9; i++) {
    sing(a, i)
    sing(b, i, 0, 10, i === 6 ? 64 : 72)
  }
  a.advance(Infinity)
  b.advance(3)
  assert.equal(sync.update(), false)
  assert.equal(sync.stats.streak, 3)
  b.advance(4)
  assert.equal(sync.update(), true)
  assert.equal(sync.update(), false)
  b.advance(Infinity)
  assert.equal(sync.update(), false)
  assert.deepEqual(sync.stats, { best: 5, hits: 7, streak: 2, total: 8 })
  assert.equal(a.score, 10000)
})

test('Late corrections restore synchrony without double-counting or replaying effects', () => {
  const { a, b, sync } = pair()
  for (let i = 0; i < 9; i++) {
    sing(a, i)
    if (i !== 1) sing(b, i)
  }
  a.advance(Infinity)
  b.advance(Infinity)
  sync.update()
  assert.equal(sync.stats.best, 6)
  sing(b, 1)
  const dirty = b.dirty
  b.advance(Infinity)
  assert.equal(sync.update(dirty), true)
  assert.equal(sync.update(true), false)
  assert.deepEqual(sync.stats, { best: 8, hits: 8, streak: 8, total: 8 })
  assert.equal(a.score, 10000)
  assert.equal(b.score, 10000)
})
