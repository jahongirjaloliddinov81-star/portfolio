import type { Lang } from '../lib/i18n'

/**
 * Certificates and photos.
 * Every item becomes a screen on the work ribbon, a tile in the playground and a page in its collection,
 * each with its own title and description.
 *
 * To add one: put the image in /public/collections/<collection id>/ and add an entry to `items`.
 * A collection with no items is hidden everywhere.
 */
export interface CollectionItem {
  src: string
  /** Short title, shown on the screen and in lists. */
  title: string
  /** One or two sentences about the image, per language (English is used when a language is missing). */
  caption: Partial<Record<Lang, string>> & { en: string }
  /** Who issued it, for certificates. */
  issuer?: string
  /** Month and year, e.g. "Mar 2026". */
  date?: string
  /** Optional link, e.g. a verification page for a certificate. */
  url?: string
}

export interface Collection {
  id: string
  title: Record<Lang, string>
  kind: Record<Lang, string>
  blurb: Record<Lang, string>
  items: CollectionItem[]
}

export const collections: Collection[] = [
  {
    id: 'certificates',
    title: { en: 'Certificates', uz: 'Sertifikatlar', ru: 'Сертификаты' },
    kind: { en: 'Learning & recognition', uz: 'Ta’lim va e’tirof', ru: 'Обучение и признание' },
    blurb: {
      en: 'Courses, competitions and recognitions along the way.',
      uz: 'Yo‘l davomidagi kurslar, tanlovlar va e’tiroflar.',
      ru: 'Курсы, конкурсы и награды на этом пути.',
    },
    items: [],
  },
  {
    id: 'moments',
    title: { en: 'Moments', uz: 'Lahzalar', ru: 'Моменты' },
    kind: { en: 'Photos', uz: 'Suratlar', ru: 'Фотографии' },
    blurb: {
      en: 'Behind the screens: events, teams and the places where the work happens.',
      uz: 'Ekran ortida: tadbirlar, jamoalar va ish bo‘ladigan joylar.',
      ru: 'За экраном: события, команды и места, где делается работа.',
    },
    items: [],
  },
]
