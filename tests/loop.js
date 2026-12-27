import assert from 'node:assert/strict'
export default async function (p) {
  await p.addInitScript(() => {
    const music = new Set()
    const connect = AudioNode.prototype.connect
    let delay
    AudioContext.prototype.createMediaStreamSource = function (s) {
      delay = this.createDelay(1)
      delay.delayTime.value = 0.174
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
  })
  await p.reload()
  const click = (id) =>
    p
      .locator('[data-action="' + id + '"]')
      .first()
      .click()
  await click('mic')
  await click('connect')
  await p.waitForSelector('#device1')
  await p.waitForTimeout(500)
  await click('calibrate')
  console.log(await p.locator('#cal').innerText())
  await p.waitForTimeout(5650)
  const result = await p.locator('#cal').innerText()
  console.log(result)
  const ms = Number(result.match(/(\d+) ms ausgeglichen/)?.[1])
  assert.ok(Math.abs(ms - 174) < 15, 'Calibration has to recover 174 ms')

  await click('close')
  await click('mode0')
  await click('song1')
  await click('play')
  await p.waitForSelector('body.result', { timeout: 29000 })
  const score = await p.locator('.big').innerText()
  console.log('Web Audio loopback with measured delay:', score)
  assert.equal(score, '10.000 PUNKTE')
}
