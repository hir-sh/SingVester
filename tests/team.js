import assert from 'node:assert/strict'

export default async function (p) {
  const click = (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  await p.setViewportSize({ width: 1280, height: 720 })
  await click('mode2')
  await click('song1')
  await click('demo')
  await p.waitForSelector('#synchron')
  await p.waitForFunction(
    () => document.querySelector('#synchron b')?.textContent === 'Synchron 4',
    null,
    { timeout: 21000 },
  )
  assert.equal(await p.locator('.lane').count(), 2)
  assert.equal(
    await p.evaluate(
      () => document.querySelector('header').scrollWidth <= document.querySelector('header').clientWidth,
    ),
    true,
  )
  await p.screenshot({ path: '.tmp/results/synchron.png' })
  await p.waitForSelector('body.result')
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.svRecords || '[]').length), 0)
}
