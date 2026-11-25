import { useCallback, useEffect, useState } from 'react'
import { Intro } from './components/Intro'
import { Chrome } from './components/Chrome'
import { Cursor } from './components/Cursor'
import { Work } from './sections/Work'
import { CaseStudy } from './sections/CaseStudy'
import { About } from './sections/About'
import { Playground } from './sections/Playground'
import { Contact } from './sections/Contact'
import { initSmoothScroll, ScrollTrigger } from './lib/scroll'
import { useI18n } from './lib/i18n'
import { useRoute, useWipe } from './lib/router'

export default function App() {
  const { t } = useI18n()
  const [ready, setReady] = useState(false)
  const [introGone, setIntroGone] = useState(false)
  const reveal = useCallback(() => setReady(true), [])
  const done = useCallback(() => setIntroGone(true), [])
  const route = useRoute()
  const wipe = useWipe()

  useEffect(() => {
    if (!ready) return
    initSmoothScroll()
    ScrollTrigger.refresh()
  }, [ready])

  const label = route.page === 'case' ? t.nav.work : t.nav[route.page]

  return (
    <>
      {!introGone && <Intro onReveal={reveal} onDone={done} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-snow focus:px-4 focus:py-2 focus:text-void">
        {t.skip}
      </a>
      <Cursor />
      <Chrome ready={ready} />
      <main id="main" key={route.page + (route.id ?? '')} className="relative z-[1]">
        {route.page === 'work' && <Work ready={ready} />}
        {route.page === 'case' && route.id && <CaseStudy id={route.id} />}
        {route.page === 'about' && <About />}
        {route.page === 'playground' && <Playground />}
        {route.page === 'contact' && <Contact />}
      </main>
      {/* page wipe */}
      <div data-state={wipe} className="wipe pointer-events-none fixed inset-0 z-[180] flex items-center justify-center bg-[#151515]" aria-hidden="true">
        <span className="serif-caps text-[clamp(64px,12vw,200px)] text-accent">{label}</span>
      </div>
      <div className="grain-overlay pointer-events-none fixed inset-0 z-[150]" aria-hidden="true" />
    </>
  )
}
