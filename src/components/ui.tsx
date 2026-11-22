import { useEffect, useRef, type ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap, ScrollTrigger } from '../lib/scroll'
import { prefersReducedMotion } from '../lib/env'

/** Magnetic pill button. Renders an <a> when href is given. */
export function MagneticButton({
  children,
  href,
  onClick,
  variant = 'solid',
  external,
  cursor,
  className = '',
}: {
  children: ReactNode
  href?: string
  onClick?: () => void
  variant?: 'solid' | 'ghost'
  external?: boolean
  cursor?: string
  className?: string
}) {
  const base =
    'group relative inline-flex items-center gap-3 overflow-hidden rounded-full px-6 py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase transition-[color,border-color] duration-500 will-change-transform'
  const look =
    variant === 'solid'
      ? 'bg-snow text-void hover:text-snow'
      : 'border border-line text-snow hover:border-ice/50'
  const fill = variant === 'solid' ? 'bg-electric' : 'bg-ice/10'
  const inner = (
    <>
      <span className={`absolute inset-0 translate-y-full rounded-full ${fill} transition-transform duration-500 ease-[var(--ease-cine)] group-hover:translate-y-0`} />
      <span className="relative flex items-center gap-3">{children}</span>
    </>
  )
  const cls = `${base} ${look} ${className}`
  return (
    <span data-magnetic className="inline-block transition-transform duration-300 ease-out">
      {href ? (
        <a href={href} className={cls} onClick={onClick} data-cursor={cursor} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {inner}
        </a>
      ) : (
        <button type="button" className={cls} onClick={onClick} data-cursor={cursor}>
          {inner}
        </button>
      )}
    </span>
  )
}

export function ExternalLink({ href, children, className = '' }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`group inline-flex items-center gap-1.5 ${className}`} data-cursor="open">
      {children}
      <ArrowUpRight size={14} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  )
}

/** Section heading: index + label line + big editorial title, revealed line by line. */
export function SectionHeading({ index, label, title, className = '', titleClassName = 'text-[clamp(44px,8vw,120px)]' }: { index: string; label: string; title: ReactNode; className?: string; titleClassName?: string }) {
  return (
    <div className={className}>
      <div className="mb-8 flex items-center gap-4">
        <span className="section-index">{index}</span>
        <span className="h-px w-12 bg-line" />
        <span className="label">{label}</span>
      </div>
      <Reveal as="h2" className={`display ${titleClassName} text-snow`}>
        {title}
      </Reveal>
    </div>
  )
}

/**
 * Scroll-triggered reveal. Splits direct text into words and slides them up.
 * Without motion (reduced / no JS) the content is simply visible.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
}: {
  children: ReactNode
  as?: 'div' | 'h1' | 'h2' | 'h3' | 'p'
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const words = splitWords(el)
    gsap.set(words, { yPercent: 110, opacity: 0 })
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () => gsap.to(words, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.035, delay }),
    })
    return () => st.kill()
  }, [delay])
  const T = Tag as 'div'
  return (
    <T ref={ref as React.RefObject<HTMLDivElement>} className={className}>
      {children}
    </T>
  )
}

/** Wraps every word in text nodes with an overflow mask, keeping existing elements. */
function splitWords(root: HTMLElement): HTMLElement[] {
  const out: HTMLElement[] = []
  const walk = (node: Node) => {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? ''
        if (!text.trim()) return
        const frag = document.createDocumentFragment()
        text.split(/(\s+)/).forEach((part) => {
          if (!part) return
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part))
            return
          }
          const mask = document.createElement('span')
          mask.className = 'inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]'
          const w = document.createElement('span')
          w.className = 'inline-block will-change-transform'
          w.textContent = part
          mask.appendChild(w)
          frag.appendChild(mask)
          out.push(w)
        })
        child.replaceWith(frag)
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child as Element).hasAttribute('data-no-split')) {
        walk(child)
      }
    })
  }
  walk(root)
  return out
}

/** Fades/slides children in on scroll. */
export function FadeIn({ children, className = '', y = 40, delay = 0 }: { children: ReactNode; className?: string; y?: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    gsap.set(el, { y, opacity: 0 })
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      once: true,
      onEnter: () => gsap.to(el, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', delay }),
    })
    return () => st.kill()
  }, [y, delay])
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  )
}
