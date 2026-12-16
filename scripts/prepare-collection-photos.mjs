import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

// Crop real Furne showroom photography. Source coordinates refer to the
// untouched JPEGs in furne-assets/originals, before any WebP conversion.
const jobs = [
  ['sofas', 'showroom/showroom-02', { left: 0, top: 1320, width: 5400, height: 1765 }, 1800, 588],
  ['chairs', 'showroom/showroom-01', { left: 1220, top: 1950, width: 1180, height: 892 }, 1000, 756],
  ['tables', 'interiors/noguchi-interior', { left: 150, top: 950, width: 1880, height: 2230 }, 800, 950],
  ['lighting', 'showroom/showroom-02', { left: 2050, top: 0, width: 2650, height: 3040 }, 800, 918],
  ['homeware', 'showroom/showroom-02', { left: 3540, top: 300, width: 1860, height: 2130 }, 800, 916],
]
await mkdir('public/collections', { recursive: true })
for (const [name, source, extract, width, height] of jobs) {
  const output = 'public/collections/' + name + '.webp'
  await sharp('furne-assets/originals/' + source + '.jpeg')
    .extract(extract)
    .resize(width, height, { fit: 'cover' })
    .webp({ quality: 88, effort: 6 })
    .toFile(output)
  console.log(name, output)
}
