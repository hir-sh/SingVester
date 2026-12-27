import assert from 'node:assert/strict'
export function silence() {
  const rate = 48000,
    n = rate * 2,
    b = Buffer.alloc(44 + n)
  b.write('RIFF', 0)
  b.writeUInt32LE(36 + n, 4)
  b.write('WAVEfmt ', 8)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(rate, 24)
  b.writeUInt32LE(rate * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write('data', 36)
  b.writeUInt32LE(n, 40)
  return b
}
export default async function (p) {
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.addInitScript(() => {
    window.activeTracks = []
    const gum = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
    navigator.mediaDevices.getUserMedia = async (c) => {
      const s = await gum(c)
      activeTracks.push(...s.getAudioTracks())
      return s
    }
    AudioContext.prototype.createMediaStreamSource = function () {
      const osc = this.createOscillator()
      osc.frequency.value = 440
      osc.start()
      return osc
    }
  })
  await p.reload()
  const click = (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  const upload = async (notes) => {
    await click('add')
    await p.locator('#files').setInputFiles([
      {
        name: 'short.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('#TITLE:Test\n#ARTIST:Ich\n#BPM:120\n' + notes + '\nE'),
      },
      { name: 'short.wav', mimeType: 'audio/wav', buffer: silence() },
    ])
  }
  await click('mic')
  await p.evaluate(() => {
    for (let i = 0; i < 2; i++) document.querySelector('[data-action=connect]').click()
  })
  await p.waitForSelector('#device1')
  assert.equal(await p.evaluate(() => activeTracks.filter((t) => t.readyState === 'live').length), 1)
  await click('close')
  await click('mode1')
  await upload(': 0 160 9 Uh')
  await p.waitForFunction(() => document.querySelector('#status')?.textContent.includes('außerhalb'))
  await click('close')
  await upload(': 0 6 9 Unser Testlauf auf dem Beamer zeigt heute besonders lange Zeilen.')
  await click('song2')
  await p.waitForFunction(() =>
    ['pitchSetup0', 'pitchSetup1'].every((id) => document.getElementById(id)?.textContent === 'A4'),
  )
  await p.fill('[data-player="0"]', 'Alina')
  await p.fill('[data-player="1"]', 'Tim')
  await click('play')
  await p.waitForSelector('#lyrics span')
  assert.ok(
    await p.evaluate(
      () =>
        document.querySelector('#lyrics div').scrollWidth <=
        document.querySelector('#lyrics').clientWidth,
    ),
  )
  await p.waitForSelector('body.swap')
  await click('second')
  await p.waitForSelector('.lane')
  await p.keyboard.press('Space')
  await click('retry')
  await p.waitForSelector('.lane')
  assert.equal(await p.locator('#duelLead').count(), 1)
  assert.equal(await p.locator('.name').innerText(), 'Tim')
  await p.waitForSelector('body.result')
  const scores = await p.evaluate(() => JSON.parse(localStorage.svRecords))
  assert.deepEqual(
    scores.map((r) => [r.names, r.points]),
    [
      ['Alina', 10000],
      ['Tim', 10000],
    ],
  )
  await click('mic')
  await click('disconnect')
  assert.equal(await p.evaluate(() => activeTracks.filter((t) => t.readyState === 'live').length), 0)
  console.log('Overlong note rejected, long lyrics fitted, shared mic and second-round restart OK')
}
