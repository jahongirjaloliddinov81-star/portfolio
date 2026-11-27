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
      {
        src: '/collections/certificates/zakovat-certificates.jpg',
        title: 'Zakovat league awards',
        caption: {
          en: 'Our class trophies: 1st place in the Zakovat intellectual league (class 8-02, April 2026), a Best Award for class 7-02, a certificate of appreciation and a 2nd-degree diploma in “What? Where? When?” among 8th grades.',
          uz: 'Sinfimiz mukofotlari: Zakovat intellektual ligasida 1-o‘rin (8-02 sinf, 2026-yil aprel), 7-02 sinf uchun “Best Award”, tashakkurnoma va 8-sinflar o‘rtasidagi “Nima? Qayerda? Qachon?” o‘yinida II darajali diplom.',
          ru: 'Награды нашего класса: 1 место в интеллектуальной лиге «Заковат» (8-02 класс, апрель 2026), Best Award для 7-02 класса, благодарственный сертификат и диплом II степени в игре «Что? Где? Когда?» среди 8 классов.',
        },
        issuer: 'Zakovat league',
        date: 'Apr 2026',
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
        src: '/collections/moments/zakovat-awards.jpg',
        title: 'Zakovat award ceremony',
        caption: {
          en: 'Our team receiving certificates and prizes in the Zakovat hall.',
          uz: 'Jamoamiz Zakovat zalida sertifikat va sovg‘alarni olmoqda.',
          ru: 'Наша команда получает сертификаты и призы в зале «Заковат».',
        },
      },
      {
        src: '/collections/moments/zakovat-class-1.jpg',
        title: 'Zakovat winners',
        caption: {
          en: 'My class celebrating with our Zakovat certificates: we lead the school league.',
          uz: 'Sinfim Zakovat sertifikatlari bilan: maktab ligasida yetakchimiz.',
          ru: 'Мой класс с сертификатами «Заковат»: мы лидеры школьной лиги.',
        },
      },
      {
        src: '/collections/moments/zakovat-class-2.jpg',
        title: 'Class 8-02',
        caption: {
          en: 'The whole class together after a Zakovat game, with our certificate.',
          uz: 'Zakovat o‘yinidan keyin butun sinf sertifikatimiz bilan.',
          ru: 'Весь класс вместе после игры «Заковат», с нашим сертификатом.',
        },
      },
      {
        src: '/collections/moments/class-appreciation.jpg',
        title: 'Certificate of appreciation',
        caption: {
          en: 'An earlier year: our class with a certificate of appreciation.',
          uz: 'Avvalgi yil: sinfimiz tashakkurnoma bilan.',
          ru: 'Год назад: наш класс с благодарственным сертификатом.',
        },
      },
      {
        src: '/collections/moments/navruz.jpg',
        title: 'Navruz',
        caption: {
          en: 'Celebrating Navruz at school with a traditional dastarkhan.',
          uz: 'Maktabda an’anaviy dasturxon bilan Navro‘z bayrami.',
          ru: 'Празднуем Навруз в школе за традиционным дастарханом.',
        },
      },
      {
        src: '/collections/moments/heritage-day.jpg',
        title: 'Heritage day',
        caption: {
          en: 'A school event in traditional costume.',
          uz: 'An’anaviy liboslardagi maktab tadbiri.',
          ru: 'Школьное мероприятие в традиционных костюмах.',
        },
      },
      {
        src: '/collections/moments/indonesia-day.jpg',
        title: 'Indonesia day',
        caption: {
          en: 'Our class presenting Indonesia at a school countries event.',
          uz: 'Sinfimiz maktabdagi davlatlar tadbirida Indoneziyani taqdim etmoqda.',
          ru: 'Наш класс представляет Индонезию на школьном празднике стран.',
        },
      },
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
