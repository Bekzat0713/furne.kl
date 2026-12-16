import { useEffect } from 'react'

// Adds `is-visible` once to each matching child when it scrolls into view.
// The hidden state lives in CSS behind prefers-reduced-motion: no-preference.
export function useReveal(ref, selector = '.reveal') {
  useEffect(() => {
    const root = ref.current
    if (!root) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: .1 })
    root.querySelectorAll(selector).forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, [ref, selector])
}
