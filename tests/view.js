import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync } from 'node:fs'
// Every run uses a private instance. Never take over the phones of a running party.
const port = String(38500 + (process.pid % 4500))
const server = spawn(process.execPath, ['server.js'], {
  env: { ...process.env, PORT: port },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const errors = []
let browser
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('Testserver nicht verfügbar')
    }),
  ])
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--disable-gpu',
      '--mute-audio',
      '--use-fake-device-for-media-stream',
      '--use-fake-ui-for-media-stream',
    ],
  })
  mkdirSync('.tmp/results', { recursive: true })
  for (const name of process.argv.slice(2)) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    p.on('pageerror', (e) => {
      errors.push(e)
      console.error(e)
    })
    p.setDefaultTimeout(14000)
    await p.goto('http://127.0.0.1:' + port + '/')
    try {
      await (await import('./' + name + '.js')).default(p, browser)
    } finally {
      await p.close()
    }
    if (errors.length) throw errors[0]
    console.log('OK', name)
  }
} finally {
  server.kill()
  await browser?.close()
}
