import assert from 'node:assert/strict'
export default async function (p) {
  await p.setViewportSize({ width: 1024, height: 768 })
  await p.addInitScript(() => {
    localStorage.svOptions = JSON.stringify({ offset: 320 })
    const music = new Set()
    const connect = AudioNode.prototype.connect,
      start = AudioBufferSourceNode.prototype.start
    let delay,
      started = false
    AudioContext.prototype.createMediaStreamSource = function (s) {
      delay = this.createDelay(1)
      delay.delayTime.value = 0.32
      return delay
    }
    AudioNode.prototype.connect = function (node, ...args) {
      if (this instanceof AudioBufferSourceNode) music.add(node)
      if (delay && node === this.context.destination && this instanceof GainNode) {
        if (!music.has(this)) return connect.call(this, delay)
        return node
      }
      return connect.call(this, node, ...args)
    }
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (!started) {
        started = true
        const timer = setInterval(() => {
          const elapsed = this.context.currentTime - args[0]
          if (elapsed >= 4.58) {
            clearInterval(timer)
            window.pauseAt = elapsed
            document.querySelector('[data-action=pause]').click()
            setTimeout(() => document.querySelector('[data-action=resume]').click(), 750)
          }
        }, 10)
      }
      return start.apply(this, args)
    }
  })
  await p.reload()
  const click = async (id) =>
    await p
      .locator('[data-action="' + id + '"]')
      .first()
      .click()
  await click('mic')
  await click('connect')
  await p.waitForSelector('#device1')
  await click('close')
  await click('mode0')
  await click('song1')
  await click('play')
  await p.waitForSelector('body.result', { timeout: 36000 })
  console.log(
    'Pause with 320ms delay',
    await p.evaluate(() => window.pauseAt),
    await p.locator('main article').innerText(),
  )

  assert.ok(await p.evaluate(() => window.pauseAt >= 4.58))
  assert.equal(await p.locator('.big').innerText(), '10.000 PUNKTE')
}
