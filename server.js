import http from 'node:http'
import { randomBytes } from 'node:crypto'
import { createReadStream, statSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { WebSocketServer } from 'ws'
import QRCode from 'qrcode'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const port = Number(process.env.PORT || 3177),
  host = '127.0.0.1:' + port,
  local = 'http://' + host
const types = {
  js: 'text/javascript',
  css: 'text/css',
  html: 'text/html',
  woff2: 'font/woff2',
  wav: 'audio/wav',
  png: 'image/png',
  webp: 'image/webp',
}
let tunnel,
  origin = '',
  token = '',
  error = '',
  qr = ''
const guests = ['/tap.js', '/detector.js', '/phone.js', '/style.css', '/title.woff2', '/text.woff2']
const send = (s, data) => {
  if (s?.readyState === 1) s.send(JSON.stringify(data))
}
const end = (res, code = 404) => res.writeHead(code).end()
const json = (res, x) =>
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(x))
function serve(remote) {
  const server = http.createServer((req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('Referrer-Policy', 'no-referrer')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; connect-src 'self' ws://" +
        host +
        " wss:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; frame-ancestors 'none'",
    )
    let path = req.url.split('?')[0]
    if (remote) {
      if (!token || (path != '/' + token && !guests.includes(path))) return end(res)
      if (path === '/' + token) path = '/phone.html'
    } else {
      if (req.headers.host !== host) return end(res, 403)
      if (path === '/') path = '/index.html'
      if (path === '/link') {
        if (req.method === 'POST' && req.headers.origin === local) {
          if (req.url.endsWith('?start')) start()
          if (req.url.endsWith('?stop')) stop()
        }
        return json(res, { qr, error, running: !!tunnel })
      }
    }
    if (!/^\/(art\/)?[a-zA-Z0-9._-]+$/.test(path)) return end(res)
    let file = 'public' + path,
      type = types[path.split('.').at(-1)]
    if (!type || !statSync(file, { throwIfNoEntry: false })?.isFile()) return end(res)
    res.setHeader('Content-Type', type)
    createReadStream(file).pipe(res)
  })
  server.on('upgrade', (req, socket, head) => {
    const allowed = remote
      ? token && req.url === '/pair/' + token && req.headers.origin === origin
      : req.headers.host === host && req.headers.origin === local && req.url === '/control'
    if (!allowed) return socket.destroy()
    wss.handleUpgrade(req, socket, head, (ws) => connect(ws, remote))
  })
  return server
}
const wss = new WebSocketServer({ noServer: true, maxPayload: 32768 })
let desktop
const phones = [null, null]
function status() {
  for (const s of wss.clients)
    if (s.remote || desktop === s) send(s, { state: phones.map(Boolean), hostOnline: !!desktop })
}
function connect(ws, remote) {
  ws.on('error', () => ws.terminate())
  ws.alive = true
  ws.remote = remote
  if (!remote) {
    desktop?.close(4001, 'Neue Spielansicht')
    desktop = ws
  }
  ws.on('pong', () => (ws.alive = true))
  ws.on('message', (raw) => {
    let msg
    try {
      msg = JSON.parse(raw)
    } catch {
      return
    }
    if (!msg || typeof msg !== 'object') return
    if (!remote) {
      if (desktop !== ws) return
      if ([0, 1].includes(msg.slot)) send(phones[msg.slot], msg)
      return
    }
    if ([0, 1].includes(msg.join)) {
      if (phones[msg.join] || phones.includes(ws)) return send(ws, { busy: true })
      phones[msg.join] = ws
      send(ws, { joined: msg.join })
      status()
    } else if (msg.leave) {
      const i = phones.indexOf(ws)
      if (i >= 0) phones[i] = null
      status()
    } else if (phones.includes(ws)) {
      const { signal, sample, pong, changed } = msg
      send(desktop, { signal, sample, pong, changed, slot: phones.indexOf(ws) })
    }
  })
  ws.on('close', () => {
    if (ws === desktop) desktop = null
    const i = phones.indexOf(ws)
    if (i >= 0) phones[i] = null
    status()
  })
  status()
}
setInterval(() => {
  for (const s of wss.clients) {
    if (!s.alive) {
      s.terminate()
      continue
    }
    s.alive = false
    s.ping()
  }
}, 7000).unref()
const phoneServer = serve(true),
  main = serve(false)
function stop() {
  const proc = tunnel
  tunnel = null
  origin = token = qr = error = ''
  for (const s of wss.clients) if (s.remote) s.terminate()
  proc?.kill()
}
function start() {
  if (tunnel) return
  error = ''
  const proc = (tunnel = spawn(
    existsSync('./bin/cloudflared') ? './bin/cloudflared' : 'cloudflared',
    ['tunnel', '--no-autoupdate', '--url', 'http://127.0.0.1:' + phoneServer.address().port],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  ))
  const fail = (err) => {
    if (proc === tunnel) {
      stop()
      error =
        err?.code === 'ENOENT'
          ? 'Für die QR-Verbindung bitte cloudflared installieren und das Spiel neu starten.'
          : 'Kein HTTPS-Zugang. Internetverbindung prüfen und erneut versuchen.'
    }
  }
  proc.on('error', fail)
  proc.on('exit', fail)
  setTimeout(() => {
    if (!qr) fail()
  }, 30000).unref()
  async function check(chunk) {
    const url = chunk.toString().match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i)?.[0]
    if (!url || origin || proc !== tunnel) return
    origin = url
    token = randomBytes(18).toString('base64url')
    const data = await QRCode.toDataURL(origin + '/' + token, { margin: 3, width: 420 })
    if (proc === tunnel) qr = data
  }
  proc.stderr.on('data', check)
  proc.stdout.on('data', check)
}
process.on('exit', stop)
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => process.exit())
const open = () => {
  if (process.argv.includes('--open')) spawn('open', ['-a', 'Google Chrome', local])
}
main.on('error', async (e) => {
  if (
    e.code === 'EADDRINUSE' &&
    (
      await fetch(local + '/link')
        .then((r) => r.json())
        .catch(() => null)
    )?.running !== undefined
  ) {
    open()
    return
  }
  console.error(e)
  process.exit(1)
})
main.listen(port, '127.0.0.1', () => {
  phoneServer.listen(0, '127.0.0.1')
  console.log('SingVester läuft auf ' + local + ' • Zum Beenden Ctrl+C drücken.')
  open()
})
