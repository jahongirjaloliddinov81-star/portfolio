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
    items: [
      {
        src: '/collections/certificates/economics-olympiad-2026.jpg',
        title: 'Uzbek Economics Olympiad',
        caption: {
          en: 'Certificate of participation, school round of the 2025–2026 Uzbek Economics Olympiad. Score 22 / 25 (88%).',
          uz: '2025–2026 O‘zbekiston iqtisodiyot olimpiadasi maktab bosqichi ishtirokchisi sertifikati. Natija 22 / 25 (88%).',
          ru: 'Сертификат участника школьного этапа Узбекской олимпиады по экономике 2025–2026. Результат 22 / 25 (88%).',
        },
        issuer: 'School round · 88%',
        date: '2025–2026',
      },
    ],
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
    items: [
      {
        src: '/collections/moments/football-1.jpg',
        title: 'Football',
        caption: {
          en: 'On the pitch at school: football is my favourite thing away from the screen.',
          uz: 'Maktab maydonida: ekrandan tashqarida eng yoqtirgan mashg‘ulotim futbol.',
          ru: 'На школьном поле: футбол — моё любимое занятие вдали от экрана.',
        },
      },
      {
        src: '/collections/moments/football-2.jpg',
        title: 'Match day',
        caption: {
          en: 'A free kick during a school match.',
          uz: 'Maktab o‘yinida jarima zarbasi.',
          ru: 'Штрафной удар во время школьного матча.',
        },
      },
    ],
  },
]
