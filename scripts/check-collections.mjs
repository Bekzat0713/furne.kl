import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
await mkdir('screenshots', { recursive: true })
try {
  for (const [width, height] of [[1672, 941], [1024, 768], [390, 844]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', error => errors.push(String(error)))
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto('http://127.0.0.1:5173/')
    await page.evaluate(() => window.scrollTo(0, document.querySelector('#collections').offsetTop))
    await page.locator('.collection-card img').first().waitFor()
    await page.waitForTimeout(800)
    await page.screenshot({ path: `screenshots/collections-${width}x${height}.png` })
    await page.locator('#collections').screenshot({ path: `screenshots/collections-full-${width}x${height}.png` })
    const layout = await page.evaluate(() => ({
      horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
      cards: [...document.querySelectorAll('.collection-card')].map(card => {
        const box = card.getBoundingClientRect()
        return [box.left, box.top, box.width, box.height]
      }),
      images: [...document.querySelectorAll('.collection-card img')].map(img => img.complete && img.naturalWidth > 0),
    }))
    await page.getByRole('button', { name: 'Explore Chairs collection' }).click()
    await page.getByRole('dialog', { name: 'Chairs collection' }).waitFor()
    await page.getByRole('button', { name: 'Close collection' }).click()
    console.log(width, height, JSON.stringify(layout), JSON.stringify(errors))
    await page.close()
  }
} finally { await browser.close() }
