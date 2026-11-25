import { useMemo } from 'react'
import { projects, type Project } from './projects'
import { collections } from './collections'
import { useI18n } from '../lib/i18n'

/** One image with its own information. */
export interface Shot {
  src: string
  label: string
  caption: string
  meta?: string
  url?: string
}

/** A project or a collection (certificates, photos), in the current language. */
export interface Entry {
  id: string
  title: string
  kind: string
  role: string
  year: string
  status: string
  stack: string
  blurb: string
  about: string
  url?: string
  urlLabel?: string
  shots: Shot[]
  project?: Project
}

export function useEntries(): Entry[] {
  const { t, lang } = useI18n()
  return useMemo(() => {
    const fromProjects: Entry[] = projects.map((p) => {
      const tp = t.projects[p.id as keyof typeof t.projects]
      return {
        id: p.id,
        title: p.title,
        kind: tp.kind,
        role: tp.role,
        year: p.year,
        status: t.status[p.status],
        stack: p.technologies.slice(0, 4).join(', '),
        blurb: tp.blurb,
        about: tp.about,
        url: p.url,
        urlLabel: p.urlLabel,
        shots: p.gallery.map((g) => ({ src: g.src, label: g.label, caption: g.alt })),
        project: p,
      }
    })
    const fromCollections: Entry[] = collections
      .filter((c) => c.items.length > 0)
      .map((c) => ({
        id: c.id,
        title: c.title[lang],
        kind: c.kind[lang],
        role: '',
        year: c.items[0]?.date?.slice(-4) ?? '',
        status: '',
        stack: '',
        blurb: c.blurb[lang],
        about: c.blurb[lang],
        shots: c.items.map((it) => ({
          src: it.src,
          label: it.title,
          caption: it.caption[lang] ?? it.caption.en,
          meta: [it.issuer, it.date].filter(Boolean).join(' · '),
          url: it.url,
        })),
      }))
    return [...fromProjects, ...fromCollections]
  }, [t, lang])
}
