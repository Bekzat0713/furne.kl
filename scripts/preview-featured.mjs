import sharp from 'sharp'
import products from '../furne-assets/products.json' with { type: 'json' }
const ids = [
  'pastil-lounge-chair', 'etcetera-lounge-chair', 'bubble-pedro',
  'cor-triio-sofa', 'ds-terazza-sofa', 'plush-sofa',
  'jp-table-lamp', 'noctambule-floor-lamp', 'snoopy-lamp',
  'velo-chrome-table-lamp', 'tulip-chair', 'panton-chair',
  'noguchi-coffee-table', 'slope-bookend', 'space-egg-office-bin',
]
const tiles = []
for (let i = 0; i < ids.length; i++) {
  const item = products.find(p => p.id === ids[i])
  const source = 'furne-assets/originals/' + item.images[0].replace('images/', '').replace('.webp', '.jpeg')
  const buffer = await sharp(source).resize(280, 205, { fit: 'contain', background: '#000' }).png().toBuffer()
  const label = Buffer.from(`<svg width="280" height="35"><rect width="280" height="35" fill="#eee3d4"/><text x="8" y="23" font-size="14" font-family="Arial" fill="#24221f">${item.name}</text></svg>`)
  tiles.push({ input: buffer, left: i % 5 * 280, top: Math.floor(i / 5) * 240 })
  tiles.push({ input: label, left: i % 5 * 280, top: Math.floor(i / 5) * 240 + 205 })
}
await sharp({ create: { width: 1400, height: 720, channels: 4, background: '#f4ebdd' } }).composite(tiles).png().toFile('test-results/featured-options.png')
