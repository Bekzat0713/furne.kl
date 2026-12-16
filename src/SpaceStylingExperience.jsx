import React, { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useMediaQuery } from './useMediaQuery'
import './SpaceStylingExperience.css'

// Both cuts are 24 fps, 8 s, keyframe every 6 frames for smooth two-way seeking.
const MOBILE_QUERY = '(max-width: 768px)'
const media = {
  desktop: { video: '/videos/furne-space-styling.mp4', poster: '/images/styling/space-styling-poster.webp' },
  mobile: { video: '/videos/furne-space-styling-mobile.mp4', poster: '/images/styling/space-styling-poster-mobile.webp' },
}
const fps = 24

// Seek only when the target frame changes. While decoding, coalesce all
// scroll changes into one request for the latest frame on "seeked".
function useScrubVideo(track, videoRef, progress, disabled, videoUrl) {
  // Status belongs to one source; a viewport switch starts the new one fresh.
  const [state, setState] = useState({ src: videoUrl, value: 'loading' })
  const status = state.src === videoUrl ? state.value : 'loading'
  const setStatus = value => setState({ src: videoUrl, value })
  const failed = status === 'failed'

  useEffect(() => {
    const video = videoRef.current
    if (disabled || failed || !video) return
    let near = false
    let decoded = false
    let frame = 0
    let timeout
    const fail = () => setStatus('failed')

    function schedule() {
      if (near && !frame && !video.seeking && video.readyState >= 2) {
        frame = requestAnimationFrame(seek)
      }
    }

    function seek() {
      frame = 0
      if (!near || video.seeking || !Number.isFinite(video.duration)) return
      const last = Math.round(video.duration * fps) - 1
      const target = Math.round(Math.max(0, Math.min(1, progress.get())) * last) / fps
      if (Math.abs(video.currentTime - target) < .5 / fps) return
      try {
        video.currentTime = target
        timeout = setTimeout(fail, 4000)
      } catch {
        fail()
      }
    }

    function ready() {
      if (video.seeking) return
      clearTimeout(timeout)
      if (!decoded) {
        decoded = true
        setStatus('ready')
      }
      schedule()
    }

    function stop() {
      clearTimeout(timeout)
      cancelAnimationFrame(frame)
      frame = 0
    }

    const observer = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting
      if (!near) return stop()
      if (!video.src) video.src = videoUrl
      if (video.readyState < 2 || video.seeking) {
        // Some mobile browsers decline to decode even a muted, paused video.
        clearTimeout(timeout)
        timeout = setTimeout(fail, 12000)
      } else ready()
    }, { rootMargin: '800px 0px' })

    video.addEventListener('loadeddata', ready)
    video.addEventListener('seeked', ready)
    video.addEventListener('error', fail)
    const unsubscribe = progress.on('change', schedule)
    observer.observe(track.current)
    return () => {
      stop()
      observer.disconnect()
      unsubscribe()
      video.removeEventListener('loadeddata', ready)
      video.removeEventListener('seeked', ready)
      video.removeEventListener('error', fail)
      video.removeAttribute('src')
      video.load()
    }
  }, [disabled, progress, track, videoRef, failed, videoUrl])

  return status
}

export default function SpaceStylingExperience({ enquiryHref }) {
  const track = useRef(null)
  const video = useRef(null)
  const reduce = useReducedMotion()
  const { video: videoUrl, poster } = media[useMediaQuery(MOBILE_QUERY) ? 'mobile' : 'desktop']
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 185, damping: 26, mass: .48, restDelta: .0001 })
  const status = useScrubVideo(track, video, progress, reduce, videoUrl)
  const still = reduce || status === 'failed'
  const [chapter, setChapter] = useState(0)
  const current = useRef(0)
  useEffect(() => {
    // The browser may resolve the fragment before React mounts the section.
    if (location.hash === '#space-styling' && window.scrollY === 0) {
      track.current.scrollIntoView()
    }
  }, [])

  useMotionValueEvent(progress, 'change', p => {
    const next = p >= .72 ? 2 : p >= .31 ? 1 : 0
    if (next !== current.current) {
      current.current = next
      setChapter(next)
    }
  })

  const intro = useTransform(progress, [0, .22, .31], [1, 1, 0])
  const introY = useTransform(progress, [.22, .31], [0, -24])
  const words = useTransform(progress, [.57, .65], [1, 0])
  const wordsY = useTransform(progress, [.31, .42, .57, .65], [18, 0, 0, -20])
  const form = useTransform(progress, [.31, .37], [0, 1])
  const texture = useTransform(progress, [.37, .45], [0, 1])
  const character = useTransform(progress, [.45, .52], [0, 1])
  const final = useTransform(progress, [.65, .76], [0, 1])
  const finalY = useTransform(progress, [.65, .76], [24, 0])
  const hint = useTransform(progress, [.08, .2], [1, 0])
  const showLink = still || chapter === 2

  return <section ref={track} id="space-styling" aria-label="Furne Space Styling"
    className={still ? 'styling-static' : undefined}>
    <div className="styling-stage">
      <picture>
        <source media={MOBILE_QUERY} srcSet={media.mobile.poster} />
        <img className="styling-media" src={media.desktop.poster} alt="" draggable={false} fetchPriority="low" />
      </picture>
      {!still && <video key={videoUrl} ref={video} className="styling-media" poster={poster} muted playsInline
        disablePictureInPicture preload="auto" aria-hidden="true" style={{ opacity: status === 'ready' ? 1 : 0 }} />}
      <div className="styling-content">
        <p className="styling-label">04 / Space Styling</p>
        {!still && <>
          <motion.div className="styling-chapter" style={{ opacity: intro, y: introY }} aria-hidden={chapter !== 0}>
            <h2>More than<br />furniture<span className="styling-period">.</span></h2>
            <p>Spaces with character.</p>
          </motion.div>
          <motion.div className="styling-chapter" style={{ opacity: words, y: wordsY }} aria-hidden={chapter !== 1}>
            <h2>
              <motion.span style={{ opacity: form }}>Form.</motion.span><br />
              <motion.span style={{ opacity: texture }}>Texture.</motion.span><br />
              <motion.span style={{ opacity: character }}>Character<span className="styling-period">.</span></motion.span>
            </h2>
          </motion.div>
        </>}
        <motion.div className="styling-chapter" aria-hidden={!showLink} inert={!showLink}
          style={{ opacity: still ? 1 : final, y: still ? 0 : finalY }}>
          <h2>A space that<br />feels like you<span className="styling-period">.</span></h2>
          <p>Thoughtfully curated. Uniquely yours.</p>
          <a href={enquiryHref} target="_blank" rel="noreferrer" tabIndex={showLink ? 0 : -1}>
            Let's style your space <ArrowUpRight aria-hidden="true" />
          </a>
        </motion.div>
        {!still && <div className="styling-bottom" aria-hidden="true">
          <motion.div className="styling-hint" style={{ opacity: hint }}><ArrowDown /> Scroll to explore</motion.div>
          <div className="styling-progress"><motion.div style={{ scaleX: progress }} /></div>
        </div>}
      </div>
    </div>
  </section>
}
