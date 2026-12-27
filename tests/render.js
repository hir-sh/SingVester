import { chromium } from 'playwright-core'
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
})
const p = await b.newPage({ viewport: { width: 1850, height: 1200 }, reducedMotion: 'reduce' })
await p.addInitScript(() => {
  window.force3d = true
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (t, opt) {
    return get.call(this, t, { ...opt, preserveDrawingBuffer: true })
  }
})
await p.goto('http://127.0.0.1:3177/')
for (let i = 0; i < 3; i++) {
  await p.evaluate(
    (i) =>
      document
        .querySelectorAll('.mode')
        [i].dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse' })),
    i,
  )
  await p.evaluate(
    () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
  )
  const data = await p.locator('#hero canvas').evaluate((c) => c.toDataURL())
  const fs = await import('node:fs')
  fs.writeFileSync('public/art/mic' + i + '.png', Buffer.from(data.split(',')[1], 'base64'))
}
await b.close()
