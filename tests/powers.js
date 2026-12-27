import assert from 'node:assert/strict'
export default async function (p) {
  await p.setViewportSize({ width: 1280, height: 720 })
  const click = (id) =>
    p
      .locator('[data-action=' + id + ']')
      .first()
      .click()
  const shot = async (label) => p.screenshot({ path: '.tmp/results/power-' + label + '.png' })
  await click('mode1')
  await click('song0')
  await p.waitForTimeout(460)
  await shot('setup')
  await click('powers')
  await p.waitForTimeout(360)
  await shot('guide')
  for (const [width, height] of [
    [1024, 768],
    [1920, 1080],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height })
    assert.ok(
      await p
        .locator('dialog')
        .evaluate((d) => d.scrollWidth === d.clientWidth && d.scrollHeight === d.clientHeight),
      'Power-ups overflow at ' + width + '×' + height,
    )
  }
  assert.equal(await p.locator('.powerList img').count(), 8)
  assert.ok(
    await p.evaluate(() =>
      Array.from(document.querySelectorAll('.powerList img')).every((img) => img.naturalWidth > 0),
    ),
  )
  await click('toggleArcade')
  assert.equal(await p.locator('.ruleBook img').count(), 0)
  await click('powers')
  await click('toggleArcade')
  assert.equal(await p.locator('.ruleBook img').count(), 4)
  await p.fill('[data-player="0"]', 'Alexandra-Maximila')
  await p.fill('[data-player="1"]', 'Alexander-Ludwig')
  await p.evaluate(() => {
    window.shots = 0
    window.bolts = 0
    window.seen = []
    // Collect short reactions as they occur, even during a slow screenshot.
    new MutationObserver((list) => {
      for (const { target, attributeName } of list) {
        const id = target.getAttribute(attributeName)
        if (id) window.seen.push(attributeName + '=' + id)
      }
    }).observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['data-reaction', 'data-item'],
    })
    window.overflows = []
    new MutationObserver((list) => {
      for (const event of list)
        for (const el of event.addedNodes)
          if (el.classList?.contains('projectile')) {
            window.shots++
            if (el.classList.contains('lightning')) window.bolts++
          }
      for (const el of document.querySelectorAll('.lane .row'))
        if (el.scrollWidth > el.clientWidth + 1) window.overflows.push(el.innerText)
    }).observe(document.body, { childList: true, subtree: true })
  })
  await click('demo')
  await p.waitForSelector('[data-reaction=boo]')
  await p.waitForTimeout(300)
  await shot('boo')
  await p.waitForSelector('[data-reaction=tomato]')
  await p.waitForTimeout(530)
  await shot('crowd')
  await p.waitForFunction(() => document.querySelectorAll('.itemPop')[1]?.textContent === 'Geblockt!')
  await p.waitForTimeout(450)
  await shot('block')
  assert.equal(await p.evaluate(() => window.shots), 2)
  assert.deepEqual(await p.evaluate(() => window.overflows.slice(0, 2)), [])
  await click('pause')
  await click('resume')
  await p.waitForTimeout(1900)
  assert.equal(await p.evaluate(() => window.shots), 2)
  await p.waitForSelector('[data-item=tomato]')
  await p.waitForTimeout(570)
  await shot('tomato')
  await p.waitForSelector('[data-item=disco]')
  await p.waitForTimeout(290)
  await shot('disco')
  await p.waitForFunction(() => window.bolts === 2)
  await p.waitForTimeout(140)
  await shot('bolt')
  const seen = await p.evaluate(() => window.seen)
  for (const id of ['magnet', 'bomb', 'rocket', 'shield', 'comet', 'tomato', 'disco', 'zap'])
    assert.ok(seen.includes('data-item=' + id), id)
  for (const id of ['superstar', 'boo', 'tomato', 'comeback', 'splat', 'legend'])
    assert.ok(seen.includes('data-reaction=' + id), id)
  assert.equal(await p.evaluate(() => window.shots), 4)
  assert.deepEqual(await p.evaluate(() => window.overflows.slice(0, 2)), [])
}
