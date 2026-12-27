import { test } from 'node:test'
import assert from 'node:assert/strict'
import { duelGap, parseSong, validateTrack, sungNote, Score, originals } from '../src/songs.js'
import { defaults, options, write } from '../src/storage.js'
import { noiseFloor } from '../src/timing.js'
import { goals, goalText, newCup, ranks, recordKey } from '../src/goals.js'

test('Import rejects overlaps, invalid headers, negative and out-of-bounds notes', () => {
  const parsed = (notes) => ({
    ...parseSong('#GENRE:Pop\n#LANGUAGE:DE\n#YEAR:1998\n#BPM:120\n' + notes),
    duration: 1,
  })
  const valid = parsed(': 0 8 9 Hi')
  assert.deepEqual([valid.language, valid.year, valid.genre], ['DE', 1998, 'Pop'])
  validateTrack(valid)
  for (const s of [
    ': 0 9 2 hi',
    ': 0 4 2 hi\n: 3 2 4 du',
    ': -2 4 5 hi',
    '#BPM:Infinity\n: 0 1 4 hi',
    ': 1 2 4 hi\n#GAP:1234',
    'F 1 4 4 hi',
  ]) {
    assert.throws(() => validateTrack(parsed(s)))
  }
})
test('Gate ignores a single spike, rejects insufficient data', () => {
  const values = Array(150).fill({ db: -30.3 })
  assert.equal(noiseFloor([...values, { db: -2 }]), -26)
  assert.equal(noiseFloor(values.slice(0, 12)), null)
})
test('Bad browser storage does not prevent setup', (t) => {
  const saved = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (saved) Object.defineProperty(globalThis, 'localStorage', saved)
    else delete globalThis.localStorage
  })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: () => '{',
      setItem() {
        throw Error()
      },
    },
  })
  assert.deepEqual(options(), defaults)
  assert.equal(write('x', []), false)
  localStorage.getItem = () => '{"volume":150,"offset":190,"guide":"loud"}'
  assert.deepEqual(options(), { ...defaults, offset: 190 })
})
test('Unpitched rap needs energy, sung notes still require pitch', () => {
  const rap = parseSong('#BPM:120\nR 0 2 3 Test').notes[0]
  assert.equal(sungNote({ db: -28, m: null }, rap, -40), rap.m)
  assert.equal(sungNote({ db: -48, m: 50 }, rap, -40), null)
  assert.equal(sungNote({ db: -28, m: null }, originals[0].notes[0], -40), null)
})
test('Short songs only present attainable goals and usable power-ups', () => {
  for (let n = 1; n < 40; n++) {
    const score = new Score(originals[0].notes.slice(0, n))
    assert.equal(score.prizes.get(score.notes.at(-1)), 0)
    for (const bins of score.frames) bins.fill(1)
    score.advance(Infinity)
    assert.equal(score.score, 10000)
    assert.ok(goals(score).every(([, v, target]) => v >= target))
    assert.match(goalText(score), /Alle Ziele/)
  }
})
test('Cup rotation, ties, name validation, records by song and mode', () => {
  const names = ['Nina', 'Tim', 'Michael', 'Emilia', 'Mark', 'Sara']
  assert.deepEqual(newCup(names, 0).turns.flat(), names)
  for (const mode of [1, 2]) {
    assert.deepEqual(newCup(names, mode).turns, [
      ['Nina', 'Tim'],
      ['Michael', 'Emilia'],
      ['Mark', 'Sara'],
    ])
    assert.throws(() => newCup(names.slice(1), mode))
  }
  assert.throws(() => newCup(['Tim', ' TIM '], 1))
  assert.throws(() => newCup(['Tim', 'Eva'], 2))
  assert.deepEqual(
    ranks([4, 8, 2, 8].map((points) => ({ points }))).map((r) => r.rank),
    [1, 1, 3, 4],
  )
  assert.equal(recordKey('a', 2, ['Tim', 'Eva']), recordKey('a', 2, ['Eva', 'tim']))
  assert.notEqual(recordKey('a', 1, ['Tim']), recordKey('a', 0, ['Tim']))
  assert.notEqual(recordKey('a', 0, ['Tim']), recordKey('b', 0, ['Tim']))
})
test('Live lead compares only notes already judged on both inputs, even after late data', () => {
  const a = new Score(originals[0].notes),
    b = new Score(originals[0].notes)
  a.frames.forEach((f) => f.fill(1))
  a.advance(Infinity)
  assert.equal(duelGap(a, b).gap, 0)
  b.advance(0.46)
  assert.equal(duelGap(a, b).gap, a.cumulative[1])
  for (let t = 0; t < 0.44; t += 0.01) b.add(t, b.notes[0].m)
  b.advance(0.46)
  assert.deepEqual(duelGap(a, b), { gap: 0, left: 50 })
  b.advance(Infinity)
  assert.equal(duelGap(a, b).gap, a.score - b.score)
})
