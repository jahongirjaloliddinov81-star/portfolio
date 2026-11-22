/** Environment checks shared across the site. */

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let webglCache: boolean | null = null
export function hasWebGL(): boolean {
  if (webglCache !== null) return webglCache
  try {
    const canvas = document.createElement('canvas')
    webglCache = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    webglCache = false
  }
  return webglCache
}

export function isTouch(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches
}

/** Rough quality tier so phones get lighter scenes. */
export type Tier = 'low' | 'mid' | 'high'
export function getTier(): Tier {
  if (typeof window === 'undefined') return 'mid'
  const w = window.innerWidth
  const cores = navigator.hardwareConcurrency || 4
  if (w < 768 || cores <= 4) return 'low'
  if (w < 1200) return 'mid'
  return 'high'
}
