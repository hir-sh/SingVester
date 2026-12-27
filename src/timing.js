// Audio graph time, mapped to host performance time for remote sources only.
export function timeOf(sample, graph, now) {
  return sample.audioTime ?? graph - (now - sample.time) / 1000
}
export function chartTime(sample, graph, now, base, latency) {
  return timeOf(sample, graph, now) - base - latency
}
export const testNotes = [76, 81, 73, 79, 75]
export const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
export function estimate(samples) {
  const values = []
  testNotes.forEach((m, i) => {
    const onset = 0.45 + i * 0.89
    const matches = samples.filter(
      (s) =>
        s.m !== null &&
        Math.abs(s.m - m) < 0.48 &&
        s.db > -59 &&
        s.t >= onset - 0.04 &&
        s.t <= onset + 0.84,
    )
    if (matches.length < 6) return
    const delay = median(matches.map((s) => s.t)) - onset - 0.09
    if (delay >= -0.028 && delay < 0.67) values.push(delay)
  })
  if (values.length < 3) return null
  const typical = median(values)
  if (values.filter((v) => Math.abs(v - typical) < 0.035).length < 3) return null
  return Math.round(1000 * typical)
}

// Ignore isolated spikes, then reserve 4 dB above the measured accompaniment.
export function noiseFloor(samples) {
  const values = samples
    .map((v) => v.db)
    .filter(Number.isFinite)
    .sort((a, b) => a - b)
  if (values.length < 30) return null
  return Math.ceil(values[Math.floor(0.99 * (values.length - 1))] + 4)
}
