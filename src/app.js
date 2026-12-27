import { items, isAttack } from './items.js'
import { token } from './arcade.js'
import { cupForm, standings, awards, ribbon } from './party.js'
import { recordKey } from './goals.js'
import { standard, facets, findSongs } from './catalog.js'
import { selectStage, stageSelector, cycleStage } from './venues.js'
import { read, write, defaults } from './storage.js'
import { band } from './band.js'
import { scene } from './scene.js'
import { hit } from './fx.js'
import { $, ui, icon, logo, esc, btn, toast, clock, meter, updateLevel } from './common.js'

const modes = [
  ['Solo', 'MicVocal', 'Singe allein und knacke den Highscore.'],
  ['Duell', 'Swords', 'Zwei Stimmen. Wer trifft die Töne besser?'],
  ['Duett', 'UsersRound', 'Singt zusammen für einen Team-Score.'],
]
let mode = 0,
  page = 'menu'
const dialog = $('dialog')
const chooseScene = scene()
band()
function select(i) {
  mode = (i + 3) % 3
  document.body.dataset.mode = mode
  document.querySelectorAll('.mode').forEach((el, j) => el.setAttribute('aria-pressed', j === mode))
  chooseScene(mode)
}
function top(back) {
  return (
    '<header>' +
    (back ? btn(back, 'Zurück', 'ArrowLeft', 'plain') : logo) +
    '<nav>' +
    btn('mic', 'Mikrofone', 'Mic', 'micButton') +
    btn('settings', 'Einstellungen', 'Settings', 'round') +
    btn('full', 'Vollbild', document.fullscreenElement ? 'Minimize' : 'Maximize', 'round') +
    '</nav></header>'
  )
}
const footer = () =>
  '<footer><div class="keys"><kbd>' +
  icon('ArrowUp') +
  '</kbd><kbd>' +
  icon('ArrowDown') +
  '</kbd> Auswählen <kbd>Enter</kbd> Bestätigen</div>' +
  btn('scores', 'Bestenliste', 'Trophy', 'plain') +
  '</footer>'
function render(name, markup) {
  if (page === 'songs') stopPreview()
  page = name
  document.body.className = name
  ui.innerHTML = markup
}
function menu() {
  render(
    'menu',
    top() +
      '<main class="choose"><h1 class="label">Spielmodus</h1>' +
      modes
        .map(
          ([name, ico, sub], i) =>
            '<button data-action="mode' +
            i +
            '" class="mode"><i>' +
            icon(ico) +
            '</i><div><h2>' +
            name +
            '</h2><p>' +
            sub +
            '</p></div>' +
            icon('ChevronRight') +
            '</button>',
        )
        .join('') +
      '</main>' +
      footer(),
  )
  select(mode)
  document.querySelectorAll('.mode').forEach(
    (el, i) =>
      (el.onpointermove = (e) => {
        if (e.pointerType === 'mouse' && mode !== i) select(i)
      }),
  )
}
menu()
import {
  inputs,
  local,
  connect,
  disconnect,
  settings,
  prepare,
  calibrate,
  checkMusic,
  threshold,
  play,
} from './mixer.js'
import { devices, unlock, audioError } from './audio.js'
import { game } from './game.js'
import { collectSongs } from './importer.js'
import { originals, validateTrack } from './songs.js'
import { set, setMany, del, entries } from 'idb-keyval'
let songs = [...originals],
  songIndex = 0,
  track,
  names = read(
    'svNames',
    ['Spieler 1', 'Spieler 2'],
    (v) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'string'),
  )
let active = null,
  overlay = '',
  linkStatus = {},
  runDemo = false,
  first = null,
  devicesList = [],
  loading = false
let cup = null
const personal = new Map(
  read('svBests', [], Array.isArray).filter(
    (r) => Array.isArray(r) && typeof r[0] === 'string' && Number.isFinite(r[1]),
  ),
)
let records = read('svRecords', [], Array.isArray).filter((r) => r && Number.isFinite(r.points))
const label = (s) => '<div class="label">' + esc(s) + '</div>'
const title = (s) => '<h2>' + esc(s) + '</h2>'
const show = () =>
  Array.from(document.querySelectorAll('.micButton')).forEach((b) =>
    b.classList.toggle('connected', inputs().some(Boolean)),
  )
entries()
  .then((a) => {
    for (const [key, s] of a) {
      if (!String(key).startsWith('song:')) continue
      try {
        validateTrack(s)
        songs.push(s)
      } catch {
        toast('Ein gespeicherter Song hat ungültige Zeitangaben und wurde übersprungen.')
      }
    }
    if (page === 'songs') library()
  })
  .catch(() => toast('Lokaler Songspeicher nicht verfügbar.'))
function modal(name, heading, content) {
  if (dialog.querySelector('#toast')) document.body.append($('#toast'))
  if (audition) {
    stopPreview()
    const preview = $('[data-action=preview] span')
    if (preview) preview.textContent = 'Anhören'
  }
  overlay = name
  dialog.innerHTML =
    '<div class="row">' +
    title(heading) +
    (name === 'pause' ? '' : btn('close', 'Schließen', 'X', 'round')) +
    '</div>' +
    content
  if (!dialog.open) dialog.showModal()
}
function close() {
  calibration?.abort()
  if (dialog.querySelector('#toast')) document.body.append($('#toast'))
  overlay = ''
  dialog.close()
  dialog.replaceChildren()
  if (page === 'setup') setup()
}
dialog.oncancel = (e) => {
  e.preventDefault()
  if (overlay === 'pause') action(dialog.querySelector('[data-action=resume]') ? 'resume' : 'backSetup')
  else close()
}
dialog.onclick = (e) => {
  if (e.target === dialog && overlay !== 'pause') {
    const r = dialog.getBoundingClientRect()
    if (e.x < r.left || e.x > r.right || e.y < r.top || e.y > r.bottom) close()
  }
}
const save = () => write('svOptions', settings)
function range(id, name, min, max, step, unit) {
  return (
    '<label class="range"><span class="row">' +
    name +
    '<b>' +
    settings[id] +
    unit +
    '</b></span><input type="range" min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    settings[id] +
    '" data-unit="' +
    unit +
    '" data-key="' +
    id +
    '"></label>'
  )
}
function options() {
  modal(
    'settings',
    'Einstellungen',
    range('volume', 'Musik', 0, 100, 1, ' %') +
      range('guide', 'Melodiehilfe', 0, 100, 1, ' %') +
      range('gate', 'Mikrofonschwelle', -60, -18, 1, ' dB') +
      range('offset', 'Ersatzwert ohne Kalibrierung', -150, 400, 5, ' ms') +
      '<p>Wird die Musik mitgewertet, erhöhe die Schwelle. Kommen richtige Töne zu spät an, erhöhe den Zeitausgleich. Die Kalibrierung im Mikrofonmenü hat Vorrang.</p><div class="row">' +
      btn('reset', 'Standard', 'RotateCcw', 'plain') +
      btn('close', 'Fertig', 'Check', 'accent') +
      '</div>',
  )
}
document.oninput = (e) => {
  const { key, unit, player } = e.target.dataset
  if (key) {
    settings[key] = Number(e.target.value)
    e.target.previousElementSibling.querySelector('b').textContent = settings[key] + unit
    save()
  }
  if (player != null) {
    names[player] = e.target.value
    write('svNames', names)
  }
}
function micPanel(i) {
  const source = inputs()[i]
  return (
    '<article><div class="row"><strong>Spieler ' +
    (i + 1) +
    '</strong><small id="rtt' +
    i +
    '">' +
    (source?.phone ? 'Handy' : source ? 'Mac' : 'Frei') +
    '</small></div><p class="device">' +
    esc(
      (source?.measured != null ? source.measured + ' ms · ' : '') + (source?.label || 'Kein Eingang'),
    ) +
    '</p>' +
    meter(i) +
    '</article>'
  )
}
const phoneInfo = () =>
  linkStatus.running
    ? '<div class="row qr">' +
      (linkStatus.qr ? '<img alt="QR-Code für Handy" src="' + linkStatus.qr + '">' : '') +
      '<section><h3>' +
      (linkStatus.qr ? 'Mit Kamera scannen' : 'Verbinde …') +
      '</h3><p>Auf dem Handy Spieler wählen und Mikrofon erlauben. Die Webseite bleibt während des Spiels geöffnet.</p>' +
      btn('unlink', 'Zugang beenden', 'Unplug', 'plain') +
      '</section></div>'
    : '<div class="row"><h3>' +
      icon('Smartphone') +
      ' Handymikrofone</h3>' +
      btn('link', 'QR-Code erstellen', 'Smartphone', 'accent') +
      '</div><p>Öffnet einen temporären HTTPS-Zugang über Cloudflare. Beide Geräte brauchen Internet. Im selben WLAN werden die Messwerte möglichst direkt übertragen, sonst über Cloudflare. Kein Sprachton.</p>' +
      (linkStatus.error ? '<p class="warn">' + esc(linkStatus.error) + '</p>' : '')
function deviceControls() {
  const opts = devicesList
    .map(
      (d, i) =>
        '<option value="' + esc(d.deviceId) + '">' + esc(d.label || 'Eingang ' + (i + 1)) + '</option>',
    )
    .join('')
  return (
    '<div class="row"><h3>' +
    icon('Mic') +
    ' Mac & Funk</h3>' +
    (local.length
      ? btn('disconnect', 'Trennen', 'MicOff', 'plain')
      : btn('connect', 'Mikrofon aktivieren', 'Mic')) +
    '</div>' +
    (devicesList.some((d) => d.label)
      ? '<div class="row devices"><select id="device1" aria-label="Erstes Mikrofon"><option value="">Standardmikrofon</option>' +
        opts +
        '</select><select id="device2" aria-label="Zweites Mikrofon"><option value="">Nur ein Eingang</option><option value="split">Stereo links / rechts</option>' +
        opts +
        '</select>' +
        btn('connect', 'Anwenden', 'Check') +
        '</div>'
      : '') +
    '<p>Für zwei Funkmikros zwei Eingänge oder einen echten Stereoausgang wählen. Sprecht einzeln und prüft beide Pegel. Handys haben Vorrang.</p>'
  )
}
let calibration
async function measure() {
  calibration?.abort()
  calibration = new AbortController()
  const sources = inputs().filter(Boolean)
  $('#cal').innerHTML = '<p>Messung läuft … Bitte fünf Sekunden ruhig bleiben.</p>'
  const result = await calibrate(sources, calibration.signal)
  if (!result || overlay !== 'mic') return
  panel()
  $('#cal').insertAdjacentHTML(
    'beforeend',
    '<p>' +
      result
        .map(
          (v, i) =>
            esc(sources[i].label) +
            ' · ' +
            (v == null
              ? 'Keine stabile Messung, bisheriger Wert bleibt aktiv.'
              : v + ' ms ausgeglichen'),
        )
        .join('<br>') +
      '</p>',
  )
}
document.addEventListener('superseded', () =>
  toast('Handys sind mit dem zuletzt geöffneten Spieltab verbunden.'),
)
function panel() {
  calibration?.abort()
  modal(
    'mic',
    'Mikrofone',
    '<div class="grid">' +
      micPanel(0) +
      micPanel(1) +
      '</div>' +
      (inputs().some(Boolean)
        ? '<div id="cal"><div class="row">' +
          btn('calibrate', 'Latenz messen', 'AudioLines') +
          '<p>Fünf Testtöne über die Spielboxen. Mikros an die Singposition halten und kurz ruhig bleiben.</p></div></div>'
        : '') +
      '<section id="pairing">' +
      phoneInfo() +
      '</section><section id="hardware">' +
      deviceControls() +
      '</section>',
  )
  if ($('#device1') && local[0]) {
    $('#device1').value = devicesList.some((d) => d.deviceId === local[0].id) ? local[0].id : ''
    $('#device2').value =
      local.length === 2 ? local[1].id : local[0].channels.length === 2 ? 'split' : ''
  }
}
async function link(command = '') {
  try {
    linkStatus = await (
      await fetch('/link' + (command ? '?' + command : ''), { method: command ? 'POST' : 'GET' })
    ).json()
    if (overlay === 'mic') {
      $('#pairing').innerHTML = phoneInfo()
      if (linkStatus.running && !linkStatus.qr)
        setTimeout(() => {
          if (overlay === 'mic') link()
        }, 850)
    }
  } catch {
    toast('Lokalen Server prüfen.')
  }
}
let activating = false
async function activate() {
  if (activating) return
  const a = $('#device1')?.value || '',
    b = $('#device2')?.value || ''
  if (inputs().every((x) => x?.phone)) return toast('Beide Plätze sind bereits mit Handys belegt.')
  activating = true
  try {
    await connect(a, b === 'split', b === 'split' ? '' : b)
    devicesList = await devices()
    if (overlay === 'mic' && !$('#cal')?.textContent.includes('Messung läuft')) panel()
  } catch (e) {
    toast(audioError(e))
  } finally {
    activating = false
  }
}
document.addEventListener('deviceschange', (e) => {
  if (e.detail) toast('Handymikrofon gewechselt. Bitte die Latenz erneut messen.')
  show()
  if (overlay === 'mic') panel()
  if (overlay === 'soundcheck') close()
  if (page === 'setup' && !overlay) setup()
  if (page === 'play' && !runDemo && active?.missing(e.detail)) pause(true)
})
setInterval(() => {
  if (overlay === 'mic' || page === 'setup') {
    const src = inputs()
    const live = src.filter(Boolean)
    const meters = overlay === 'mic' ? src : [live[0], live[1] || live[0]]
    meters.forEach((s, i) => {
      const v = s?.latest(),
        fresh = v && performance.now() - v.time < 900
      updateLevel(overlay === 'mic' ? i : 'Setup' + i, fresh ? v : null)
      if (overlay === 'soundcheck')
        updateLevel('Check' + i, fresh && v.db >= threshold(s, track) ? v : null)
      if ($('#rtt' + i) && s) $('#rtt' + i).textContent = fresh ? s.info?.() || 'Mac' : 'Kein Signal'
    })
  }
}, 24)
function leaderboard() {
  const list = records.slice().sort((a, b) => b.points - a.points)
  modal(
    'scores',
    'Bestenliste',
    list.length
      ? '<div class="ranking">' +
          list
            .map(
              (r, i) =>
                '<div class="row"><strong>' +
                (i + 1) +
                '</strong><section>' +
                esc(r.names) +
                '<p>' +
                esc(r.song) +
                ' · ' +
                esc(r.mode) +
                '</p></section><b>' +
                r.points.toLocaleString('de-DE') +
                '</b></div>',
            )
            .join('') +
          '</div>'
      : '<p>Hier landen eure Ergebnisse nach der ersten gesungenen Runde.</p>',
  )
}
let audition
function stopPreview() {
  audition?.player?.stop()
  if (audition) {
    clearTimeout(audition.timer)
    if (audition.button) audition.button.innerHTML = icon('Play') + '<span>Anhören</span>'
  }
  audition = null
}
const savedStars = new Set(read('svStars', [], Array.isArray))
let filters = standard(),
  matches = [],
  rendered = 0
function theme(i) {
  songIndex = i
  if (!songs[i]) return
  selectStage(songs[i])
  document
    .querySelectorAll('.song .row')
    .forEach((el) => el.setAttribute('aria-pressed', el.dataset.action === 'song' + i))
}
function option(value, text, selected) {
  return (
    '<option value="' +
    esc(value) +
    '" ' +
    (value === selected ? 'selected' : '') +
    '>' +
    esc(text) +
    '</option>'
  )
}
function picker(id, label, list) {
  return (
    '<select aria-label="' +
    label +
    '" id="' +
    id +
    '">' +
    list.map((x) => option(x[0], x[1], filters[id])).join('') +
    '</select>'
  )
}
function library() {
  const data = facets(songs)
  const showAll = 'Alle Genres'
  render(
    'songs',
    top('menu') +
      '<main class="catalog"><div class="row heading">' +
      label(modes[mode][0] + ' · Songauswahl') +
      btn('add', 'Importieren', 'Plus', 'plain') +
      '</div>' +
      title('Was singt ihr?') +
      '<div class="searchbar">' +
      icon('Search') +
      '<input autocomplete="off" type="search" id="query" aria-label="Songs durchsuchen" placeholder="Titel, Interpret, Jahr …" value="' +
      esc(filters.q) +
      '"><span id="amount" aria-live="polite"></span></div>' +
      '<div class="filters">' +
      picker('genre', 'Genre', [['', showAll], ...data.genres.map((g) => [g, g])]) +
      picker('decade', 'Jahrzehnt', [['', 'Alle Zeiten'], ...data.decades.map((d) => [d, d])]) +
      picker('sort', 'Sortieren', [
        ['default', 'Sortieren'],
        ['title', 'Titel A–Z'],
        ['artist', 'Interpret A–Z'],
        ['year', 'Neueste zuerst'],
        ['oldest', 'Älteste zuerst'],
        ['short', 'Kürzeste zuerst'],
        ['recent', 'Zuletzt importiert'],
      ]) +
      btn('favorites', 'Nur Favoriten', 'Heart', 'round') +
      '</div>' +
      '<div class="list"></div><div class="row tools">' +
      btn('random', 'Zufall', 'Shuffle', 'plain') +
      btn('clear', 'Zurücksetzen', 'RotateCcw', 'plain') +
      '</div></main>' +
      stageSelector() +
      footer(),
  )
  $('#query').oninput = (e) => {
    filters.q = e.target.value
    refresh(false)
  }
  for (const key of ['genre', 'decade', 'sort'])
    $('#' + key).onchange = (e) => {
      filters[key] = e.target.value
      refresh(false)
    }
  $('.list').onscroll = (e) => {
    const list = e.target
    if (list.scrollTop + list.clientHeight > list.scrollHeight - 140) appendRows(rendered + 30)
  }
  refresh(true)
  show()
}
function appendRows(count) {
  const list = $('.list')
  const rows = matches.slice(rendered, count)
  rendered += rows.length
  if (!rows.length) return
  list.insertAdjacentHTML(
    'beforeend',
    rows
      .map((i) => {
        const s = songs[i],
          favorite = savedStars.has(s.id)
        return (
          '<div class="song"><button data-action="song' +
          i +
          '" class="row" aria-pressed="' +
          (i === songIndex) +
          '" title="' +
          esc(s.artist + ' · ' + s.title) +
          '"><i class="cover cover' +
          (i % 3) +
          '"><b></b></i><section><strong>' +
          esc(s.title) +
          '</strong><p>' +
          esc([s.artist, s.genre, s.year].filter(Boolean).join(' · ')) +
          '</p></section><span>' +
          clock(s.duration) +
          '</span></button>' +
          '<div class="songTools">' +
          btn('preview' + i, 'Anhören', 'Play', 'round plain') +
          btn(
            'star' + i,
            favorite ? 'Aus Favoriten entfernen' : 'Als Favorit markieren',
            'Heart',
            'round plain' + (favorite ? ' liked' : ''),
          ) +
          (!s.builtin ? btn('edit' + i, 'Songdaten bearbeiten', 'Pencil', 'round plain') : '') +
          '</div></div>'
        )
      })
      .join(''),
  )
}
function reveal(i) {
  if (i == null) return
  if (matches.indexOf(i) >= rendered) appendRows(matches.indexOf(i) + 20)
  theme(i)
  const row = $('.song [aria-pressed=true]')?.parentElement,
    list = $('.list')
  if (!row || !list) return
  const r = row.getBoundingClientRect(),
    l = list.getBoundingClientRect()
  if (r.top < l.top) list.scrollTop -= l.top - r.top + 5
  else if (r.bottom > l.bottom) list.scrollTop += r.bottom - l.bottom + 5
}
function refresh(preserve) {
  stopPreview()
  matches = findSongs(songs, filters, savedStars)
  rendered = 0
  $('#amount').textContent = matches.length + ' / ' + songs.length
  $('[data-action=favorites]').setAttribute('aria-pressed', filters.stars)
  $('[data-action=clear]').hidden = JSON.stringify(filters) === JSON.stringify(standard())
  $('[data-action=random]').disabled = !matches.length
  const list = $('.list')
  list.scrollTop = 0
  list.innerHTML = matches.length
    ? ''
    : '<p class="empty">Keine Songs gefunden. Versuche andere Filter.</p>'
  if (!matches.length) return
  appendRows(30)
  reveal(preserve && matches.includes(songIndex) ? songIndex : matches[0])
}
function moveSong(key) {
  if (!matches.length) return
  stopPreview()
  const at = matches.indexOf(songIndex)
  const target = {
    Home: 0,
    End: matches.length - 1,
    PageUp: Math.max(0, at - 5),
    PageDown: Math.min(matches.length - 1, at + 5),
  }[key]
  const delta = ['ArrowDown', 'ArrowRight'].includes(key) ? 1 : -1
  reveal(matches[target ?? (at + delta + matches.length) % matches.length])
}
function changeSong(i) {
  const s = songs[i]
  modal(
    'edit',
    'Songdaten',
    '<form id="metadata">' +
      [
        ['title', 'Titel'],
        ['artist', 'Interpret'],
        ['genre', 'Genre'],
        ['year', 'Jahr'],
        ['language', 'Sprache'],
      ]
        .map(
          ([key, text]) =>
            '<label>' +
            text +
            '<input name="' +
            key +
            '" type="text" ' +
            (key === 'year'
              ? 'inputmode="numeric" pattern="[1-9][0-9]{3}" maxlength="4"'
              : 'maxlength="140"') +
            (key === 'title' ? ' required' : '') +
            ' value="' +
            esc(s[key] || '') +
            '"></label>',
        )
        .join('') +
      '<div class="row">' +
      btn('delete' + i, 'Entfernen', 'Trash2', 'plain').replace('<button', '<button type="button"') +
      '<button type="submit" class="btn accent">Speichern</button></div></form>',
  )
  $('#metadata').onsubmit = async (e) => {
    e.preventDefault()
    const form = e.target
    const values = Object.fromEntries([...new FormData(form)].map(([key, v]) => [key, v.trim()]))
    if (!values.title) return toast('Bitte einen Titel eingeben.')
    const updated = {
      ...s,
      ...values,
      year: Number(values.year) || null,
      artist: values.artist || 'Unbekannt',
      genre: values.genre || 'Ohne Genre',
    }
    try {
      await set(s.id, updated)
    } catch {
      return toast('Songdaten konnten nicht gespeichert werden.')
    }
    songs[i] = updated
    if (form.isConnected) {
      close()
      songIndex = i
      filters = standard()
      library()
    }
  }
}
function importer() {
  modal(
    'add',
    'Songs importieren',
    '<p>Wähle je Song die Audiodatei und die UltraStar-TXT gemeinsam aus. Für mehrere Songs muss der Audioname in der TXT stehen oder beide Dateien müssen bis auf die Endung gleich heißen. Alle Dateien bleiben im Browser.</p><p>Unterstützt werden Songs mit konstantem Tempo und absoluten Zeiten. Bei mehreren Stimmen verwenden alle die erste Melodie.</p><input type="file" id="files" multiple accept="audio/*,.txt" hidden>' +
      btn('files', 'Dateien auswählen', 'Plus', 'accent') +
      '<p id="status"></p>',
  )
  let busy = false
  $('#files').onchange = async (e) => {
    if (busy) return
    busy = true
    const files = [...e.target.files]
    const status = $('#status')
    try {
      const active = () => status.isConnected && overlay === 'add' && $('#status') === status
      const submit = dialog.querySelector('[data-action=files]')
      submit.disabled = true
      const batch = await collectSongs(files, prepare, (t) => (status.textContent = t), active)
      if (!batch || !active()) return
      await setMany(batch.map((s) => [s.id, s]))
      const firstIndex = songs.length
      songs.push(...batch)
      if (active()) {
        filters = standard()
        songIndex = firstIndex
        close()
        library()
        if (batch.length > 1) toast(batch.length + ' Songs importiert.')
      } else if (page === 'songs') library()
    } catch (err) {
      if (!status.isConnected) return
      dialog.querySelector('[data-action=files]').disabled = false
      status.textContent = (err.message || 'Import fehlgeschlagen.') + ' Nichts importiert.'
      busy = false
      e.target.value = ''
    }
  }
}
function party() {
  modal('party', 'Partyrunde', '')
  dialog.append(
    cupForm(
      mode,
      names,
      (value) => {
        cup = value
        close()
      },
      toast,
    ),
  )
}
function cupMenu(destination) {
  modal(
    'cup',
    cup.index === cup.turns.length ? 'Endstand' : 'Partyrunde',
    (cup.table.length ? standings(cup) : '<p>Die Runde ist noch offen.</p>') +
      '<div class="row">' +
      btn('close', 'Zurück', 'ArrowLeft', 'plain') +
      btn(destination === 'menu' ? 'exitMenu' : 'exitSongs', 'Runde beenden', 'Check', 'accent') +
      '</div>',
  )
}
let arcade = read('svArcade', true, (b) => typeof b === 'boolean')
function powerGuide() {
  const duel = mode === 1
  const list = Object.keys(items).filter((id) => duel || !isAttack(id))
  modal(
    'powers',
    'Power-ups',
    '<p>Ab 72 % auf der markierten Note startet das Power-up automatisch.</p>' +
      (duel
        ? '<p>Angriffe gibt es nur mit zwei Eingängen. Treffen beide die Angriffsnote, heben sich die Angriffe auf. Tomaten aus dem Publikum kosten keine Punkte.</p>'
        : '') +
      '<div class="powerList">' +
      list
        .map(
          (id) =>
            '<div>' +
            token(id) +
            '<section><b style="color:' +
            items[id].tone +
            '">' +
            items[id].name +
            '</b><p>' +
            items[id].rule +
            '</p></section></div>',
        )
        .join('') +
      '</div>' +
      '<p>Der Stern verdoppelt die nächsten drei Noten. Der Diamant verdreifacht die nächsten zwei. Beide bleiben auch im klassischen Spiel aktiv.</p>' +
      '<div class="row">' +
      (cup
        ? '<p>Die Regeln bleiben für diese Partyrunde gleich.</p>'
        : btn(
            'toggleArcade',
            arcade ? 'Klassisch spielen' : 'Extras aktivieren',
            'RotateCcw',
            'plain',
          )) +
      btn('close', 'Fertig', 'Check', 'accent') +
      '</div>',
  )
}
function setup() {
  track = songs[songIndex]
  selectStage(track)
  const sources = inputs().filter(Boolean)
  const hint =
    mode === 0
      ? 'Erreiche deine Ziele und sammle bis zu 10.000 Punkte.'
      : mode === 1
        ? sources.length === 2
          ? 'Ihr singt gleichzeitig. Die höhere Punktzahl gewinnt.'
          : 'Mit einem Mikrofon singt ihr nacheinander. Mit zwei singt ihr gleichzeitig.'
        : sources.length === 2
          ? 'Gleiche Melodie, gemeinsamer Schnitt. Vier synchrone Treffer starten eine Lichtwelle.'
          : 'Singt gemeinsam ins Mikrofon. Ihr erhaltet eine Wertung für das gemeinsame Signal.'
  const cards = Array.from({ length: mode ? 2 : 1 }, (_, i) => {
    const s = sources[i] || sources[0]
    return (
      '<article><label>Spieler ' +
      (i + 1) +
      '<input type="text" data-player="' +
      i +
      '" maxlength="18" value="' +
      esc(playerName(i)) +
      (cup ? '" readonly' : '"') +
      '></label><p class="device">' +
      esc(s?.label || 'Kein Mikrofon') +
      '</p>' +
      meter('Setup' + i) +
      '</article>'
    )
  })
  render(
    'setup',
    top('library') +
      '<main class="pane">' +
      '<div class="row preplay">' +
      label(modes[mode][0] + ' · ' + clock(track.duration)) +
      (cup
        ? btn(
            'standings',
            'Partyrunde · ' + (cup.index + 1) + ' / ' + cup.turns.length,
            'Trophy',
            'plain',
          )
        : btn('party', 'Partyrunde', 'UsersRound', 'plain')) +
      '</div>' +
      title(track.title) +
      '<p>' +
      hint +
      '</p>' +
      (mode === 0
        ? awards({ notes: track.notes.filter((n) => !n.free), best: 0, collected: 0, accuracy: 0 })
        : '') +
      '<button class="boostHint ruleBook" data-action="powers"><b>★</b> Stern ×2 <b>◆</b> Diamant ×3 ' +
      (arcade
        ? (mode === 1 ? token('bomb') + token('tomato') : '') +
          token('shield') +
          token('disco') +
          '<small>+' +
          (mode === 1 ? 4 : 3) +
          '</small>'
        : '') +
      '<span>' +
      (arcade ? 'Power-ups' : 'Klassisch') +
      '</span>' +
      icon('ChevronRight') +
      '</button><div class="grid">' +
      cards.join('') +
      '</div><div class="row">' +
      btn('demo', 'Vorschau', 'Play', 'plain') +
      (sources.length ? btn('soundcheck', 'Soundcheck', 'Volume2', 'plain') : '') +
      (sources.length
        ? btn('play', 'Los geht’s', 'Play', 'accent')
        : btn('mic', 'Mikrofon einrichten', 'Mic', 'accent')) +
      '</div></main>',
  )
  show()
}
function soundcheck() {
  const sources = inputs()
    .filter(Boolean)
    .slice(0, mode === 0 ? 1 : 2)
  if (!sources.length) return
  modal(
    'soundcheck',
    'Soundcheck',
    '<p>Stellt die Boxen auf Spiellautstärke. Lasst die Mikrofone an der Singposition und bleibt während der kurzen Musikprobe still.</p>' +
      '<p>Das Spiel misst, wie laut die Begleitung auf jedem Mikrofon ankommt, und hebt bei Bedarf die Schwelle für diesen Song an. Singt danach zur Probe. Wenn die leise Stimme fehlt, setzt den Wert zurück.</p>' +
      '<div id="noise">' +
      sources
        .map(
          (s, i) =>
            '<div class="row"><span>' +
            esc(s.label) +
            '</span><b>' +
            threshold(s, track) +
            ' dB</b></div>' +
            meter('Check' + i),
        )
        .join('') +
      '</div><p id="measurement"></p><div class="row">' +
      btn('floorReset', 'Zurücksetzen', 'RotateCcw', 'plain') +
      btn('measureMusic', 'Musik messen', 'Volume2', 'accent') +
      '</div>',
  )
}
async function measureMusic() {
  calibration?.abort()
  calibration = new AbortController()
  const sources = inputs()
    .filter(Boolean)
    .slice(0, mode === 0 ? 1 : 2)
  const target = $('#measurement'),
    button = $('[data-action=measureMusic]')
  button.disabled = true
  target.textContent = 'Musikprobe läuft … Bitte noch nicht singen.'
  try {
    const levels = await checkMusic(track, sources, calibration.signal)
    if (!levels || !target.isConnected) return
    soundcheck()
    $('#measurement').textContent = levels
      .map(
        (db, i) =>
          'Eingang ' +
          (i + 1) +
          ' · ' +
          (db === null
            ? 'Keine Messung. Mikrofon prüfen.'
            : db > -14
              ? 'Zu laut. Boxen leiser stellen und wiederholen.'
              : threshold(sources[i], track) + ' dB aktiv.'),
      )
      .join(' ')
  } catch (e) {
    if (target.isConnected) {
      button.disabled = false
      target.textContent = audioError(e)
    }
  }
}
function playerName(i) {
  return cup?.turns[cup.index]?.[i] || names[i].trim() || 'Spieler ' + (i + 1)
}
async function launch(demo = false, round2 = false) {
  if (loading) return
  loading = true
  unlock()
  if (!round2) first = null
  runDemo = demo
  try {
    const requested = inputs().filter(Boolean)
    const buffer = await prepare(track)
    let source = inputs().filter(Boolean)
    if (!demo && round2) {
      const same = source.find((s) => s.source === first?.input?.source)
      if (!same) {
        toast('Das gemeinsame Mikrofon hat sich geändert. Bitte das Duell neu starten.')
        return
      }
      source = [same]
    } else if (
      !demo &&
      (source.length !== requested.length || source.some((s, i) => s.source !== requested[i].source))
    ) {
      toast('Eingänge geändert. Bitte die Zuordnung prüfen.')
      return
    }
    if (!demo && !source.length) {
      panel()
      link()
      return
    }
    const count = round2 ? 1 : demo && mode ? 2 : mode ? source.length : 1
    const singers = Array.from({ length: count }, (_, i) => ({
      input: source[i],
      name: mode === 2 && count === 1 ? 'Team' : playerName(round2 ? 1 : i),
    }))
    page = 'play'
    active = game(
      track,
      buffer,
      singers,
      demo,
      mode === 2,
      finish,
      () => pause(true),
      mode === 0,
      first?.score,
      arcade,
    )
  } catch (e) {
    toast(audioError(e))
  } finally {
    loading = false
  }
}
function pause(missing = false) {
  active?.pause()
  modal(
    'pause',
    missing ? 'Mikrofon prüfen' : 'Pause',
    '<p>' +
      (missing
        ? 'Die Verbindung hat sich geändert. Prüfe die Eingänge vor dem Neustart.'
        : 'Beim Fortsetzen hört ihr die letzte Sekunde als Einstieg noch einmal.') +
      '</p>' +
      (missing ? '' : btn('resume', 'Weitersingen', 'Play', 'accent')) +
      btn('retry', first ? 'Zweite Runde neu starten' : 'Neu starten', 'RotateCcw') +
      btn('backSetup', 'Zur Vorbereitung', 'ArrowLeft'),
  )
}
function finish(players, sync) {
  active = null
  if (mode === 1 && players.length === 1 && !first) {
    first = players[0]
    render(
      'swap',
      top('backSetup') +
        '<main class="pane">' +
        label('Mikrofon wechseln') +
        title(playerName(1) + ' ist dran') +
        '<p>' +
        esc(first.name) +
        ' hat ' +
        first.score.score +
        ' Punkte erreicht. Jetzt singst du denselben Song.</p>' +
        btn('second', 'Zweite Runde starten', 'Play', 'accent') +
        '</main>',
    )
    return
  }
  if (first) players.unshift(first)
  const avg = (key) => Math.round(players.reduce((sum, p) => sum + p.score[key], 0) / players.length)
  const headline = runDemo
    ? 'Vorschau beendet'
    : mode === 1
      ? players[0].score.score === players[1].score.score
        ? 'Unentschieden'
        : (players[0].score.score > players[1].score.score ? players[0] : players[1]).name + ' gewinnt!'
      : mode === 2
        ? 'Euer Team-Score'
        : playerName(0)
  const results =
    mode === 2
      ? [
          {
            name: playerName(0) + ' & ' + playerName(1),
            score: {
              score: avg('score'),
              accuracy: avg('accuracy'),
              collected: players.reduce((sum, p) => sum + p.score.collected, 0),
              best: sync?.best ?? Math.max(...players.map((p) => p.score.best)),
            },
          },
        ]
      : players
  const medals = (accuracy) => {
    const levels = [50, 75, 90]
    const earned = levels.filter((min) => accuracy >= min).length
    return (
      '<span class="medals" role="img" aria-label="' +
      earned +
      ' von drei Sternen" title="Sterne ab 50, 75 und 90 % Trefferquote">' +
      levels
        .map(
          (min, i) =>
            '<i class="' +
            (accuracy >= min ? 'lit' : '') +
            '" style="--star:' +
            i +
            '">' +
            icon('Star') +
            '</i>',
        )
        .join('') +
      '</span>'
    )
  }
  const card = (p) =>
    '<article><h3>' +
    '<span>' +
    esc(p.name) +
    '</span>' +
    medals(p.score.accuracy) +
    '</h3><div class="big">' +
    p.score.score.toLocaleString('de-DE') +
    ' <small>Punkte</small></div>' +
    ribbon(mode === 2 ? players : [p]) +
    '<p>' +
    p.score.accuracy +
    ' % Trefferquote · ' +
    (sync ? 'Beste Synchron-Serie ' : 'Beste Serie ') +
    p.score.best +
    (sync ? ' · Synchron getroffen ' + sync.hits + '/' + sync.total : '') +
    ' · Power-ups ' +
    p.score.collected +
    (p.score.blocks ? ' · ' + p.score.blocks + '× geschützt' : '') +
    '</p>' +
    (p.progress ? '<div class="progressNote">' + icon('Trophy') + p.progress + '</div>' : '') +
    (mode === 0 ? awards(p.score) : '') +
    '</article>'
  let newBest = false
  if (!runDemo) {
    for (const p of results) {
      const people = mode === 2 ? [playerName(0), playerName(1)] : [p.name]
      const key = recordKey(track.id, mode, people),
        points = p.score.score
      const previous = personal.get(key)
      if (previous == null || points > previous) {
        personal.set(key, points)
        if (previous != null) newBest = true
      }
      p.progress =
        previous == null
          ? 'Erster Auftritt'
          : points > previous
            ? 'Neuer Rekord · +' + (points - previous).toLocaleString('de-DE')
            : points === previous
              ? 'Rekord eingestellt'
              : 'Bestwert ' + previous.toLocaleString('de-DE')
      const row = { names: p.name, points, song: track.title, songId: track.id, mode: modes[mode][0] }
      records.push(row)
      if (cup) cup.table.push({ ...row, id: cup.table.length, card: card(p) })
    }
    if (cup) cup.index++
    records = records.sort((a, b) => b.points - a.points).slice(0, 100)
    if (!write('svRecords', records) || !write('svBests', [...personal]))
      toast('Die Bestenliste bleibt nur bis zum Schließen des Spiels erhalten.')
  }
  const done = cup && cup.index === cup.turns.length
  const actions = cup
    ? runDemo
      ? btn('backSetup', 'Zur Partyrunde', 'ArrowLeft', 'accent')
      : done
        ? btn('exitSongs', 'Song wechseln', 'Music2', 'plain') +
          btn('cupAgain', 'Revanche', 'RotateCcw', 'accent')
        : btn('standings', 'Zwischenstand', 'Trophy', 'plain') +
          btn('nextTurn', mode ? 'Nächstes Paar' : 'Weitergeben', 'ArrowRight', 'accent')
    : btn('library', 'Song wechseln', 'Music2', 'plain') +
      btn('backSetup', 'Noch mal', 'RotateCcw', 'accent')
  render(
    'result',
    top('menu') +
      '<main class="pane">' +
      label((cup ? modes[mode][0] + ' · ' : '') + track.title) +
      title(done ? 'Endstand' : headline) +
      (done ? standings(cup) : '') +
      (done ? '' : '<div class="grid">' + results.map(card).join('') + '</div>') +
      (cup && !done && !runDemo
        ? '<p>Als Nächstes · ' + esc(cup.turns[cup.index].join(' & ')) + '</p>'
        : '') +
      '<div class="row">' +
      actions +
      '</div></main>',
  )
  const bursts =
    avg('accuracy') >= 90 || newBest ? 7 : avg('accuracy') >= 60 ? 4 : avg('accuracy') >= 30 ? 1 : 0
  for (let i = 0; i < bursts; i++)
    hit(
      Math.random() * innerWidth,
      Math.random() * innerHeight * 0.65,
      ['#e1ff39', '#ff4499', '#62daff'][i % 3],
      40,
    )
}
async function action(id) {
  if (loading) return
  if (id.startsWith('details')) {
    const row = cup?.table[Number(id.slice(7))]
    if (row)
      modal(
        'details',
        'Auftritt',
        row.card +
          (cup.index < cup.turns.length ? btn('standings', 'Zum Zwischenstand', 'Trophy', 'plain') : ''),
      )
    return
  }
  if (id.startsWith('edit')) return changeSong(+id.slice(4))
  if (id.startsWith('star')) {
    const i = +id.slice(4),
      key = songs[i].id
    const active = !savedStars.has(key)
    if (active) savedStars.add(key)
    else savedStars.delete(key)
    write('svStars', [...savedStars])
    if (filters.stars) refresh(true)
    else {
      const el = $('[data-action=' + id + ']')
      el.classList.toggle('liked', active)
      el.title = active ? 'Aus Favoriten entfernen' : 'Als Favorit markieren'
      el.querySelector('span').textContent = el.title
    }
    return
  }
  if (id.startsWith('preview')) {
    const i = +id.slice(7),
      stop = audition?.i === i
    stopPreview()
    if (stop) return
    theme(i)
    const s = songs[i],
      button = $('[data-action=' + id + ']')
    const a = (audition = { button, i })
    button.innerHTML = icon('Pause') + '<span>Stopp</span>'
    try {
      const buffer = await prepare(s)
      if (audition !== a) return
      a.player = play(s, buffer, 0)
      a.timer = setTimeout(
        () => {
          if (a === audition) stopPreview()
        },
        Math.min(12000, s.duration * 1000),
      )
    } catch (e) {
      if (a === audition) {
        stopPreview()
        toast(audioError(e))
      }
    }
    return
  }
  if (id.startsWith('mode')) {
    select(+id.slice(4))
    library()
    return
  }
  if (id.startsWith('song')) {
    songIndex = +id.slice(4)
    setup()
    return
  }
  if (id.startsWith('delete')) {
    const i = +id.slice(6)
    modal(
      'remove',
      'Song entfernen?',
      '<p>' +
        esc(songs[i].title) +
        ' aus dem lokalen Spiel löschen? Die Originaldatei bleibt erhalten.</p>' +
        btn('remove', 'Entfernen', 'Trash2'),
    )
    $('[data-action=remove]').onclick = async () => {
      try {
        await del(songs[i].id)
      } catch {
        toast('Song konnte nicht entfernt werden.')
        return
      }
      savedStars.delete(songs[i].id)
      write('svStars', [...savedStars])
      filters = standard()
      songs.splice(i, 1)
      songIndex = 0
      close()
      library()
    }
    return
  }
  if (cup && ['menu', 'library'].includes(id)) {
    if (cup.index < cup.turns.length) return cupMenu(id)
    cup = null
  }
  switch (id) {
    case 'powers':
      powerGuide()
      break
    case 'toggleArcade':
      if (!cup) {
        arcade = !arcade
        write('svArcade', arcade)
        close()
      }
      break
    case 'party':
      party()
      break
    case 'standings':
      cupMenu('library')
      break
    case 'exitMenu':
    case 'exitSongs':
      cup = null
      close()
      if (id === 'exitMenu') menu()
      else library()
      show()
      break
    case 'cupAgain':
      cup.table = []
      cup.index = 0
      setup()
      break
    case 'nextTurn':
      setup()
      break
    case 'menu':
      menu()
      show()
      break
    case 'library':
      library()
      break
    case 'nextStage':
    case 'prevStage':
      cycleStage(songs[songIndex], id === 'nextStage' ? 1 : -1)
      break
    case 'favorites':
      filters.stars = !filters.stars
      refresh(false)
      break
    case 'clear':
      filters = standard()
      library()
      break
    case 'random': {
      const eligible = matches.filter((i) => i !== songIndex)
      if (matches.length) {
        stopPreview()
        reveal(eligible[Math.floor(Math.random() * eligible.length)] ?? songIndex)
      }
      break
    }
    case 'add':
      importer()
      break
    case 'files':
      $('#files').click()
      break
    case 'close':
      close()
      break
    case 'full':
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        toast('Vollbild mit Ctrl + Cmd + F aktivieren.')
      }
      break
    case 'mic':
      panel()
      link()
      break
    case 'link':
      link('start')
      break
    case 'unlink':
      link('stop')
      break
    case 'soundcheck':
      soundcheck()
      break
    case 'measureMusic':
      measureMusic()
      break
    case 'floorReset': {
      calibration?.abort()
      inputs().forEach((s) => {
        if (s) delete s.source.floor
      })
      soundcheck()
      break
    }
    case 'calibrate':
      measure()
      break
    case 'connect':
      activate()
      break
    case 'disconnect':
      disconnect()
      break
    case 'settings':
      options()
      break
    case 'scores':
      leaderboard()
      break
    case 'reset':
      Object.assign(settings, defaults)
      save()
      options()
      break
    case 'demo':
      launch(true)
      break
    case 'play':
      launch()
      break
    case 'pause':
      pause()
      break
    case 'resume':
      if (!active || !dialog.querySelector('[data-action=resume]')) return
      close()
      unlock()
      active.resume()
      break
    case 'second':
      launch(false, true)
      break
    case 'retry':
    case 'backSetup':
      active?.stop()
      active = null
      close()
      setup()
      if (id === 'retry') launch(runDemo, !!first)
      break
  }
}
document.onclick = (e) => {
  const id = e.target.closest('button')?.dataset.action
  if (id) action(id)
}
document.onfullscreenchange = () => {
  const el = $('[data-action=full] svg')
  if (el) el.outerHTML = icon(document.fullscreenElement ? 'Minimize' : 'Maximize')
}
document.onvisibilitychange = () => {
  if (document.hidden && page === 'play' && !overlay) pause()
}
document.onkeydown = (e) => {
  if (!overlay && page === 'songs') {
    if (e.key === '/' && !e.target.matches('input,select')) {
      e.preventDefault()
      $('#query').focus()
      return
    }
    if (e.target.id === 'query') {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault()
        if (e.key === 'Enter' && matches.length) action('song' + songIndex)
        else if (e.key === 'Escape' && filters.q) {
          e.target.value = filters.q = ''
          refresh(false)
        } else e.target.blur()
      } else if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        e.target.blur()
        moveSong(e.key)
      }
      return
    }
    if (!e.target.matches('select') && ['Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
      e.preventDefault()
      moveSong(e.key)
      return
    }
    if (e.key === 'Enter' && !matches.length && !e.target.matches('button,select')) {
      e.preventDefault()
      return
    }
  }
  if (e.target.matches('input[data-player]') && ['Escape', 'Enter'].includes(e.key)) {
    e.preventDefault()
    e.target.blur()
    return
  }
  if (overlay || e.target.matches('input,select') || e.metaKey || e.ctrlKey || e.altKey) return
  const k = e.key
  if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Escape', 'Enter', ' ', 'f', 'F'].includes(k))
    return
  if (e.target.matches('button:focus-visible') && (k === 'Enter' || k === ' ') && page !== 'play') return
  e.preventDefault()
  if (k === 'f' || k === 'F') return action('full')
  if (page === 'play') {
    if (['Escape', ' '].includes(k)) pause()
    return
  }
  if (k === 'Escape')
    return action(page === 'setup' ? 'library' : page === 'swap' ? 'backSetup' : 'menu')
  if (k === 'Enter')
    return action(
      {
        menu: 'library',
        songs: 'song' + songIndex,
        setup: inputs().some(Boolean) ? 'play' : 'mic',
        result:
          cup && !runDemo ? (cup.index === cup.turns.length ? 'cupAgain' : 'nextTurn') : 'backSetup',
        swap: 'second',
      }[page],
    )
  const dir = ['ArrowDown', 'ArrowRight'].includes(k) ? 1 : -1
  if (k.startsWith('Arrow')) {
    document.activeElement.blur()
    if (page === 'menu') select(mode + dir)
    if (page === 'songs') moveSong(k)
  }
}
