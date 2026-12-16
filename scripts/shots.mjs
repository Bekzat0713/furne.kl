import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.on('pageerror', console.error)
  page.on('console', msg => { if (msg.type() === 'error') console.error(msg.text()) })
  await mkdir('test-results', { recursive: true })
  for (const size of process.argv.slice(2)) {
    const [width, height] = size.split('x').map(Number)
    await page.setViewportSize({ width, height })
    await page.goto('http://127.0.0.1:5173/')
    await page.locator('[data-status="ready"]').waitFor()
    await page.waitForTimeout(500)
    await page.screenshot({ path: 'test-results/' + size + '.png', fullPage: true })
    console.log(size)
  }
} finally { await browser.close() }
