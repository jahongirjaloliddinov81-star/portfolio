import { HeadPortrait } from '../components/HeadPortrait'
import { tools, type ToolGroup } from '../data/content'
import { FadeIn, Reveal } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { site } from '../data/site'
import { projects } from '../data/projects'
import { collections } from '../data/collections'
import { navigate } from '../lib/router'

const groups: ToolGroup[] = ['FRONTEND', 'BACKEND', 'TOOLS']

function Head({ index, label }: { index: string; label: string }) {
  return (
    <div className="micro mb-10 flex items-center gap-3 text-snow/55">
      <span className="font-mono text-[10px] text-accent">{index}</span>
      <span>({label})</span>
      <span className="h-px flex-1 bg-line" />
    </div>
  )
}


/** First screen of About: split numbers, the portrait, red facts and four columns of details. */
function AboutHero() {
  const { t, lang } = useI18n()
  const h = t.hero
  const certs = collections.find((c) => c.id === 'certificates')?.items ?? []
  const [n1, n2] = site.heroNumbers
  const col = 'micro'
  return (
    <section aria-label={site.name} className="relative min-h-[100svh] overflow-hidden px-5 pb-8 pt-24 lg:px-5 lg:pt-5">
      <h1 className="sr-only">{site.name}</h1>
      {/* giant numbers */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[30%] flex justify-between px-2 text-[clamp(150px,30vw,470px)] font-bold leading-[0.75] tracking-[-0.075em] text-snow/[0.075] lg:top-[35.5%] lg:px-[1.2vw] lg:text-[min(37vh,24vw)]">
        <span>{n1}</span>
        <span>{n2}</span>
      </div>

      <div className="relative grid gap-10 lg:min-h-[calc(100svh-40px)] lg:grid-cols-[1fr_minmax(300px,34vw)_1fr] lg:grid-rows-[auto_1fr_auto]">
        {/* red facts */}
        <ul key={lang} className="cond-caps fade-up order-2 text-[clamp(24px,3.6vh,36px)] leading-[1.03] text-accent lg:order-none lg:col-start-3 lg:row-start-1 lg:pt-14">
          {h.facts.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>

        {/* portrait */}
        <div className="order-1 flex flex-col items-center lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:justify-center">
          <HeadPortrait className="h-[clamp(320px,62vh,540px)] w-[min(78vw,420px)] cursor-pointer lg:w-full" boyH={typeof innerHeight === 'undefined' ? 460 : Math.min(520, Math.max(300, innerHeight * 0.6))} />
          <p className="micro mt-2 text-snow/55">{h.hint}</p>
        </div>

        <p className="cond-caps order-3 hidden self-center text-[clamp(24px,3.6vh,36px)] text-accent lg:order-none lg:col-start-3 lg:row-start-2 lg:block">{h.and}</p>

        {/* statement */}
        <p key={lang + 's'} className="cond-caps fade-up order-4 text-[clamp(24px,3.6vh,36px)] leading-[1.03] text-accent lg:order-none lg:col-start-3 lg:row-start-3">
          {h.statement}
        </p>

        {/* four columns */}
        <div className="order-5 grid grid-cols-2 gap-x-6 gap-y-8 lg:order-none lg:col-span-2 lg:col-start-1 lg:row-start-3 lg:grid-cols-4 lg:pr-8">
          <div className={col}>
            <p className="mb-3 text-snow/55">{h.cols.certs}</p>
            {certs.length ? (
              <ul className="space-y-1">
                {certs.map((c) => (
                  <li key={c.src}>
                    {c.title}
                    {c.issuer && <span className="text-snow/55"> · {c.issuer}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-snow/60">{h.certsEmpty}</p>
            )}
          </div>
          <div className={col}>
            <p className="mb-3 text-snow/55">{h.cols.projects}</p>
            <ul className="space-y-1">
              {projects.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => navigate({ page: 'case', id: p.id })} className="underline decoration-snow/30 underline-offset-2 hover:text-accent">
                    {p.title}
                  </button>
                  <span className="text-snow/55"> · {p.year}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={col}>
            <p className="mb-3 text-snow/55">{h.cols.capabilities}</p>
            <ul className="space-y-1">
              {h.capabilities.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
          <div className={col}>
            <p className="mb-3 text-snow/55">{h.cols.trusted}</p>
            <ul className="space-y-1">
              <li>Soliha Cooking</li>
              <li>Spetion Private School</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

/** School, olympiads and football: who is behind the work, with the certificate and photos. */
function BeyondScreen() {
  const { t, lang } = useI18n()
  const l = t.about.life
  const pics = collections.flatMap((c) => c.items.map((it) => ({ ...it, cid: c.id })))
  return (
    <div className="mt-28">
      <Head index="03" label={l.label} />
      <Reveal key={lang} as="p" className="serif-caps max-w-[900px] text-[clamp(40px,5.6vw,96px)] leading-[0.9] text-accent">
        {l.title}
      </Reveal>
      <div className="mt-14 grid gap-10 border-t border-line pt-10 md:grid-cols-2 lg:grid-cols-4">
        {l.cards.map((c, i) => (
          <FadeIn key={c.k} delay={i * 0.08}>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
              0{i + 1} / {c.k}
            </p>
            <p className="serif-caps mt-4 text-[26px] leading-[1.02] text-snow">{c.h}</p>
            <p className="mt-3 max-w-[360px] text-[15px] leading-relaxed text-snow/70">{c.t}</p>
          </FadeIn>
        ))}
      </div>
      {pics.length > 0 && (
        <div className="mt-14 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {pics.map((p, i) => (
            <FadeIn key={p.src} delay={i * 0.08}>
              <figure>
                <button type="button" onClick={() => navigate({ page: 'case', id: p.cid })} className="group block w-full overflow-hidden border border-line bg-navy" data-cursor="open" aria-label={`${p.title}: ${l.all}`}>
                  <img src={p.src} alt={p.caption[lang] ?? p.caption.en} loading="lazy" decoding="async" className="block h-auto w-full transition-transform duration-700 group-hover:scale-[1.02]" />
                </button>
                <figcaption className="micro mt-2">
                  <span className="text-snow">{p.title}</span>
                  {p.issuer && <span className="text-snow/55"> · {p.issuer}</span>}
                  <span className="mt-0.5 block text-snow/50">{p.caption[lang] ?? p.caption.en}</span>
                </figcaption>
              </figure>
            </FadeIn>
          ))}
        </div>
      )}
    </div>
  )
}

export function About() {
  const { t, lang } = useI18n()
  const a = t.about
  return (
    <>
    <AboutHero />
    <section id="about" aria-label={a.label} className="with-rail relative pr-5 pb-24 pt-24 lg:pr-10 lg:pt-32">
      <Head index="02" label={a.label} />

      <Reveal key={lang} as="p" className="max-w-[1100px] font-light text-[clamp(30px,3.8vw,64px)] leading-[1.05] tracking-[-0.035em] text-snow">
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

      <BeyondScreen />

      <div className="mt-28 grid gap-16 lg:grid-cols-2">
        <div>
          <Head index="04" label={a.toolkit} />
          <div className="grid grid-cols-3 gap-6">
            {groups.map((g) => (
              <div key={g}>
                <p className="font-mono text-[10px] tracking-[0.16em] text-snow/55">{g}</p>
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
          <Head index="05" label={a.process} />
          <ol>
            {a.steps.map((s, i) => (
              <li key={s.t} className="group grid grid-cols-[40px_1fr] items-baseline gap-x-4 border-b border-line py-4 first:border-t sm:grid-cols-[40px_180px_1fr]">
                <span className="font-mono text-[10px] text-snow/55">0{i + 1}</span>
                <span className={`serif-caps text-[26px] transition-colors group-hover:text-accent ${i === 3 ? 'text-accent' : ''}`}>{s.t}</span>
                <span className="col-start-2 text-[14px] text-snow/60 sm:col-start-3">{s.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
    </>
  )
}
