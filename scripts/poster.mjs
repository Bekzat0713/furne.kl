import { chromium } from 'playwright'
import sharp from 'sharp'

// Capture the actual optimized GLB with the viewer's light rig. This image is
// only requested by browsers that cannot create or maintain a WebGL context.
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 2160, height: 1040 }, reducedMotion: 'reduce' })
  await page.goto('http://127.0.0.1:5173/')
  await page.addStyleTag({ content: `
    body, html { background: transparent !important }
    main > :not(.stage) { display: none !important }
    main .stage { position: absolute; width: 1000px; height: 800px; left: 580px; top: 120px; transform: none }
  ` })
  await page.locator('[data-status="ready"]').waitFor()
  await page.waitForTimeout(700)
  const buffer = await page.screenshot({ omitBackground: true })
  await sharp(buffer).webp({ quality: 95 }).toFile('public/chair.webp')
} finally { await browser.close() }
