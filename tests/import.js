import assert from 'node:assert/strict'
export default async function (p) {
  const button = (id) => p.locator('[data-action="' + id + '"]').first()
  await p.setViewportSize({ width: 1920, height: 1080 })
  await button('mode0').click()
  await button('add').click()
  const file = await import('node:fs/promises')
  await p.locator('#files').setInputFiles([
    {
      name: 'probe.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from(
        '#TITLE:Eigenes Lied\n#ARTIST:Ich\n#BPM:120\n#GAP:250\n: 2 4 0 Hey\n- 6\n: 8 4 3 du\nE',
      ),
    },
    { name: 'probe.wav', mimeType: 'audio/wav', buffer: await file.readFile('public/beat.wav') },
  ])
  await button('song2').waitFor()
  await p.reload()
  await button('mode2').click()
  await button('song2').waitFor()
  assert.match(await button('song2').innerText(), /Eigenes Lied/)
  await button('edit2').click()
  await p.fill('[name=year]', '1998')
  await p.fill('[name=genre]', 'NDW')
  await p.click('#metadata [type=submit]')
  await p.waitForFunction(() =>
    document.querySelector('[data-action=song2] p').textContent.includes('NDW · 1998'),
  )
  await button('edit2').click()
  await button('delete2').click()
  await button('remove').click()
  await button('song2').waitFor({ state: 'detached' })
  await button('menu').click()
  await button('full').click()
  assert.equal(await p.evaluate(() => !!document.fullscreenElement), true)
  await button('full').click()
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [1024, 768],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    const r = await p.locator('.choose').boundingBox()
    assert.ok(r.y >= height * 0.115 && r.y + r.height < height * 0.9)
  }
  console.log('Import, browser persistence, deletion, fullscreen, four projector sizes OK')
}
