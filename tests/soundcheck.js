import assert from 'node:assert/strict'
export default async function (p) {
  await p.addInitScript(() => {
    // Feed the complete mix back at -12 dB without a singer.
    const connect = AudioNode.prototype.connect
    let mic
    AudioContext.prototype.createMediaStreamSource = function () {
      mic = this.createGain()
      mic.gain.value = 0.25
      return mic
    }
    AudioNode.prototype.connect = function (node, ...args) {
      if (mic && node === this.context.destination && this instanceof GainNode)
        return connect.call(this, mic)
      return connect.call(this, node, ...args)
    }
  })
  await p.reload()
  const click = async (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  await click('mic')
  await click('connect')
  await p.waitForSelector('#device1')
  await click('close')
  await click('mode0')
  await click('song1')
  await click('soundcheck')
  await click('measureMusic')
  await p.waitForFunction(() => document.querySelector('#measurement')?.textContent.includes('dB aktiv'))
  console.log(await p.locator('#measurement').innerText())
  await click('close')
  await click('play')
  await p.waitForSelector('body.result', { timeout: 36000 })
  const points = await p.locator('.big').innerText()
  console.log('Accompaniment only:', points)
  assert.equal(points, '0 PUNKTE')
}
