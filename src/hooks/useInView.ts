import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether an element is near the viewport.
 * `once` keeps it true after the first time (used to lazy-mount heavy scenes).
 */
export function useInView<T extends Element>(rootMargin = '200px', once = false) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting && once) io.disconnect()
      },
      { rootMargin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [rootMargin, once])

  return [ref, inView] as const
}
