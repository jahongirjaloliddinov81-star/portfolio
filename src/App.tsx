import { useEffect, useState } from 'react'
import { Loader } from './components/Loader'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Hero } from './sections/Hero'
import { Projects } from './sections/Projects'
import { About } from './sections/About'
import { Toolkit } from './sections/Toolkit'
import { Lab } from './sections/Lab'
import { Process } from './sections/Process'
import { Contact } from './sections/Contact'
import { initSmoothScroll, ScrollTrigger, scrollToId } from './lib/scroll'

export default function App() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!ready) return
    initSmoothScroll()
    ScrollTrigger.refresh()
    // deep links like /#projects
    const id = location.hash.slice(1)
    if (id && document.getElementById(id)) setTimeout(() => scrollToId(id), 100)
  }, [ready])

  return (
    <>
      {!ready && <Loader onDone={() => setReady(true)} />}
      <a href="#projects" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-snow focus:px-4 focus:py-2 focus:text-void">
        Skip to projects
      </a>
      <Cursor />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Projects />
        <About />
        <Toolkit />
        <Lab />
        <Process />
        <Contact />
      </main>
    </>
  )
}
