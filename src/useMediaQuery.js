import { useSyncExternalStore } from 'react'

// Live boolean for a CSS media query; updates on resize and orientation change.
export function useMediaQuery(query) {
  return useSyncExternalStore(
    notify => {
      const list = matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => matchMedia(query).matches,
    () => false,
  )
}
