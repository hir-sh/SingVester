// Disabled or malformed browser storage should never strand the player mid-song.
export function read(key, fallback, valid) {
  try {
    const value = JSON.parse(localStorage.getItem(key))
    return valid(value) ? value : fallback
  } catch {
    return fallback
  }
}
export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
export const defaults = { volume: 65, guide: 55, gate: -44, offset: 65 }
export function options() {
  const raw = read('svOptions', {}, (v) => v && typeof v === 'object')
  const result = { ...defaults }
  for (const [key, min, max] of [
    ['volume', 0, 100],
    ['guide', 0, 100],
    ['gate', -60, -18],
    ['offset', -150, 400],
  ]) {
    if (Number.isFinite(raw[key]) && raw[key] >= min && raw[key] <= max) result[key] = raw[key]
  }
  return result
}
