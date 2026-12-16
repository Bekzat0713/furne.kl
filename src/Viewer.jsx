import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, Suspense } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import * as T from 'three'

const angles = [Math.PI - .77, Math.PI, Math.PI / 2]
const restPitch = .06
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
const setupLoader = loader => loader.setMeshoptDecoder(MeshoptDecoder)

// A small HDR panorama of studio cards. The bright window and dark flags
// produce broad highlights in leather and crisp stripes in the chrome.
function lightStudio() {
  const w = 512, h = w / 2
  const pixels = new Float32Array(w * h * 4)
  for (let j = 0; j < h; j++) {
    const lat = Math.PI * (j / h - .5)
    const y = Math.sin(lat)
    for (let i = 0; i < w; i++) {
      const lng = (i / w - .5) * Math.PI * 2
      const x = Math.cos(lng) * Math.cos(lat), z = Math.sin(lng) * Math.cos(lat)
      let light = y < -.12 ? .5 - .4 * Math.abs(y) : .016
      if (y > .76) light = .7
      if (x < 0 && Math.abs(z / x - .52) < .24 && y > .1 && y < .77) light = 5.6
      if (z > 0 && Math.abs(x / z - .31) < .18 && y > -.1 && y < .48) light = .58
      if (x > 0 && Math.abs(z / x + .48) < .11 && y > -.3 && y < .65) light = 2.4
      if (z < -.55 && y > .35 && y < .65) light = 4
      if (y < -.22 && x < -.76) light *= .09
      const k = (j * w + i) * 4
      pixels[k] = light
      pixels[k + 1] = light * (y < 0 ? .72 : .87)
      pixels[k + 2] = light * (y < 0 ? .52 : .74)
      pixels[k + 3] = 1
    }
  }
  const map = new T.DataTexture(pixels, w, h, T.RGBAFormat, T.FloatType)
  map.mapping = T.EquirectangularReflectionMapping
  map.needsUpdate = true
  return map
}

// Soft ambient occlusion at the measured four contact points of the frame.
function floorMap() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const ctx = canvas.getContext('2d')
  ctx.scale(512 / 1.4, 512 / 1.4)
  ctx.translate(.7, .7)
  function spot(x, z, width, depth, strength) {
    ctx.save()
    ctx.translate(x, z)
    ctx.scale(width, depth)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(46,21,3,' + strength + ')')
    g.addColorStop(.45, 'rgba(46,21,3,' + strength * .45 + ')')
    g.addColorStop(1, 'rgba(46,21,3,0)')
    ctx.fillStyle = g
    ctx.fillRect(-1, -1, 2, 2)
    ctx.restore()
  }
  spot(0, -.04, .59, .55, .31)
  for (const x of [-.342, .342]) {
    for (const z of [-.329, .333]) {
      spot(x, z, .08, .13, .38)
      spot(x, z, .029, .055, .95)
    }
  }
  return new T.CanvasTexture(canvas)
}

function useRotation(stage, selection, paused) {
  const invalidate = useThree(s => s.invalidate)
  const target = useRef({ yaw: angles[0], pitch: restPitch, auto: true })
  useEffect(() => {
    const t = target.current
    const difference = angles[selection.index] - t.yaw
    t.yaw += Math.atan2(Math.sin(difference), Math.cos(difference))
    t.pitch = restPitch
    t.auto = Boolean(selection.initial)
    invalidate()
  }, [selection, invalidate])
  useEffect(() => {
    const el = stage.current
    const t = target.current
    let drag
    const down = e => {
      if (!e.isPrimary || e.button !== 0) return
      t.auto = false
      drag = { x: e.clientX, y: e.clientY, yaw: t.yaw, pitch: t.pitch, id: e.pointerId }
      el.setPointerCapture(e.pointerId)
      invalidate()
    }
    const move = e => {
      if (e.pointerId !== drag?.id) return
      t.yaw = drag.yaw + (e.clientX - drag.x) * 5 / el.clientWidth
      t.pitch = T.MathUtils.clamp(drag.pitch + (e.clientY - drag.y) * .0015, .015, .24)
      invalidate()
    }
    const up = () => { drag = null }
    const key = e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home'].includes(e.key)) return
      e.preventDefault()
      t.auto = false
      if (e.key === 'Home') {
        t.yaw += Math.atan2(Math.sin(angles[0] - t.yaw), Math.cos(angles[0] - t.yaw))
        t.pitch = restPitch
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        t.yaw += e.key === 'ArrowRight' ? .3 : -.3
      } else t.pitch = T.MathUtils.clamp(t.pitch + (e.key === 'ArrowUp' ? .04 : -.04), .015, .24)
      invalidate()
    }
    const events = { pointerdown: down, pointermove: move, lostpointercapture: up, keydown: key }
    for (const [name, listener] of Object.entries(events)) el.addEventListener(name, listener)
    motion.addEventListener('change', invalidate)
    return () => {
      for (const [name, listener] of Object.entries(events)) el.removeEventListener(name, listener)
      motion.removeEventListener('change', invalidate)
    }
  }, [stage, invalidate])
  useEffect(() => { invalidate() }, [paused, invalidate])
  return target
}

function Chair({ stage, selection, onStatus, paused }) {
  const { scene } = useLoader(GLTFLoader, '/barcelona.glb', setupLoader)
  const studio = useMemo(lightStudio, [])
  const occlusion = useMemo(floorMap, [])
  const group = useRef(null)
  const target = useRotation(stage, selection, paused)
  const pose = useRef({ yaw: angles[0], pitch: restPitch, elapsed: 0 })
  useLayoutEffect(() => {
    scene.traverse(obj => {
      if (!obj.isMesh) return
      obj.castShadow = obj.receiveShadow = true
      const m = obj.material
      if (m.name === 'Aluminium') {
        m.color.set('#bdb6ac')
        m.roughness = .18
        m.metalness = 1
      } else if (m.name === 'Cushion_Leather') {
        m.color.setRGB(.82, .78, .74)
        m.roughness = .46
        m.normalScale.set(.55, .55)
        m.envMapIntensity = .47
      } else {
        m.color.set('#1e1915')
        m.roughness = .55
      }
    })
    const id = requestAnimationFrame(() => onStatus('ready'))
    return () => {
      cancelAnimationFrame(id)
      occlusion.dispose()
      studio.dispose()
    }
  }, [scene, occlusion, studio, onStatus])
  useFrame(({ camera, invalidate }, delta) => {
    const p = pose.current, t = target.current
    const dt = Math.min(.05, delta)
    const auto = t.auto && !motion.matches && !paused
    // A slow turn around the catalogue angle preserves the initial silhouette.
    if (auto) {
      t.yaw += .19 * (Math.sin((p.elapsed + dt) * .18) - Math.sin(p.elapsed * .18))
      p.elapsed += dt
    }
    const yaw = t.yaw
    const blend = motion.matches ? 1 : 1 - Math.exp(-12 * dt)
    p.yaw += (yaw - p.yaw) * blend
    p.pitch += (t.pitch - p.pitch) * blend
    group.current.rotation.y = p.yaw
    camera.position.set(0, .357 + 5.3 * Math.sin(p.pitch), 5.3 * Math.cos(p.pitch))
    camera.lookAt(0, .357, 0)
    if (auto || Math.abs(p.yaw - yaw) + Math.abs(p.pitch - t.pitch) > .0001) invalidate()
  })
  return <>
    <primitive object={studio} attach="environment" />
    <hemisphereLight args={['#fff5ec', '#ffdec7', .46]} />
    <directionalLight position={[-3.2, 4, 1.95]} color="#ffe2c2" intensity={1.65} castShadow
      shadow-mapSize={[1024, 1024]} shadow-radius={8} shadow-bias={-.00025} shadow-normalBias={.002}
      shadow-camera-left={-1.35} shadow-camera-right={1.35} shadow-camera-top={1.35} shadow-camera-bottom={-1.35} shadow-camera-near={.5} shadow-camera-far={9} />
    <group ref={group}>
      <primitive object={scene} position={[-.0002, .2795, -.0923]} />
      <mesh rotation-x={-Math.PI / 2} position-y={.0002}>
        <planeGeometry args={[1.4, 1.4]} />
        <meshBasicMaterial map={occlusion} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
    <mesh rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[4, 4]} />
      <shadowMaterial transparent opacity={.24} color="#3b200d" depthWrite={false} />
    </mesh>
  </>
}

export default function Viewer(props) {
  const [supported] = useState(() => {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  })
  useEffect(() => { if (!supported) props.onStatus('fallback') }, [supported, props.onStatus])
  if (!supported) return null
  return <div className="scene">
    <Canvas frameloop="demand" dpr={[1, window.innerWidth <= 760 ? 1.55 : 2]}
      camera={{ fov: 11.55, near: .1, far: 10 }}
      gl={{ alpha: true, antialias: true, toneMapping: T.ACESFilmicToneMapping }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => props.onStatus('fallback'), { once: true })}
      shadows="percentage">
      <Suspense fallback={null}><Chair {...props} /></Suspense>
    </Canvas>
  </div>
}
