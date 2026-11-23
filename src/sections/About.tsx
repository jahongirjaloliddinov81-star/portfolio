import { tools, type ToolGroup } from '../data/content'
import { FadeIn, Reveal } from '../components/ui'
import { useI18n } from '../lib/i18n'

const groups: ToolGroup[] = ['FRONTEND', 'BACKEND', 'TOOLS']

function Head({ index, label }: { index: string; label: string }) {
  return (
    <div className="micro mb-10 flex items-center gap-3 text-snow/45">
      <span className="font-mono text-[10px] text-accent">{index}</span>
      <span>({label})</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}

export function About() {
  const { t, lang } = useI18n()
  const a = t.about
  return (
    <section id="about" aria-label={a.label} className="with-rail relative pr-5 pb-24 pt-32 lg:pr-10 lg:pt-44">
      <Head index="02" label={a.label} />

      <Reveal key={lang} as="p" className="max-w-[1100px] font-display text-[clamp(34px,4.6vw,76px)] leading-[1.02] tracking-[-0.015em] text-snow">
        {a.statement}
      </Reveal>

      <div className="mt-20 grid gap-10 border-t border-line pt-10 md:grid-cols-3">
        {a.pillars.map((pl, i) => (
          <FadeIn key={pl.k} delay={i * 0.08}>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              0{i + 1} / {pl.k}
            </p>
            <p className="mt-4 max-w-[340px] text-[15px] leading-relaxed text-snow/75">{pl.t}</p>
          </FadeIn>
        ))}
      </div>

      <dl className="mt-20 grid grid-cols-2 gap-y-12 border-t border-line pt-10 lg:grid-cols-4">
        {a.numbers.map((n) => (
          <div key={n.l} className="flex flex-col">
            <dt className="micro order-2 mt-2 max-w-[180px] text-snow/50">{n.l}</dt>
            <dd className="serif-caps order-1 text-[clamp(64px,7vw,120px)] leading-[0.85]">{n.n}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-28 grid gap-16 lg:grid-cols-2">
        <div>
          <Head index="03" label={a.toolkit} />
          <div className="grid grid-cols-3 gap-6">
            {groups.map((g) => (
              <div key={g}>
                <p className="font-mono text-[10px] tracking-[0.16em] text-snow/40">{g}</p>
                <ul className="mt-4 space-y-1.5">
                  {tools
                    .filter((tool) => tool.group === g)
                    .map((tool) => (
                      <li key={tool.name} title={tool.detail} className="text-[15px] text-snow/85">
                        {tool.name}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Head index="04" label={a.process} />
          <ol>
            {a.steps.map((s, i) => (
              <li key={s.t} className="group grid grid-cols-[40px_1fr] items-baseline gap-x-4 border-b border-line py-4 first:border-t sm:grid-cols-[40px_180px_1fr]">
                <span className="font-mono text-[10px] text-snow/40">0{i + 1}</span>
                <span className={`serif-caps text-[26px] transition-colors group-hover:text-accent ${i === 3 ? 'text-accent' : ''}`}>{s.t}</span>
                <span className="col-start-2 text-[14px] text-snow/60 sm:col-start-3">{s.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
