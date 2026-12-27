export default async function (p) {
  const click = (id) =>
    p
      .locator('[data-action="' + id + '"]')
      .first()
      .click()
  await click('mode1')
  await p.waitForTimeout(600)
  await p.screenshot({ path: '.tmp/results/band.png' })
  await click('preview0')
  await p.waitForFunction(
    () => document.querySelector('[data-action=preview0] span')?.textContent === 'Stopp',
  )
  await click('preview0')
  await click('song0')
  await click('demo')
  await p.waitForSelector('.prism', { timeout: 14000 })
  await p.screenshot({ path: '.tmp/results/rain.png' })
  await p.waitForSelector('.iced', { timeout: 6500 })
  await p.screenshot({ path: '.tmp/results/ice.png' })
  await p.waitForSelector('.hot:not(.prism)', { timeout: 8000 })
  await p.screenshot({ path: '.tmp/results/fire.png' })
  console.log('Power-up, ice and flames triggered')
}
