import assert from 'node:assert/strict'
import { silence } from './restart.js'
export default async function (p) {
  const click = (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  const txt = (name, header = '') => ({
    name: name + '.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('#TITLE:' + name + '\n#BPM:120\n' + header + '\n: 0 6 9 Test\nE'),
  })
  const wav = (name) => ({ name: name + '.wav', mimeType: 'audio/wav', buffer: silence() })
  await click('mode0')
  await click('add')
  const files = p.locator('#files')
  await files.setInputFiles([txt('Uno'), wav('Uno'), txt('Dos', '#MP3:Missing.wav'), wav('Backing')])
  await p.waitForFunction(() =>
    document.querySelector('#status')?.textContent.includes('Nichts importiert'),
  )
  await files.setInputFiles([wav('Backing'), txt('Uno'), txt('Dos', '#AUDIO:Backing.wav'), wav('Uno')])
  await p.waitForSelector('[data-action=song3]')
  assert.equal(await p.locator('.song').count(), 4)
  await p.reload()
  await click('mode0')
  await p.waitForSelector('[data-action=song3]')
  assert.equal(await p.locator('.song').count(), 4)
  await click('preview2')
  await p.waitForFunction(
    () => document.querySelector('[data-action=preview2] span').textContent === 'Stopp',
  )
  await click('preview2')
}
