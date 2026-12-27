import { btn, esc, icon } from './common.js'
import { read, write } from './storage.js'
import { newCup, ranks, goals } from './goals.js'

const number = (v) => v.toLocaleString('de-DE')
export function cupForm(mode, names, start, toast) {
  const roster = read(
    'svRoster',
    names,
    (v) => Array.isArray(v) && v.every((s) => typeof s === 'string'),
  )
  const form = document.createElement('form')
  form.id = 'roster'
  form.innerHTML =
    '<p>Ein Song für alle. ' +
    [
      'Ihr singt reihum. Die höchste Punktzahl gewinnt.',
      'Je zwei Namen bilden ein Duell. Am Ende zählt die Einzelwertung.',
      'Je zwei Namen bilden ein Team. Der höchste Team-Score gewinnt.',
    ][mode] +
    ' Lasst freie Plätze leer.</p>' +
    '<div class="slots">' +
    Array.from(
      { length: 12 },
      (_, i) =>
        '<label><b>' +
        (i + 1) +
        '</b><input type="text" autocomplete="off" maxlength="18" aria-label="Name ' +
        (i + 1) +
        '" placeholder="' +
        (i < 6 ? 'Name' : 'Optional') +
        '" value="' +
        esc(roster[i] ?? '') +
        '"></label>',
    ).join('') +
    '</div>' +
    '<div class="row">' +
    btn('mix', 'Mischen', 'Shuffle', 'plain').replace('<button', '<button type="button"') +
    '<button type="submit" class="btn accent">' +
    icon('Trophy') +
    'Runde einrichten</button></div>'
  const fields = [...form.querySelectorAll('input')]
  const list = () => fields.map((el) => el.value.trim()).filter(Boolean)
  form.querySelector('[data-action=mix]').onclick = () => {
    const a = list()
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    fields.forEach((f, i) => {
      f.value = a[i] || ''
    })
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    let cup
    try {
      cup = newCup(list(), mode)
    } catch (err) {
      toast(err.message)
      return
    }
    write('svRoster', list())
    start(cup)
  }
  return form
}
export function standings(cup) {
  return (
    '<div class="ranking cupTable">' +
    ranks(cup.table)
      .map(
        (row) =>
          '<button class="row" data-action="details' +
          row.id +
          '" title="Auftritt ansehen"><strong>' +
          (row.rank === 1 && row.points > 0 ? icon('Crown') : row.rank) +
          '</strong><section>' +
          esc(row.names) +
          '</section><b>' +
          number(row.points) +
          '</b>' +
          icon('ChevronRight') +
          '</button>',
      )
      .join('') +
    '</div>'
  )
}
export function awards(score) {
  return (
    '<div class="awards">' +
    goals(score)
      .map(
        ([name, value, target, unit]) =>
          '<span class="' +
          (value >= target ? 'won' : '') +
          '">' +
          icon(value >= target ? 'Check' : 'Star') +
          target +
          (unit || '') +
          ' ' +
          (name === 'Serie' ? 'in Serie' : name === 'Power-ups' && target === 1 ? 'Power-up' : name) +
          '</span>',
      )
      .join('') +
    '</div>'
  )
}
// Aggregate the measured bins into a compact timeline, with the same scale for both singers.
export function ribbon(players) {
  const notes = players[0].score.notes
  const count = Math.min(notes.length, 60)
  const heights = Array(count).fill(0),
    weights = Array(count).fill(0)
  for (const p of players) {
    p.score.frames.forEach((bins, i) => {
      const col = Math.floor((i * count) / notes.length)
      heights[col] += Math.min(1, (1.14 * bins.reduce((a, b) => a + b, 0)) / bins.length)
      weights[col]++
    })
  }
  return (
    '<div class="performance" aria-label="Treffer nach Noten im Songverlauf" title="Treffer im Songverlauf">' +
    heights
      .map((sum, i) => {
        const value = sum / weights[i]
        return (
          '<i style="--level:' +
          Math.round(10 + 90 * value) +
          '%;--tone:var(--' +
          (value >= 0.87 ? 'acid' : value >= 0.55 ? 'cyan' : 'pink') +
          ');--step:' +
          i +
          '"></i>'
        )
      })
      .join('') +
    '</div>'
  )
}
