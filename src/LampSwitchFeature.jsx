import React, { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import './lighting.css'

// Adapted from the supplied 21st.dev Lamp Switch Feature by systra-tools.
export default function LampSwitchFeature() {
  const track = useRef(null)
  const off = useRef(null)
  const on = useRef(null)
  const [ready, setReady] = useState(false)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 30, mass: .45 })
  const lit = useTransform(progress, value => {
    const t = Math.min(1, Math.max(0, (value - .1) / .72))
    return t * t * (3 - 2 * t)
  })
  const hint = useTransform(progress, [0, .08, .25], [1, 1, 0])

  useEffect(() => {
    let disposed = false
    const images = [off.current, on.current]
    Promise.all(images.map(image => image.decode())).then(() => {
      if (!disposed) setReady(true)
    }).catch(() => {
      // Keep the available exposure visible if the other request fails.
      if (!disposed && images[1].naturalWidth) setReady(true)
    })
    return () => { disposed = true }
  }, [])

  return <section id="light-experience" ref={track} aria-labelledby="light-heading">
    <div className="light-stage">
      <img className="light-photo" ref={off} draggable={false} decoding="async" fetchPriority="low"
        src="/images/lighting/lamp-off.webp" alt="Chrome mushroom table lamp beside a cream sofa and walnut cabinet" />
      <motion.img className="light-photo" ref={on} draggable={false} decoding="async" fetchPriority="low"
        src="/images/lighting/lamp-on.webp" alt="" aria-hidden="true"
        style={{ opacity: !ready ? 0 : reduce ? 1 : lit }} />
      <div className="light-content">
        <div>
          <p className="light-label">03 / Light Experience</p>
          <h2 id="light-heading">Light changes<br />everything<span>.</span></h2>
        </div>
        <div className="light-bottom">
          <div className="light-story">
            <motion.div className="light-hint" aria-hidden="true" style={{ opacity: reduce ? 0 : hint }}>
              <ArrowDown /> Scroll to illuminate
            </motion.div>
            <p>Discover how a single object transforms the atmosphere of a space.</p>
          </div>
          <div className="light-product">
            <div>Velo Chrome Table Lamp<p>Lighting collection</p></div>
            <a href="https://www.instagram.com/furne_kl/" target="_blank" rel="noreferrer">
              Explore lighting <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
}
