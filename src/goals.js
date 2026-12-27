// The same three targets are used before, during and after a solo performance.
export function goals(score) {
  const count = score.notes.length
  const result = [
    ['Serie', score.best, Math.min(5, count)],
    ['Power-ups', score.collected, Math.min(2, Math.floor((count + 2) / 8))],
    ['Trefferquote', score.accuracy, 80, '%'],
  ]
  return result.filter(([, , target]) => target > 0)
}
export function goalText(score) {
  const next = goals(score).find(([, v, target]) => v < target)
  if (!next) return '★ Alle Ziele erreicht'
  const [name, v, target, unit = ''] = next
  return '★ ' + name + ' ' + v + ' / ' + target + unit
}
export function recordKey(trackId, mode, names) {
  return JSON.stringify([trackId, mode, names.map(key).sort()])
}
const key = (name) => name.normalize('NFC').trim().toLowerCase()
export function newCup(names, mode) {
  const roster = names.map((n) => n.trim()).filter(Boolean)
  const size = mode ? 2 : 1
  if (roster.length < (mode === 2 ? 4 : 2) || roster.length > 12)
    throw Error(
      mode === 2
        ? 'Für zwei Teams braucht ihr mindestens vier Namen.'
        : 'Tragt zwei bis zwölf Namen ein.',
    )
  if (roster.length % size) throw Error('Für Paare braucht ihr eine gerade Anzahl an Namen.')
  if (new Set(roster.map(key)).size !== roster.length)
    throw Error('Jeder Name darf nur einmal vorkommen.')
  const turns = []
  for (let i = 0; i < roster.length; i += size) turns.push(roster.slice(i, i + size))
  return { turns, table: [], index: 0 }
}
export function ranks(table) {
  let rank = 0
  return [...table]
    .sort((a, b) => b.points - a.points)
    .map((row, i, rows) => {
      if (!i || row.points !== rows[i - 1].points) rank = i + 1
      return { ...row, rank }
    })
}
