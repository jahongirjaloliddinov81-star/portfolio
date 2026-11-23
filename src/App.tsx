import { useCallback, useEffect, useState } from 'react'
import { Intro } from './components/Intro'
import { Chrome } from './components/Chrome'
import { Cursor } from './components/Cursor'
import { Work } from './sections/Work'
import { About } from './sections/About'
import { Lab } from './sections/Lab'
import { Contact } from './sections/Contact'
import { ProjectWindow } from './components/ProjectWindow'
import { GlobalDetail } from './components/GlobalDetail'
import { initSmoothScroll, ScrollTrigger, scrollToId } from './lib/scroll'
import { useI18n } from './lib/i18n'

export default function App() {
  const { t } = useI18n()
  const [ready, setReady] = useState(false)
  const done = useCallback(() => setReady(true), [])

  useEffect(() => {
    if (!ready) return
    initSmoothScroll()
    ScrollTrigger.refresh()
    // deep links like /#contact
    const id = location.hash.slice(1)
    if (id && document.getElementById(id)) setTimeout(() => scrollToId(id), 100)
  }, [ready])

  return (
    <>
      {!ready && <Intro onDone={done} />}
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-snow focus:px-4 focus:py-2 focus:text-void">
        {t.skip}
      </a>
      <Cursor />
      <Chrome ready={ready} />
      <main className="relative z-[1]">
        <Work ready={ready} />
        <About />
        <Lab />
        <Contact />
      </main>
      <ProjectWindow />
      <GlobalDetail />
      <div className="grain-overlay pointer-events-none fixed inset-0 z-[150]" aria-hidden="true" />
    </>
  )
}
