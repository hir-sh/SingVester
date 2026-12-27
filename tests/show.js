import assert from 'node:assert/strict'
export default async function (p) {
  const click = (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  const checkAct = async (id) => {
    await p.waitForFunction((id) => {
      const picture = document.querySelector('.performers img:not([hidden])')
      return picture?.complete && picture.naturalWidth > 0 && picture.src.includes('/art/' + id)
    }, id)
    assert.equal(await p.locator('body').getAttribute('data-venue'), id)
  }
  await p.setViewportSize({ width: 1280, height: 720 })
  await click('mode1')
  await checkAct('city')
  for (const id of ['alps', 'orbit', 'festival', 'city']) {
    await click('nextStage')
    await checkAct(id)
  }
  assert.match(await p.textContent('#stageMode'), /Auto/)
  await click('prevStage')
  await checkAct('festival')
  for (const [width, height] of [
    [1440, 900],
    [1920, 1080],
    [1024, 768],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    await p.waitForTimeout(330)
    const good = await p.evaluate(() => {
      const pos = (sel) => document.querySelector(sel).getBoundingClientRect()
      const band = pos('.performers'),
        buttons = pos('.stageSelect'),
        footer = pos('footer')
      return (
        buttons.bottom <= footer.top && buttons.top >= band.bottom - 3 && buttons.right <= innerWidth
      )
    })
    assert.ok(good, 'Stage controls overlap at ' + width + '×' + height)
  }
  await click('song1')
  await click('library')
  await checkAct('alps')
  await click('nextStage')
  await checkAct('orbit')
  await click('nextStage')
  await checkAct('festival')
  await click('song1')
  await click('demo')
  await p.waitForFunction(() => document.querySelector('#count')?.textContent === '3')
  assert.equal(await p.textContent('#time'), '0:16')
  await p.waitForFunction(() => document.querySelector('#count')?.textContent === '1')
  assert.equal(await p.locator('.opening').count(), 0)
  await p.waitForSelector('.prism')
  await p.waitForSelector('.iced')
  await p.waitForSelector('body.encore')
  assert.ok(
    await p.evaluate(() => {
      const pos = (sel) => document.querySelector(sel).getBoundingClientRect()
      return pos('.stage').bottom <= pos('#lyrics div').top && pos('#lyrics p').bottom <= innerHeight + 1
    }),
  )
  await p.waitForSelector('body.result')
  assert.equal(await p.locator('.medals').count(), 2)
  assert.equal(await p.locator('.medals').first().locator('.lit').count(), 3)
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.reload()
  await click('mode1')
  await checkAct('festival')
  const still = () => p.locator('.performers img:not([hidden])').getAttribute('src')
  const frame = await still()
  await p.waitForTimeout(670)
  assert.equal(await still(), frame)
}
