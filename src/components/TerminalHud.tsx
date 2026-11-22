import { useEffect, useRef, useState } from 'react'

/** Small terminal in the top-right corner that types a command whenever you enter a new section. */
const COMMANDS: Record<string, string> = {
  home: 'cd ~ && ./hello.sh',
  work: 'ls ./work --orbit',
  about: 'cat about.md',
  showcase: 'open ./screens --motion',
  stack: 'npm ls --depth=0',
  lab: 'run ./lab/experiments',
  process: 'cat process.md',
  contact: 'ping jahongir --reply',
}

export function TerminalHud() {
  const [log, setLog] = useState<string[]>(['> boot jahongir.dev ... ok'])
  const [typing, setTyping] = useState('')
  const current = useRef('')
  const timer = useRef<number>(0)

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return
          const id = e.target.id
          if (id === current.current || !COMMANDS[id]) return
          current.current = id
          const cmd = `> ${COMMANDS[id]}`
          clearInterval(timer.current)
          let i = 0
          timer.current = window.setInterval(() => {
            i++
            setTyping(cmd.slice(0, i))
            if (i >= cmd.length) {
              clearInterval(timer.current)
              setLog((l) => [...l.slice(-2), cmd])
              setTyping('')
            }
          }, 28)
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    Object.keys(COMMANDS).forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => {
      io.disconnect()
      clearInterval(timer.current)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed right-5 top-5 z-40 hidden w-64 rounded-lg border border-line bg-void/60 px-3 py-2 font-mono text-[10px] leading-relaxed text-ice/80 backdrop-blur-md lg:block sm:right-10" aria-hidden="true">
      <div className="mb-1 flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-red-400/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-amber-300/70" />
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400/70" />
        <span className="ml-2 text-mute">guest@jahongir.dev</span>
      </div>
      {log.map((l, i) => (
        <p key={i} className="truncate text-mute">
          {l}
        </p>
      ))}
      <p className="truncate text-snow">
        {typing || '>'}
        <span className="animate-pulse">▍</span>
      </p>
    </div>
  )
}
