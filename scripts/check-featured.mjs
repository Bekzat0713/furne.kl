import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
await mkdir('screenshots', { recursive: true })
try {
  for (const [width, height] of [[1672, 941], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', e => errors.push(String(e)))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto('http://127.0.0.1:5173/')
    await page.evaluate(() => window.scrollTo(0, document.querySelector('#featured').offsetTop))
    await page.locator('.featured-card img').first().waitFor()
    await page.waitForTimeout(800)
    await page.locator('#featured').screenshot({ path: `screenshots/featured-${width}x${height}.png` })
    console.log(width, 'images', await page.locator('.featured-card img').evaluateAll(imgs => imgs.map(img => img.complete && img.naturalWidth > 0)), 'errors', errors)
    await page.getByRole('button', { name: 'Next piece' }).click()
    console.log('active after next', await page.locator('.featured-card.is-active h3').innerText())
    await page.getByRole('button', { name: 'View details for Etcetera Lounge Chair' }).click()
    await page.getByRole('dialog', { name: 'Etcetera Lounge Chair' }).waitFor()
    await page.getByRole('button', { name: 'Close details' }).click()
    await page.close()
  }
} finally { await browser.close() }
