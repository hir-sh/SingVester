import { ui, $, logo, btn, toast, meter, updateLevel, esc } from './common.js'
import { phoneConnection } from './link.js'
import { capture, audioError, devices, unlock } from './audio.js'
const key = location.pathname.slice(1)
let generation = 0,
  input,
  slot = null,
  joinedAt = 0,
  busy = [true, true],
  pending = false,
  lock,
  lastPing,
  ended = false
const link = phoneConnection(key, (m) => {
  if (m.closed) {
    ended = true
    reset()
    ui.innerHTML =
      logo +
      '<main><h2>Getrennt</h2><p>Verbinde dich neu oder scanne den aktuellen QR-Code.</p>' +
      btn('reload', 'Neu verbinden', 'RotateCcw', 'accent') +
      '</main>'
  }
  if (m.hostOnline === false) lastPing = null
  if (m.state) {
    busy = m.state
    if (slot === null && !pending) choose()
  }
  if (m.busy) {
    reset()
    choose()
    toast('Dieser Platz ist schon belegt.')
  }
  if (m.joined != null) {
    if (!pending || !input) {
      link.leave()
      return
    }
    joinedAt = performance.now()
    slot = m.joined
    pending = false
    live()
  }
  if (m.ping != null) lastPing = performance.now()
})
function choose() {
  ui.innerHTML =
    logo +
    '<main><div class="label">Handymikrofon</div><h2>Wer bist du?</h2><p>Halte das Handy nah am Mund und erlaube den Mikrofonzugriff. Nur Tonhöhe, Pegel und Zeit werden übertragen.</p>' +
    busy
      .map((v, i) =>
        btn(
          'join' + i,
          'Spieler ' + (i + 1) + (v ? ' · belegt' : ''),
          'Mic',
          i ? 'cyan' : 'accent',
        ).replace('<button', '<button ' + (v ? 'disabled' : '')),
      )
      .join('') +
    '</main>'
}
async function wake() {
  try {
    if (lock && !lock.released) return
    const next = await navigator.wakeLock?.request('screen')
    if (slot === null) next?.release()
    else lock = next
  } catch {}
}
function reset() {
  generation++
  lastPing = null
  input?.close()
  input = null
  slot = null
  lock?.release()
  pending = false
}
function forward() {
  const current = input
  current.channels[0].listener = (v) => {
    if (slot !== null && input === current) link.push({ sample: [v.time, v.m, v.db] })
  }
  current.track.onended = () => {
    if (current === input) leave()
  }
}
async function live() {
  forward()
  wake()
  ui.innerHTML =
    logo +
    '<main><div class="label">Handymikrofon</div><h2>Spieler ' +
    (slot + 1) +
    '</h2>' +
    meter(0) +
    '<p id="route">Verbindung läuft …</p><div id="source"></div><p>Bildschirm anlassen. Die Musik läuft auf dem Mac.</p>' +
    btn('stop', 'Verbindung lösen', 'Unplug') +
    '</main>'
  const version = generation
  const list = await devices().catch(() => [])
  if (version === generation && list.length && $('#source')) {
    $('#source').innerHTML =
      '<select aria-label="Mikrofon"><option value="">Standardmikrofon</option>' +
      list
        .map(
          (d) =>
            '<option value="' +
            esc(d.deviceId) +
            '" ' +
            (d.deviceId === input.id ? 'selected' : '') +
            '>' +
            esc(d.label) +
            '</option>',
        )
        .join('') +
      '</select>'
    $('select').onchange = async (e) => {
      const attempt = ++generation,
        el = e.target
      try {
        const fresh = await capture(el.value)
        if (attempt !== generation || slot === null) {
          fresh.close()
          return
        }
        input.close()
        input = fresh
        forward()
        link.send({ changed: true })
      } catch (err) {
        if (attempt !== generation) return
        el.value = input.id
        toast(audioError(err))
      }
    }
  }
}
function leave() {
  link.leave()
  reset()
  if (!ended) choose()
}
document.onclick = async (e) => {
  const id = e.target.closest('button')?.dataset.action
  if (!id) return
  if (id === 'reload') location.reload()
  else if (id === 'stop') leave()
  else if (!pending) {
    const attempt = ++generation
    pending = true
    unlock()
    try {
      const fresh = await capture()
      if (ended || attempt !== generation) {
        fresh.close()
        return
      }
      input = fresh
      input.track.onended = () => {
        if (fresh === input) leave()
      }
      link.send({ join: Number(id.at(-1)) })
    } catch (err) {
      if (attempt !== generation) return
      reset()
      choose()
      toast(audioError(err))
    }
  }
}
document.onvisibilitychange = () => {
  if (slot !== null && !document.hidden) {
    wake()
    unlock()
  }
}
window.onpagehide = leave
setInterval(() => {
  if (slot === null) return
  if (performance.now() - (lastPing || joinedAt) > 18000) {
    leave()
    toast('Der Mac ist nicht mehr erreichbar.')
    return
  }
  const last = input?.channels[0].latest,
    v = last && performance.now() - last.time < 500 ? last : null
  updateLevel(0, v)

  $('#route').textContent = !v
    ? 'Mikrofon pausiert'
    : !lastPing || performance.now() - lastPing > 3500
      ? 'Warte auf den Mac …'
      : link.direct()
        ? 'Verbunden · Direkt'
        : 'Verbunden · HTTPS'
}, 33)
ui.innerHTML = logo + '<main>Verbindung zum Mac …</main>'
