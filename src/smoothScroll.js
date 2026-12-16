const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function focusWithoutScroll(element) {
  if (!element) return
  if (!element.matches('a, button, input, [tabindex]')) element.setAttribute('tabindex', '-1')
  element.focus({ preventScroll: true })
}

// Scrolls to an in-page target, honours reduced motion, moves keyboard focus
// and keeps the URL fragment in sync without a second jump.
export function scrollToTarget(id, focusTarget) {
  const behavior = prefersReducedMotion() ? 'auto' : 'smooth'
  if (!id) {
    window.scrollTo({ top: 0, behavior })
    history.replaceState(null, '', location.pathname + location.search)
    focusWithoutScroll(focusTarget)
    return true
  }
  const target = document.getElementById(id)
  if (!target) return false
  target.scrollIntoView({ behavior, block: 'start' })
  history.replaceState(null, '', '#' + id)
  focusWithoutScroll(focusTarget ?? target)
  return true
}

// onClick handler for <a href="#id"> links: falls back to the native jump.
export function handleAnchorClick(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const id = event.currentTarget.getAttribute('href').slice(1)
  if (scrollToTarget(id)) event.preventDefault()
}
