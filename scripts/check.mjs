import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 4182 } })
const url = server.resolvedUrls.local[0]
const errors = []
const warnings = new Set()
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
async function visit(width, height, { fallback = false, motion = false } = {}) {
  const page = await browser.newPage({
    viewport: { width, height }, hasTouch: width < 800,
    isMobile: width < 800, deviceScaleFactor: width < 500 ? 2 : 1,
    reducedMotion: motion ? 'no-preference' : 'reduce',
  })
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text())
    if (msg.type() === 'warning') warnings.add(msg.text().split('\n')[0])
  })
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  if (fallback) await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (name, ...args) {
      return name === 'webgl2' ? null : getContext.call(this, name, ...args)
    }
  })
  await page.goto(url)
  await page.locator(fallback ? '.fallback' : '[data-status="ready"] canvas').waitFor({ timeout: 15000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(motion ? 2200 : 400)
  return page
}
async function checkLayout(page) {
  const failures = await page.evaluate(() => {
    const problems = []
    const box = s => document.querySelector(s).getBoundingClientRect()
    if (document.documentElement.scrollWidth > innerWidth || box('main').height > innerHeight) problems.push('overflow')
    for (const name of ['.wordmark', '.copy', '.stage', '.actions', '.product', '.hint']) {
      const b = box(name)
      if (b.left < 0 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) problems.push(name)
    }
    for (const [first, second] of [['header', '.wordmark'], ['.copy', '.stage'], ['.hint', '.product'], ['.actions', '.bottom'], ['.product', '.stage']]) {
      const a = box(first), b = box(second)
      if (a.top < b.bottom && b.top < a.bottom && a.left < b.right && b.left < a.right) problems.push(first + ' overlaps ' + second)
    }
    return problems
  })
  assert.deepEqual(failures, [], JSON.stringify(page.viewportSize()) + ' ' + failures.join(', '))
}
async function drag(page, touch) {
  const stage = page.locator('.stage')
  const b = await stage.boundingBox()
  const x = b.x + b.width * .44, y = b.y + b.height * .5
  const before = await stage.screenshot()
  if (touch) {
    const cdp = await page.context().newCDPSession(page)
    for (const [type, dx] of [['touchStart', 0], ['touchMove', 24], ['touchMove', 100], ['touchEnd', 100]]) {
      await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: x + dx, y }] })
    }
    await cdp.detach()
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 155, y + 12, { steps: 5 })
    await page.mouse.up()
  }
  await page.waitForTimeout(1400)
  const after = await stage.screenshot()
  assert(!before.equals(after), 'Drag must change the view')
  await page.waitForTimeout(600)
  assert(after.equals(await stage.screenshot()), 'The chair should stop after dragging')
}
try {
  await mkdir('screenshots', { recursive: true })
  for (const [w, h] of [[1920,1080], [1440,900], [1280,800], [1024,768], [768,1024], [430,932], [390,844], [375,812], [375,667]]) {
    const page = await visit(w, h)
    await checkLayout(page)
    await page.screenshot({ path: 'screenshots/' + w + 'x' + h + '.png' })
    if (w === 390) {
      await drag(page, true)
      await page.getByRole('button', { name: 'Menu' }).tap()
      await page.getByRole('button', { name: 'About' }).tap()
      await page.getByRole('heading', { name: 'About' }).waitFor()
      await page.getByLabel('Close').tap()
      const dpr = await page.locator('canvas').evaluate(el => el.width / el.clientWidth)
      assert(dpr <= 1.56)
    }
    console.log('OK', w, h)
    await page.close()
  }
  const page = await visit(1440, 900, { motion: true })
  const stage = page.locator('.stage')
  const first = await stage.screenshot()
  await page.waitForTimeout(700)
  assert(!first.equals(await stage.screenshot()), 'Auto-rotation should be visible')
  await drag(page, false)
  await page.getByLabel('Next chair view').click()
  assert.equal(await page.getByLabel('Front view').getAttribute('aria-pressed'), 'true')
  await page.getByLabel('Side view').click()
  await page.waitForTimeout(1100)
  await page.screenshot({ path: 'test-results/side.png' })
  await page.getByRole('button', { name: 'Explore Collection' }).click()
  await page.locator('dialog .row').click()
  await page.getByText('CC BY 4.0').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Search' }).click()
  await page.getByRole('searchbox').fill('desk')
  await page.getByText('No pieces found.').waitFor()
  await page.getByRole('searchbox').fill('barcelona')
  await page.locator('dialog .row').click()
  await page.getByRole('button', { name: 'Explore in 360°' }).click()
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Home')
  await page.locator('.actions button').last().click()
  await page.locator('dialog a[href*="instagram"]').waitFor()
  await page.close()
  const fallback = await visit(1280, 800, { fallback: true })
  assert(await fallback.locator('.fallback').evaluate(el => el.naturalWidth > 0))
  assert.equal(await fallback.locator('canvas, .hint').count(), 0)
  await fallback.screenshot({ path: 'test-results/no-webgl.png' })
  await fallback.close()
  assert.deepEqual(errors, [])
  console.log('Interactions and fallback OK, no console or HTTP errors')
} finally {
  console.log({ errors, warnings: [...warnings].slice(0, 3) })
  await browser.close()
  await server.close()
}
