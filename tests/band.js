import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { writeFileSync } from 'node:fs'
const code = (
  await build({ entryPoints: ['src/band.js'], globalName: 'Band', write: false, bundle: true })
).outputFiles[0].text
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const p = await b.newPage()
await p.addScriptTag({ content: code })
await p.evaluate(() => {
  window.painter = Band.renderBand()
})
try {
  for (const id of ['city', 'festival', 'alps', 'orbit']) {
    const frames = 24
    for (let i = 0; i < frames; i++) {
      const data = await p.evaluate(([i, id, frames]) => window.painter(i, id, frames), [i, id, frames])
      if (!data.startsWith('data:image/webp;')) throw Error('Missing WebP encoder')
      writeFileSync('public/art/' + id + i + '.webp', Buffer.from(data.split(',')[1], 'base64'))
    }
    console.log('Rendered', id, frames)
  }
} finally {
  await b.close()
}
