import { useState } from 'react'
import { X } from 'lucide-react'
import { tools, type Tool, type ToolGroup } from '../data/content'
import { SectionHeading, FadeIn } from '../components/ui'
import { useInView } from '../hooks/useInView'

const ORBITS: { group: ToolGroup; radius: number; duration: number }[] = [
  { group: 'FRONTEND', radius: 21, duration: 60 },
  { group: 'BACKEND', radius: 33, duration: 85 },
  { group: 'TOOLS', radius: 45, duration: 110 },
]

export function Toolkit() {
  const [active, setActive] = useState<Tool | null>(null)
  const [hover, setHover] = useState<Tool | null>(null)
  const [ref, inView] = useInView<HTMLDivElement>('0px')
  const shown = hover ?? active

  return (
    <section id="stack" className="relative overflow-hidden bg-void py-28 sm:py-40" aria-label="Digital toolkit">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <SectionHeading index="04" label="Tech stack" title={<>Digital <em>toolkit</em></>} />
          <p className="max-w-sm text-[15px] leading-relaxed text-mute lg:pb-4">
            The tools I reach for, orbiting by layer. Hover to scan a tool, click to open its panel.
          </p>
        </div>

        <div className="mt-16 grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
          {/* Orbit system */}
          <div ref={ref} className="relative mx-auto aspect-square w-full max-w-[600px]">
            <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle,rgb(0_163_255/0.45),rgb(37_99_255/0.1)_50%,transparent_72%)] blur-md" aria-hidden="true" />
            <div className="absolute inset-[44%] flex items-center justify-center rounded-full border border-ice/30 bg-abyss font-mono text-[10px] tracking-[0.2em] text-ice" aria-hidden="true">
              CORE
            </div>
            {ORBITS.map((o) => {
              const items = tools.filter((t) => t.group === o.group)
              return (
                <div
                  key={o.group}
                  className="absolute rounded-full border border-dashed border-ice/15"
                  style={{
                    inset: `${50 - o.radius}%`,
                    animation: `spin-slow ${o.duration}s linear infinite`,
                    animationPlayState: inView && !shown ? 'running' : 'paused',
                  }}
                >
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-void px-2 font-mono text-[9px] tracking-[0.2em] text-electric">{o.group}</span>
                  {items.map((t, i) => {
                    const a = (i / items.length) * Math.PI * 2 + o.radius
                    const x = 50 + Math.cos(a) * 50
                    const y = 50 + Math.sin(a) * 50
                    const on = shown?.name === t.name
                    return (
                      <div key={t.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                        {/* counter-rotate so labels stay upright */}
                        <div style={{ animation: `spin-slow ${o.duration}s linear infinite reverse`, animationPlayState: inView && !shown ? 'running' : 'paused' }}>
                          <button
                            type="button"
                            onMouseEnter={() => setHover(t)}
                            onMouseLeave={() => setHover(null)}
                            onFocus={() => setHover(t)}
                            onBlur={() => setHover(null)}
                            onClick={() => setActive(t)}
                            aria-pressed={active?.name === t.name}
                            className={`flex h-12 w-12 flex-col items-center justify-center rounded-full border font-mono text-[11px] font-medium transition-all duration-300 sm:h-16 sm:w-16 ${
                              on ? 'scale-110 border-ice bg-electric text-snow shadow-[0_0_30px_rgb(0_163_255/0.6)]' : 'border-line bg-navy text-ice hover:border-ice/60'
                            }`}
                            data-cursor="scan"
                          >
                            {t.short}
                            <span className="sr-only">{t.name}</span>
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>

          {/* Info panel */}
          <FadeIn>
            <div className="glass relative min-h-[280px] rounded-md p-8" aria-live="polite">
              {shown ? (
                <>
                  <p className="section-index">{shown.group}</p>
                  <p className="display mt-4 text-6xl text-snow">{shown.name}</p>
                  <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-mute">{shown.detail}</p>
                  {active && (
                    <button type="button" onClick={() => setActive(null)} className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line text-mute hover:text-snow" aria-label="Close panel">
                      <X size={14} />
                    </button>
                  )}
                </>
              ) : (
                <>
                  <p className="label">Scanner idle</p>
                  <p className="mt-4 font-display text-2xl text-snow">Pick a tool from the orbit.</p>
                  <ul className="mt-8 grid grid-cols-3 gap-4">
                    {ORBITS.map((o) => (
                      <li key={o.group}>
                        <p className="section-index">{o.group}</p>
                        <p className="mt-2 text-sm text-mute">{tools.filter((t) => t.group === o.group).map((t) => t.name).join(', ')}</p>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </FadeIn>
        </div>
      </div>
    </section>
  )
}
