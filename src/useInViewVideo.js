import { useEffect, useState } from 'react'
import { useMediaQuery } from './useMediaQuery'

const saveData = () => Boolean(navigator.connection?.saveData)

// Silent, looping preview that only exists while it is useful:
// - the source is attached shortly before the element nears the viewport;
// - it plays only while at least half visible and the tab is visible;
// - reduced motion or data saving keeps the cover and never loads video.
// Returns true once frames are actually playing, so the cover can hand over.
export function useInViewVideo(ref, src) {
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const enabled = Boolean(src) && !reduce && !saveData()
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!enabled || !video) return
    let visible = false
    const play = () => {
      if (!visible || document.hidden) return
      video.muted = true // React does not always reflect `muted` to the element.
      // Autoplay can be refused (power saving, browser policy): keep the cover.
      video.play().catch(() => setPlaying(false))
    }
    const pause = () => video.pause()
    const onPlaying = () => setPlaying(true)
    const onVisibility = () => (document.hidden ? pause() : play())

    const preload = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || video.getAttribute('src')) return
      video.src = src
      preload.disconnect()
    }, { rootMargin: '400px 0px' })

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) {
        if (!video.getAttribute('src')) video.src = src
        play()
      } else pause()
    }, { threshold: .5 })

    video.addEventListener('playing', onPlaying)
    document.addEventListener('visibilitychange', onVisibility)
    preload.observe(video)
    viewport.observe(video)
    return () => {
      preload.disconnect()
      viewport.disconnect()
      video.removeEventListener('playing', onPlaying)
      document.removeEventListener('visibilitychange', onVisibility)
      video.pause()
    }
  }, [enabled, ref, src])

  return { enabled, playing: enabled && playing }
}
