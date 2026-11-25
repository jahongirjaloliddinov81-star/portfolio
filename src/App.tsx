import { useCallback, useEffect, useState } from 'react'
import { Intro } from './components/Intro'
import { Chrome } from './components/Chrome'
import { Cursor } from './components/Cursor'
import { Work } from './sections/Work'
import { CaseStudy } from './sections/CaseStudy'
import { About } from './sections/About'
import { Playground } from './sections/Playground'
import { ContactCards, setContactOpen } from './components/ContactCards'
import { initSmoothScroll, ScrollTrigger } from './lib/scroll'
import { useI18n } from './lib/i18n'
import { setContactHandler, setReplayHandler, usePending, useRoute, useWipe } from './lib/router'
import { useEntries } from './data/entries'

export default function App() {
  const { t } = useI18n()
  const [ready, setReady] = useState(false)
  const [introGone, setIntroGone] = useState(false)
  const [introRun, setIntroRun] = useState(0)
  const reveal = useCallback(() => setReady(true), [])
  const done = useCallback(() => setIntroGone(true), [])
  const route = useRoute()
  const wipe = useWipe()

  useEffect(() => {
    if (!ready) return
    initSmoothScroll()
    ScrollTrigger.refresh()
  }, [ready])

  const pending = usePending()
  const entries = useEntries()
  // the wipe names where you are going: a project's title, or the page
  const label = pending.page === 'case' ? (entries.find((e) => e.id === pending.id)?.title ?? t.nav.work) : t.nav[pending.page]

  // contact is a pair of cards over the current page, also when opened from a link
  useEffect(() => {
    if (route.page === 'contact' && ready) setContactOpen(true)
  }, [route.page, ready])
  // the logo plays the opening scene again
  useEffect(() => {
    setReplayHandler(() => {
      setContactOpen(false)
      setIntroRun((n) => n + 1)
      setIntroGone(false)
    })
    return () => setReplayHandler(null)
  }, [])
  useEffect(() => {
    setContactHandler(() => setContactOpen(true))
    return () => setContactHandler(null)
  }, [])
  // leaving the page closes the cards
  useEffect(() => {
    if (wipe === 'in') setContactOpen(false)
  }, [wipe])

  return (
    <>
      {!introGone && <Intro key={introRun} onReveal={reveal} onDone={done} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-snow focus:px-4 focus:py-2 focus:text-void">
        {t.skip}
      </a>
      <Cursor />
      <Chrome ready={ready} />
      <main id="main" key={route.page + (route.id ?? '')} className="relative z-[1]">
        {(route.page === 'work' || route.page === 'contact') && <Work ready={ready} />}
        {route.page === 'case' && route.id && <CaseStudy id={route.id} />}
        {route.page === 'about' && <About />}
        {route.page === 'playground' && <Playground />}
      </main>
      {/* page wipe */}
      <div data-state={wipe} className="wipe pointer-events-none fixed inset-0 z-[180] flex items-center justify-center bg-black" aria-hidden="true">
        <span className="wipe-label cond-caps px-6 text-center text-[clamp(24px,3.6vh,40px)] tracking-[0.01em]">{label}</span>
      </div>
      <ContactCards />
      <div className="grain-overlay pointer-events-none fixed inset-0 z-[150]" aria-hidden="true" />
    </>
  )
}
