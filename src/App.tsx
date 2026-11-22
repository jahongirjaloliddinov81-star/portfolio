import { useEffect, useState } from 'react'
import { Intro } from './components/Intro'
import { CodeBackground } from './components/CodeBackground'
import { TerminalHud } from './components/TerminalHud'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { About } from './sections/About'
import { Toolkit } from './sections/Toolkit'
import { Lab } from './sections/Lab'
import { Process } from './sections/Process'
import { Contact } from './sections/Contact'
import { FloatingGallery, Stats } from './sections/Showcase'
import { ProjectWindow } from './components/ProjectWindow'
import { GlobalDetail } from './components/GlobalDetail'
import { initSmoothScroll, ScrollTrigger, scrollToId } from './lib/scroll'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ready) return
    initSmoothScroll()
    ScrollTrigger.refresh()
    // deep links like /#work
    const id = location.hash.slice(1)
    if (id && document.getElementById(id)) setTimeout(() => scrollToId(id), 100)
  }, [ready])

  return (
    <>
      {!ready && <Intro onDone={() => setReady(true)} />}
      <a href="#work" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-snow focus:px-4 focus:py-2 focus:text-void">
        Skip to work
      </a>
      <Cursor />
      <Nav />
      <CodeBackground />
      <TerminalHud />
      <main className="relative z-[1]">
        <Hero ready={ready} />
        <Projects />
        <About />
        <section className="bg-void pb-8" aria-label="Numbers">
          <Stats />
        </section>
        <FloatingGallery />
        <Toolkit />
        <Lab />
        <Process />
        <Contact />
      </main>
      <ProjectWindow />
      <GlobalDetail />
      <div className="grid-lines pointer-events-none fixed inset-0 z-[5]" aria-hidden="true" />
    </>
  )
}
