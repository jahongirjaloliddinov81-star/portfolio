import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** Site languages. English is the default; the choice is remembered on this device. */
export type Lang = 'en' | 'uz' | 'ru'
export const LANGS: Lang[] = ['en', 'uz', 'ru']

const dict = {
  en: {
    skip: 'Skip to work',
    nav: { work: 'Work', about: 'About', playground: 'Playground', contact: 'Contact' },
    menu: 'Menu',
    tagline: 'Designer, full-stack developer and security tinkerer from Uzbekistan.',
    close: 'Close',
    city: 'Tashkent',
    worldwide: 'Working worldwide',
    online: 'Online',
    inquiries: 'For inquiries',
    askAi: 'Ask my AI',
    closeAi: 'Close AI',
    scroll: 'Scroll',
    backTop: 'Back to top',
    intro: ['compiling portfolio', 'loading projects', 'access granted'],
    work: {
      selected: 'Selected work',
      role: 'Role',
      year: 'Year',
      status: 'Status',
      stack: 'Stack',
      screen: 'Screen',
      view: 'View project',
      visit: 'Visit live',
      hint: 'Scroll to browse, click a screen to open it',
    },
    status: { Live: 'Live', 'In development': 'In development', Concept: 'Concept', Archived: 'Archived' },
    projects: {
      'soliha-cooking': {
        kind: 'Bakery & café platform',
        role: 'Design & full-stack',
        blurb: 'A cake, bakery and café brand turned into a complete online business platform.',
      },
      'spetion-school': {
        kind: 'School platform',
        role: 'Design & full-stack',
        blurb: 'A school website and management platform for students, teachers, parents and staff.',
      },
      'soliha-telegram': {
        kind: 'Telegram bot & Mini App',
        role: 'Bot & backend',
        blurb: 'Lets customers order from Soliha Cooking without leaving Telegram.',
      },
    },
    about: {
      label: 'About',
      statement:
        'I design interfaces, write the code behind them, and then try to break it. Websites, platforms and bots that real businesses and schools use every day.',
      pillars: [
        { k: 'Design', t: 'Layouts, type and motion that feel considered, not templated. I sketch before I code.' },
        { k: 'Code', t: 'Full-stack TypeScript: Next.js, React, Supabase and PostgreSQL. Tested, shipped and maintained.' },
        { k: 'Security', t: 'Row-level security, strict headers and permission tests. I think like the person trying to get in.' },
      ],
      numbers: [
        { n: '3', l: 'Products live' },
        { n: '137', l: 'Permission tests on one platform' },
        { n: '5', l: 'Staff roles in one admin' },
        { n: '3', l: 'Languages shipped' },
      ],
      toolkit: 'Toolkit',
      process: 'How I work',
      steps: [
        { t: 'Discover', d: 'Understand the problem and who it is for.' },
        { t: 'Design', d: 'Plan the experience and the interface.' },
        { t: 'Develop', d: 'Turn the plan into a working product.' },
        { t: 'Break', d: 'Test, attack and fix it before anyone else does.' },
        { t: 'Launch', d: 'Ship it and keep improving it.' },
      ],
    },
    playground: { label: 'Playground', title: 'Small experiments' },
    contact: {
      label: 'Contact',
      title: 'Come say salom.',
      sub: 'A project, a collaboration or just an interesting idea. I read every message.',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      send: 'Send message',
      sending: 'Sending…',
      sent: 'Thank you. I will reply soon.',
      failed: 'Something went wrong. Please try again or write on GitHub.',
      offline: 'The form is not connected yet. Please use the links instead.',
      errName: 'Please enter your name.',
      errEmail: 'Please enter a valid email.',
      errMessage: 'Please write at least 10 characters.',
      credits: 'Designed and coded by hand in Tashkent',
      fonts: 'Type: Instrument Serif, Inter Tight, JetBrains Mono',
    },
  },
  uz: {
    skip: 'Ishlarga o‘tish',
    nav: { work: 'Ishlar', about: 'Men haqimda', playground: 'Tajribalar', contact: 'Aloqa' },
    menu: 'Menyu',
    tagline: 'O‘zbekistonlik dizayner, full-stack dasturchi va xavfsizlik ishqibozi.',
    close: 'Yopish',
    city: 'Toshkent',
    worldwide: 'Butun dunyo bilan ishlayman',
    online: 'Onlayn',
    inquiries: 'Murojaat uchun',
    askAi: 'AI dan so‘rang',
    closeAi: 'AI ni yopish',
    scroll: 'Pastga',
    backTop: 'Yuqoriga',
    intro: ['portfolio yig‘ilmoqda', 'loyihalar yuklanmoqda', 'kirish ruxsat etildi'],
    work: {
      selected: 'Tanlangan ishlar',
      role: 'Rol',
      year: 'Yil',
      status: 'Holat',
      stack: 'Texnologiyalar',
      screen: 'Ekran',
      view: 'Loyihani ko‘rish',
      visit: 'Saytni ochish',
      hint: 'Aylantiring va ekranni bosib oching',
    },
    status: { Live: 'Ishlamoqda', 'In development': 'Ishlanmoqda', Concept: 'Konsepsiya', Archived: 'Arxivda' },
    projects: {
      'soliha-cooking': {
        kind: 'Qandolatxona va kafe platformasi',
        role: 'Dizayn va full-stack',
        blurb: 'Tort, nonvoyxona va kafe brendi uchun to‘liq onlayn biznes platformasi.',
      },
      'spetion-school': {
        kind: 'Maktab platformasi',
        role: 'Dizayn va full-stack',
        blurb: 'O‘quvchilar, o‘qituvchilar, ota-onalar va xodimlar uchun maktab sayti va boshqaruv platformasi.',
      },
      'soliha-telegram': {
        kind: 'Telegram bot va Mini App',
        role: 'Bot va backend',
        blurb: 'Mijozlar Telegramdan chiqmasdan Soliha Cooking’dan buyurtma beradi.',
      },
    },
    about: {
      label: 'Men haqimda',
      statement:
        'Men interfeyslarni loyihalayman, ularning ortidagi kodni yozaman, keyin esa uni buzishga urinaman. Haqiqiy bizneslar va maktablar har kuni foydalanadigan saytlar, platformalar va botlar.',
      pillars: [
        { k: 'Dizayn', t: 'Shablon emas, puxta o‘ylangan maket, shrift va harakat. Kod yozishdan oldin chizaman.' },
        { k: 'Kod', t: 'Full-stack TypeScript: Next.js, React, Supabase va PostgreSQL. Sinovdan o‘tgan va ishga tushirilgan.' },
        { k: 'Xavfsizlik', t: 'Qatorlar darajasidagi himoya, qat’iy sarlavhalar va ruxsat testlari. Ichkariga kirmoqchi bo‘lgan odamdek fikrlayman.' },
      ],
      numbers: [
        { n: '3', l: 'Ishlayotgan mahsulot' },
        { n: '137', l: 'Bitta platformadagi ruxsat testlari' },
        { n: '5', l: 'Bitta admin paneldagi xodim rollari' },
        { n: '3', l: 'Til' },
      ],
      toolkit: 'Asboblar',
      process: 'Qanday ishlayman',
      steps: [
        { t: 'O‘rganish', d: 'Muammoni va u kim uchunligini tushunish.' },
        { t: 'Dizayn', d: 'Tajriba va interfeysni rejalash.' },
        { t: 'Ishlab chiqish', d: 'Rejani ishlaydigan mahsulotga aylantirish.' },
        { t: 'Buzish', d: 'Boshqalardan oldin sinash, hujum qilish va tuzatish.' },
        { t: 'Ishga tushirish', d: 'Chiqarish va yaxshilashda davom etish.' },
      ],
    },
    playground: { label: 'Tajribalar', title: 'Kichik tajribalar' },
    contact: {
      label: 'Aloqa',
      title: 'Salom bering.',
      sub: 'Loyiha, hamkorlik yoki shunchaki qiziq g‘oya. Har bir xabarni o‘qiyman.',
      name: 'Ism',
      email: 'Email',
      message: 'Xabar',
      send: 'Yuborish',
      sending: 'Yuborilmoqda…',
      sent: 'Rahmat. Tez orada javob beraman.',
      failed: 'Xatolik yuz berdi. Qayta urinib ko‘ring yoki GitHub orqali yozing.',
      offline: 'Forma hali ulanmagan. Iltimos, havolalardan foydalaning.',
      errName: 'Ismingizni kiriting.',
      errEmail: 'To‘g‘ri email kiriting.',
      errMessage: 'Kamida 10 ta belgi yozing.',
      credits: 'Toshkentda qo‘lda loyihalangan va yozilgan',
      fonts: 'Shriftlar: Instrument Serif, Inter Tight, JetBrains Mono',
    },
  },
  ru: {
    skip: 'К работам',
    nav: { work: 'Работы', about: 'Обо мне', playground: 'Эксперименты', contact: 'Контакты' },
    menu: 'Меню',
    tagline: 'Дизайнер, full-stack разработчик и энтузиаст безопасности из Узбекистана.',
    close: 'Закрыть',
    city: 'Ташкент',
    worldwide: 'Работаю по всему миру',
    online: 'Онлайн',
    inquiries: 'По вопросам',
    askAi: 'Спросить ИИ',
    closeAi: 'Закрыть ИИ',
    scroll: 'Листайте',
    backTop: 'Наверх',
    intro: ['сборка портфолио', 'загрузка проектов', 'доступ разрешён'],
    work: {
      selected: 'Избранные работы',
      role: 'Роль',
      year: 'Год',
      status: 'Статус',
      stack: 'Стек',
      screen: 'Экран',
      view: 'Открыть проект',
      visit: 'Открыть сайт',
      hint: 'Листайте и нажмите на экран, чтобы открыть',
    },
    status: { Live: 'Работает', 'In development': 'В разработке', Concept: 'Концепт', Archived: 'В архиве' },
    projects: {
      'soliha-cooking': {
        kind: 'Платформа для кондитерской и кафе',
        role: 'Дизайн и full-stack',
        blurb: 'Бренд тортов, пекарни и кафе, превращённый в полноценную онлайн-платформу.',
      },
      'spetion-school': {
        kind: 'Школьная платформа',
        role: 'Дизайн и full-stack',
        blurb: 'Сайт школы и платформа управления для учеников, учителей, родителей и сотрудников.',
      },
      'soliha-telegram': {
        kind: 'Telegram-бот и Mini App',
        role: 'Бот и бэкенд',
        blurb: 'Заказ в Soliha Cooking, не выходя из Telegram.',
      },
    },
    about: {
      label: 'Обо мне',
      statement:
        'Я проектирую интерфейсы, пишу код за ними, а потом пытаюсь его сломать. Сайты, платформы и боты, которыми каждый день пользуются настоящие бизнесы и школы.',
      pillars: [
        { k: 'Дизайн', t: 'Макеты, типографика и анимация, продуманные, а не шаблонные. Сначала рисую, потом пишу код.' },
        { k: 'Код', t: 'Full-stack на TypeScript: Next.js, React, Supabase и PostgreSQL. С тестами и в продакшене.' },
        { k: 'Безопасность', t: 'Row-level security, строгие заголовки и тесты прав доступа. Думаю как тот, кто пытается взломать.' },
      ],
      numbers: [
        { n: '3', l: 'Работающих продукта' },
        { n: '137', l: 'Тестов прав доступа в одной платформе' },
        { n: '5', l: 'Ролей сотрудников в одной админке' },
        { n: '3', l: 'Языка' },
      ],
      toolkit: 'Инструменты',
      process: 'Как я работаю',
      steps: [
        { t: 'Изучение', d: 'Понять задачу и для кого она.' },
        { t: 'Дизайн', d: 'Спланировать опыт и интерфейс.' },
        { t: 'Разработка', d: 'Превратить план в работающий продукт.' },
        { t: 'Взлом', d: 'Проверить, атаковать и исправить раньше других.' },
        { t: 'Запуск', d: 'Выпустить и продолжать улучшать.' },
      ],
    },
    playground: { label: 'Эксперименты', title: 'Небольшие эксперименты' },
    contact: {
      label: 'Контакты',
      title: 'Напишите салам.',
      sub: 'Проект, сотрудничество или просто интересная идея. Я читаю каждое сообщение.',
      name: 'Имя',
      email: 'Email',
      message: 'Сообщение',
      send: 'Отправить',
      sending: 'Отправка…',
      sent: 'Спасибо. Скоро отвечу.',
      failed: 'Что-то пошло не так. Попробуйте ещё раз или напишите в GitHub.',
      offline: 'Форма пока не подключена. Пожалуйста, используйте ссылки.',
      errName: 'Введите имя.',
      errEmail: 'Введите корректный email.',
      errMessage: 'Напишите хотя бы 10 символов.',
      credits: 'Спроектировано и написано вручную в Ташкенте',
      fonts: 'Шрифты: Instrument Serif, Inter Tight, JetBrains Mono',
    },
  },
}

export type Dict = (typeof dict)['en']

const KEY = 'jj-lang'
function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(KEY) as Lang | null
    if (saved && LANGS.includes(saved)) return saved
  } catch {
    /* storage blocked */
  }
  const nav = (typeof navigator !== 'undefined' ? navigator.language : 'en').slice(0, 2)
  return nav === 'uz' || nav === 'ru' ? nav : 'en'
}

const Ctx = createContext<{ lang: Lang; t: Dict; setLang: (l: Lang) => void }>({
  lang: 'en',
  t: dict.en,
  setLang: () => {},
})

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem(KEY, lang)
    } catch {
      /* storage blocked */
    }
  }, [lang])
  return <Ctx.Provider value={{ lang, t: dict[lang] as Dict, setLang: setLangState }}>{children}</Ctx.Provider>
}

export const useI18n = () => useContext(Ctx)
