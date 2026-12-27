import assert from 'node:assert/strict'
import { silence } from './restart.js'
export default async function (p) {
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.addInitScript(() => {
    AudioContext.prototype.createMediaStreamSource = function () {
      const osc = this.createOscillator()
      window.voice = osc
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
  const snap = async (name) => {
    await p.waitForTimeout(470)
    await p.screenshot({ path: '.tmp/results/' + name + '.png' })
  }
  await click('mic')
  await click('connect')
  await p.waitForSelector('#device1')
  await click('close')
  await click('mode0')
  await click('song0')
  await snap('soloSetup')
  await click('library')
  await click('add')
  await p.locator('#files').setInputFiles([
    {
      name: 'short.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('#TITLE:Stimmprobe\n#ARTIST:Ich\n#BPM:120\n: 0 6 9 Test\nE'),
    },
    { name: 'short.wav', mimeType: 'audio/wav', buffer: silence() },
  ])
  await click('song2')
  await click('party')
  const names = ['Nina', 'Tim', 'Michael', 'Emilia', 'Mark', 'Sara']
  for (const [i, n] of names.entries()) await p.locator('.slots input').nth(i).fill(n)
  await snap('roster')
  await p.click('#roster [type=submit]')
  await click('demo')
  await p.waitForSelector('body.result')
  await click('backSetup')
  for (const [i, n] of names.entries()) {
    await p.evaluate((i) => (window.voice.frequency.value = [440, 410, 438, 460, 415, 450][i]), i)
    assert.equal(await p.inputValue('[data-player="0"]'), n)
    await click('play')
    await p.waitForSelector('#soloGoal')
    await p.waitForSelector('body.result')
    assert.equal(await p.evaluate(() => JSON.parse(localStorage.svRecords).length), i + 1)
    if (!i) {
      await click('standings')
      await p.waitForSelector('.cupTable')
      await click('close')
    }
    if (i < 5) await click('nextTurn')
  }
  assert.equal(await p.locator('.cupTable .row').count(), 6)
  await snap('endstand')
  assert.ok(
    await p.evaluate(() => {
      const t = document.querySelector('.cupTable')
      return t.scrollHeight <= t.clientHeight + 1
    }),
  )
  await click('details5')
  assert.equal(await p.innerText('dialog article h3'), 'Sara')
  await click('close')
  await p.evaluate(() => (window.voice.frequency.value = 440))
  await click('cupAgain')
  assert.equal(await p.inputValue('[data-player="0"]'), names[0])
  await click('play')
  await p.waitForSelector('body.result')
  assert.match(await p.innerText('.progressNote'), /Rekord|Bestwert/)
  await click('menu')
  await click('exitMenu')
  await p.waitForSelector('body.menu')
}
