// Isolated local integration fixture. Replace tunnel creation with a loopback URL.
import { chromium } from 'playwright-core'
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs'
import assert from 'node:assert/strict'
process.env.PORT = String(35800 + Math.floor(Math.random() * 800))
const host = 'http://127.0.0.1:' + process.env.PORT
const source = readFileSync('server.js', 'utf8')
const fixture = './.phone-fixture-' + process.pid + '.js'
writeFileSync(
  fixture,
  source.slice(0, source.indexOf('function start(')) +
    `
function start(){
  origin='http://127.0.0.1:'+phoneServer.address().port
  token='integration'; qr=origin+'/'+token;tunnel={kill(){}}
}
` +
    source.slice(source.indexOf("process.on('exit'")),
)
await import('..' + fixture.slice(1))
unlinkSync(fixture)
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--disable-gpu', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
})
let code = 1
try {
  const page = async (phone = false) => {
    const p = await b.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 720 },
    })
    p.on('pageerror', console.error)
    p.setDefaultTimeout(16000)
    if (phone)
      await p.addInitScript(() => {
        const send = RTCDataChannel.prototype.send
        RTCDataChannel.prototype.send = function (data) {
          if (!window.drop) return send.call(this, data)
        }
        const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
        window.tracks = []
        navigator.mediaDevices.getUserMedia = async (constraints) => {
          const stream = await gum(constraints)
          window.tracks.push(...stream.getTracks())
          if (window.delay) await new Promise((r) => setTimeout(r, 350))
          return stream
        }
        AudioContext.prototype.createMediaStreamSource = function () {
          const osc = this.createOscillator()
          osc.frequency.value = location.hash ? 330 : 440
          osc.start()
          return osc
        }
      })
    return p
  }
  const desktop = await page()
  await desktop.goto(host)
  await desktop.locator('[data-action=mic]').click()
  const { qr } = await (
    await fetch(host + '/link?start', { method: 'POST', headers: { Origin: host } })
  ).json()
  assert.equal((await fetch(new URL('/app.js', qr))).status, 404)
  assert.equal((await fetch(new URL('/beat.wav', qr))).status, 404)
  const a = await page(true),
    d = await page(true)
  await a.goto(qr)
  await a.locator('[data-action=join0]').click()
  await a.waitForSelector('#route')
  await d.goto(qr + '#2')
  await d.waitForSelector('[data-action=join0]:disabled')
  await d.locator('[data-action=join1]').click()
  await d.waitForSelector('#route')
  await d.waitForTimeout(3000)
  console.log(await desktop.locator('.grid').innerText(), await d.locator('body').innerText())
  await desktop.waitForFunction(
    () =>
      document.getElementById('pitch0')?.textContent === 'A4' &&
      document.getElementById('pitch1')?.textContent === 'E4',
  )
  await a.waitForTimeout(1700)
  console.log(await desktop.locator('.grid').innerText())
  console.log(await a.locator('#route').innerText(), await d.locator('#route').innerText())
  await a.screenshot({ path: '/tmp/phone.png' })
  await a.waitForFunction(() => document.querySelector('#route').textContent.includes('Direkt'))
  await a.evaluate(() => (window.drop = true))
  await a.waitForFunction(() => document.querySelector('#route').textContent.includes('HTTPS'))
  await desktop.waitForFunction(
    () =>
      document.querySelector('#rtt0').textContent.includes('HTTPS') &&
      document.querySelector('#pitch0').textContent === 'A4',
  )
  await a.evaluate(() => {
    window.delay = true
    const select = document.querySelector('select')
    for (const i of [1, 0]) {
      select.selectedIndex = i
      select.dispatchEvent(new Event('change'))
    }
  })
  await a.waitForTimeout(1250)
  const live = (p) => p.evaluate(() => window.tracks.filter((t) => t.readyState === 'live').length)
  assert.equal(await live(a), 1)
  await a.locator('[data-action=stop]').click()
  assert.equal(await live(a), 0)
  await desktop.waitForFunction(() => document.getElementById('rtt0')?.textContent === 'Frei')
  await fetch(host + '/link?stop', { method: 'POST', headers: { Origin: host } })
  await d.waitForFunction(() => window.tracks.every((t) => t.readyState === 'ended'))
  console.log('RTC loss recovered via relay, no leaked mic after rapid switches, stop, shutdown')
  code = 0
} finally {
  await b.close()
  process.exitCode = code
  setTimeout(() => process.exit(code), 600).unref()
}
