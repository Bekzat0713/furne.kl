import { mkdir, stat } from 'node:fs/promises'
import { getBounds, NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions'
import { dedup, flatten, join, meshopt, prune, simplifyPrimitive, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'
import sharp from 'sharp'

await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
})
const input = 'originals/furniture3d/barcelona_chair.glb'
const output = 'public/barcelona.glb'
const doc = await io.read(input)
const root = doc.getRoot()
const primitives = (r) => r.listMeshes().flatMap(m => m.listPrimitives())
function report(r) {
  const parts = primitives(r)
  console.log({
    triangles: parts.reduce((sum, p) => sum + p.getIndices().getCount() / 3, 0),
    bounds: getBounds(r.listScenes()[0]),
    materials: parts.map(p => p.getMaterial().getName()),
    textures: r.listTextures().map(t => [t.getSize(), t.getImage().byteLength]),
  })
}
report(root)
// The original normal map uses UV1. Drop the unused third set and let
// Three.js reconstruct tangents from the normal map's actual UV channel.
for (const p of primitives(root)) {
  p.setAttribute('TEXCOORD_2', null).setAttribute('TANGENT', null)
}
await doc.transform(prune(), dedup(), flatten(), join(), weld())
for (const p of primitives(root)) {
  if (p.getMaterial().getName() === 'Cushion_Leather') {
    simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: 0.17, error: 0.00065 })
  }
}
for (const texture of root.listTextures()) {
  const bytes = await sharp(texture.getImage()).resize(2048).webp({ quality: 92 }).toBuffer()
  texture.setImage(bytes).setMimeType('image/webp')
}
doc.createExtension(EXTTextureWebP).setRequired(true)
await doc.transform(
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 15, quantizeTexcoord: 14 }),
)
root.getAsset().extras.modifications = 'Joined meshes, simplified cushions, optimized UVs, Meshopt compression and WebP textures. Materials and lighting adjusted in viewer.'
await mkdir('public', { recursive: true })
await io.write(output, doc)
const result = (await io.read(output)).getRoot()
report(result)
if (result.getAsset().extras?.author !== root.getAsset().extras.author) throw Error('Missing credit')
console.log('Output bytes:', (await stat(output)).size)
