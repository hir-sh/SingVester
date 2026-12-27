import assert from 'node:assert/strict'
export default async function (p) {
  await p.waitForFunction(() =>
    indexedDB.databases().then((d) => d.some((x) => x.name === 'keyval-store')),
  )
  await p.evaluate(async () => {
    const db = await new Promise((ok, fail) => {
      const r = indexedDB.open('keyval-store')
      r.onsuccess = () => ok(r.result)
      r.onerror = fail
    })
    const t = db.transaction('keyval', 'readwrite')
    for (let i = 0; i < 500; i++) {
      const id = 'song:' + String(i).padStart(3, '0')
      t.objectStore('keyval').put(
        {
          id,
          title: i === 347 ? 'Grüße aus Köln' : 'Testtitel ' + i,
          artist: 'Testband ' + i,
          language: 'Deutsch',
          duration: 30 + i,
          year: 1970 + (i % 55),
          genre: ['Rock', 'Pop', 'Jazz', 'Hip-Hop'][i % 4],
          bpm: 120,
          notes: [{ m: 62, t: 1, d: 1, line: 0, text: 'Test' }],
        },
        id,
      )
    }
    await new Promise((ok, fail) => {
      t.oncomplete = ok
      t.onerror = fail
    })
    db.close()
  })
  const click = (id) =>
    p
      .locator('[data-action="' + id + '"]')
      .first()
      .click()
  const selected = () => p.locator('.song [aria-pressed=true]').getAttribute('data-action')
  const count = () => p.locator('#amount').innerText()
  await p.reload()
  await click('mode0')
  await p.waitForFunction(() => document.querySelector('#amount')?.textContent === '502 / 502')
  assert.ok((await p.locator('.song').count()) <= 30)
  await p.locator('[data-action=song0]').hover()
  await p.keyboard.press('ArrowDown')
  await p.waitForTimeout(150)
  assert.equal(await selected(), 'song1')
  await p.keyboard.press('End')
  assert.equal(await selected(), 'song501')
  await p.keyboard.press('Home')
  await p.keyboard.press('/')
  await p.keyboard.type('gruesse koeln')
  assert.equal(await count(), '1 / 502')
  assert.equal(await selected(), 'song349')
  await click('star349')
  await click('clear')
  await click('favorites')
  assert.equal(await count(), '1 / 502')
  await p.reload()
  await click('mode2')
  await click('favorites')
  await p.waitForFunction(() => document.querySelector('#amount').textContent === '1 / 502')
  assert.equal(await selected(), 'song349')
  await click('clear')
  await p.selectOption('#genre', 'Rock')
  await p.selectOption('#decade', '1990er')
  await p.selectOption('#sort', 'year')
  const years = await p.locator('.song section p').allTextContents()
  assert.ok(years.length > 10)
  assert.ok(years.every((r) => /Rock · 199\d/.test(r)))
  assert.deepEqual(
    years.map((x) => x.slice(-4)),
    years
      .map((x) => x.slice(-4))
      .sort()
      .reverse(),
  )
  await p.setViewportSize({ width: 1280, height: 720 })
  await p.waitForTimeout(450)
  await p.screenshot({ path: '.tmp/results/catalog.png' })
  for (const [width, height] of [
    [1280, 720],
    [1920, 1080],
    [1024, 768],
    [1440, 900],
  ]) {
    await p.setViewportSize({ width, height })
    const dimensions = await p.evaluate(() =>
      ['.catalog', '.tools', 'footer', '.list'].map((sel) => {
        const el = document.querySelector(sel)
        return [
          el.getBoundingClientRect().top,
          el.getBoundingClientRect().bottom,
          el.clientWidth,
          el.scrollWidth,
        ]
      }),
    )
    console.log(width, dimensions)
    assert.ok(dimensions[1][1] <= dimensions[2][0] + 2)
    assert.ok(dimensions[3][3] <= dimensions[3][2] + 2)
  }
  await p.fill('#query', 'keine Treffer')
  assert.equal(await count(), '0 / 502')
  await p.keyboard.press('Enter')
  assert.equal(await p.locator('body').getAttribute('class'), 'songs')
  await click('clear')
  await p.fill('#query', 'Testband 284')
  await p.keyboard.press('Enter')
  assert.ok((await p.locator('main h2').innerText()).includes('284'))
  await click('library')
  assert.equal(await count(), '1 / 502')
  console.log(
    '500 test songs + 2 built-ins, favourites, search, keyboard, filters, sorting, return state',
  )
}
