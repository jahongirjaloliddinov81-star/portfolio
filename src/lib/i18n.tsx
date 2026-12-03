import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

/** Site languages. English is the default; the choice is remembered on this device. */
export type Lang = 'en' | 'uz' | 'ru'
export const LANGS: Lang[] = ['en', 'uz', 'ru']

const dict = {
  en: {
    skip: 'Skip to work',
    cards: {
      hi: 'Come say hi',
      line: 'Drop me a line',
      code: 'Code I put out there',
      social: 'Work & life updates lately',
      where: 'Where I am',
      whereV: 'Tashkent, Uzbekistan · UTC+5',
      close: 'Close',
      head: 'Ever wondered what’s going on inside my head?',
      prev: 'Previous',
      next: 'Next',
      soon: 'Coming soon',
    },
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
    sound: 'Sound',
    on: 'On',
    off: 'Off',
    skipIntro: 'Skip intro',
    credits: {
      open: 'Credits',
      title: 'Credits',
      rows: [
        ['Design & development', 'Jahongir Jaloliddinov'],
        ['Character', 'Original, animated in code'],
        ['Type', 'Inter, Oranienbaum, JetBrains Mono'],
        ['Built with', 'React, TypeScript, GSAP, Lenis, Vite'],
        ['Hosting', 'Vercel'],
      ],
    },
    caseStudy: {
      back: 'All work',
      about: 'About',
      role: 'Role',
      launch: 'Launch',
      stack: 'Stack',
      status: 'Status',
      visit: 'Visit site',
      features: 'What it does',
      next: 'Next project',
      screens: 'screens',
      items: 'items',
    },
    hero: {
      facts: [
        'Designer who codes',
        'Coder who designs',
        'Breaks his own apps on purpose',
        '9th grade, Al-Khwarizmi school',
        'Top 3 in maths, top 5 in physics',
        'Class leads the Zakovat league',
        'Good at football',
        'Tashkent based',
      ],
      and: 'and',
      statement:
        'Building digital products with clarity, craft and a hacker’s curiosity, for businesses and schools in Uzbekistan and beyond.',
      cols: { certs: 'Certificates', projects: 'Projects', capabilities: 'Capabilities', trusted: 'Trusted by' },
      certsEmpty: 'New certificates are being added.',
      capabilities: [
        'Art direction',
        'Website design',
        'Full-stack development',
        'Telegram bots & Mini Apps',
        'Database security (RLS)',
        'Motion & interaction',
        'User experience',
      ],
      hint: 'Hover the head, then click it',
    },
    play: {
      desc: 'A space for everything in between: screens, details, certificates and photos. Some became real products, some are part of the process.',
      open: 'Open',
    },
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
        about:
          'Soliha Cooking is a cake shop, bakery and café. Behind the website runs the whole business: online orders, custom cake requests, table reservations, accounts and separate workspaces for the admin team, the kitchen and couriers.',
      },
      'spetion-school': {
        kind: 'School platform',
        role: 'Design & full-stack',
        blurb: 'A school website and management platform for students, teachers, parents and staff.',
        about:
          'Spetion Private School needed one place for the whole school day: a public website plus a secure portal where students, teachers, parents, the director and administrators each get their own tools.',
      },
      'medora-ai': {
        kind: 'AI health companion',
        role: 'Design & full-stack',
        blurb: 'An AI health companion that helps people understand their symptoms and know when to see a doctor.',
        about:
          'Medora AI lets people point to where it hurts on a 3D body, answer a few questions and get a careful summary of next steps. It also keeps a health journal, official medicine information, nearby care and family profiles. It never diagnoses, and emergency warning signs are checked before any AI answer.',
      },
      'atmosphere': {
        kind: 'Living 3D Earth',
        role: 'Design & full-stack',
        blurb: 'A living 3D Earth with real weather, ocean, earthquake, climate and space data.',
        about:
          'Atmosphere puts the whole planet in the browser. Turn the globe, click any point and see its weather, sea, climate and natural events, or move through time. The data comes from 35 real datasets by providers such as NOAA, NASA and USGS, and values show their source and age.',
      },
      'soliha-telegram': {
        kind: 'Telegram bot & Mini App',
        role: 'Bot & backend',
        blurb: 'Lets customers order from Soliha Cooking without leaving Telegram.',
        about:
          'Customers in Uzbekistan already live in Telegram, so the shop meets them there: menu, custom cake orders, order tracking and the full shop as a Mini App, signed in automatically.',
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
        { n: '5', l: 'Products live' },
        { n: '137', l: 'Permission tests on one platform' },
        { n: '88%', l: 'Economics Olympiad, school round' },
        { n: '3', l: 'Languages shipped' },
      ],
      life: {
        label: 'Beyond the screen',
        title: 'Student, olympiad competitor and footballer.',
        cards: [
          { k: 'School', h: 'Al-Khwarizmi Specialized School', t: 'I am in the 9th grade at Al-Khwarizmi Specialized School in Tashkent, and I build websites alongside my studies.' },
          { k: 'Olympiads', h: 'Maths, physics, economics', t: 'Top 3 in maths and top 5 in physics olympiads. In economics: 22 / 25 (88%) in the school round of the 2025–2026 Uzbek Economics Olympiad.' },
          { k: 'Zakovat', h: 'Intellectual game league', t: 'My class leads the Zakovat intellectual game league: 1st place in April 2026, plus a Best Award and a diploma along the way.' },
          { k: 'Football', h: 'On the pitch', t: 'Away from the keyboard I play football, and I am good at it. Teamwork on the pitch is teamwork in code.' },
        ],
        all: 'See all',
      },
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
      fonts: 'Type: Inter, Oranienbaum, JetBrains Mono',
    },
  },
  uz: {
    skip: 'Ishlarga o‘tish',
    cards: {
      hi: 'Salom bering',
      line: 'Menga yozing',
      code: 'Ochiq kodlarim',
      social: 'Ish va hayotdan yangiliklar',
      where: 'Qayerdaman',
      whereV: 'Toshkent, O‘zbekiston · UTC+5',
      close: 'Yopish',
      head: 'Boshimda nimalar borligini bilmoqchimisiz?',
      prev: 'Oldingi',
      next: 'Keyingi',
      soon: 'Tez orada',
    },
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
    sound: 'Ovoz',
    on: 'Yoq',
    off: 'O‘ch',
    skipIntro: 'O‘tkazib yuborish',
    credits: {
      open: 'Mualliflar',
      title: 'Mualliflar',
      rows: [
        ['Dizayn va dasturlash', 'Jahongir Jaloliddinov'],
        ['Personaj', 'Original, kod bilan jonlantirilgan'],
        ['Shriftlar', 'Inter, Oranienbaum, JetBrains Mono'],
        ['Texnologiyalar', 'React, TypeScript, GSAP, Lenis, Vite'],
        ['Xosting', 'Vercel'],
      ],
    },
    caseStudy: {
      back: 'Barcha ishlar',
      about: 'Loyiha haqida',
      role: 'Rol',
      launch: 'Ishga tushgan',
      stack: 'Texnologiyalar',
      status: 'Holat',
      visit: 'Saytga o‘tish',
      features: 'Nimalar qila oladi',
      next: 'Keyingi loyiha',
      screens: 'ekran',
      items: 'ta',
    },
    hero: {
      facts: [
        'Kod yozadigan dizayner',
        'Dizayn qiladigan dasturchi',
        'O‘z ilovalarini ataylab buzadi',
        'Al-Xorazmiy maktabi, 9-sinf',
        'Matematikada top 3, fizikada top 5',
        'Sinfimiz Zakovat ligasida yetakchi',
        'Futbolni yaxshi o‘ynaydi',
        'Toshkentda yashaydi',
      ],
      and: 'va',
      statement:
        'O‘zbekiston va undan tashqaridagi biznes va maktablar uchun aniqlik, mahorat va xakerona qiziqish bilan raqamli mahsulotlar yarataman.',
      cols: { certs: 'Sertifikatlar', projects: 'Loyihalar', capabilities: 'Imkoniyatlar', trusted: 'Ishonch bildirganlar' },
      certsEmpty: 'Yangi sertifikatlar qo‘shilmoqda.',
      capabilities: [
        'Art-direksiya',
        'Veb-sayt dizayni',
        'Full-stack dasturlash',
        'Telegram botlar va Mini App',
        'Ma’lumotlar bazasi xavfsizligi (RLS)',
        'Animatsiya va interaktivlik',
        'Foydalanuvchi tajribasi',
      ],
      hint: 'Boshga olib boring va bosing',
    },
    play: {
      desc: 'Oradagi hamma narsa uchun joy: ekranlar, detallar, sertifikatlar va suratlar. Ba’zilari haqiqiy mahsulotga aylangan, ba’zilari jarayonning bir qismi.',
      open: 'Ochish',
    },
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
        about:
          'Soliha Cooking — tort do‘koni, nonvoyxona va kafe. Sayt ortida butun biznes ishlaydi: onlayn buyurtmalar, maxsus tort so‘rovlari, stol band qilish, akkauntlar hamda admin, oshxona va kuryerlar uchun alohida ish joylari.',
      },
      'spetion-school': {
        kind: 'Maktab platformasi',
        role: 'Dizayn va full-stack',
        blurb: 'O‘quvchilar, o‘qituvchilar, ota-onalar va xodimlar uchun maktab sayti va boshqaruv platformasi.',
        about:
          'Spetion xususiy maktabiga butun o‘quv kuni uchun yagona joy kerak edi: ochiq sayt va o‘quvchilar, o‘qituvchilar, ota-onalar, direktor va administratorlar uchun himoyalangan portal.',
      },
      'medora-ai': {
        kind: 'AI sog‘liq yordamchisi',
        role: 'Dizayn va full-stack',
        blurb: 'Simptomlarni tushunishga va qachon shifokorga borish kerakligini bilishga yordam beradigan AI sog‘liq yordamchisi.',
        about:
          'Medora AI’da foydalanuvchi 3D tanada og‘riyotgan joyni ko‘rsatadi, bir nechta savolga javob beradi va keyingi qadamlar haqida ehtiyotkor xulosa oladi. Unda sog‘liq kundaligi, rasmiy dori ma’lumotlari, yaqin atrofdagi shifoxonalar va oila profillari ham bor. U tashxis qo‘ymaydi, xavfli belgilar esa har qanday AI javobidan oldin tekshiriladi.',
      },
      'atmosphere': {
        kind: 'Jonli 3D Yer',
        role: 'Dizayn va full-stack',
        blurb: 'Haqiqiy ob-havo, okean, zilzila, iqlim va kosmos ma’lumotlari bilan jonli 3D Yer.',
        about:
          'Atmosphere butun sayyorani brauzerga olib kiradi. Globusni aylantiring, istalgan nuqtani bosing va uning ob-havosi, dengizi, iqlimi va tabiiy hodisalarini ko‘ring yoki vaqt bo‘ylab harakatlaning. Ma’lumotlar NOAA, NASA va USGS kabi manbalarning 35 ta haqiqiy to‘plamidan olinadi, qiymatlar manbasi va yangiligi bilan ko‘rsatiladi.',
      },
      'soliha-telegram': {
        kind: 'Telegram bot va Mini App',
        role: 'Bot va backend',
        blurb: 'Mijozlar Telegramdan chiqmasdan Soliha Cooking’dan buyurtma beradi.',
        about:
          'O‘zbekistondagi mijozlar allaqachon Telegramda, shuning uchun do‘kon ularni o‘sha yerda kutib oladi: menyu, maxsus tort buyurtmasi, buyurtmani kuzatish va avtomatik kirish bilan to‘liq Mini App.',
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
        { n: '5', l: 'Ishlayotgan mahsulot' },
        { n: '137', l: 'Bitta platformadagi ruxsat testlari' },
        { n: '88%', l: 'Iqtisodiyot olimpiadasi, maktab bosqichi' },
        { n: '3', l: 'Til' },
      ],
      life: {
        label: 'Ekrandan tashqarida',
        title: 'O‘quvchi, olimpiadachi va futbolchi.',
        cards: [
          { k: 'Maktab', h: 'Al-Xorazmiy nomidagi ixtisoslashtirilgan maktab', t: 'Toshkentdagi Al-Xorazmiy nomidagi ixtisoslashtirilgan maktabning 9-sinfida o‘qiyman va o‘qish bilan birga saytlar yarataman.' },
          { k: 'Olimpiadalar', h: 'Matematika, fizika, iqtisod', t: 'Matematika olimpiadalarida top 3, fizikada top 5. Iqtisodda: 2025–2026 O‘zbekiston iqtisodiyot olimpiadasi maktab bosqichida 22 / 25 (88%).' },
          { k: 'Zakovat', h: 'Intellektual o‘yin ligasi', t: 'Sinfimiz Zakovat intellektual o‘yin ligasida yetakchi: 2026-yil aprelda 1-o‘rin, shuningdek “Best Award” va diplom.' },
          { k: 'Futbol', h: 'Maydonda', t: 'Klaviaturadan uzoqda futbol o‘ynayman va buni yaxshi uddalayman. Maydondagi jamoaviy ish koddagi jamoaviy ish bilan bir xil.' },
        ],
        all: 'Hammasini ko‘rish',
      },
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
      fonts: 'Shriftlar: Inter, Oranienbaum, JetBrains Mono',
    },
  },
  ru: {
    skip: 'К работам',
    cards: {
      hi: 'Напишите привет',
      line: 'Напишите мне',
      code: 'Мой открытый код',
      social: 'Новости о работе и жизни',
      where: 'Где я',
      whereV: 'Ташкент, Узбекистан · UTC+5',
      close: 'Закрыть',
      head: 'Интересно, что происходит у меня в голове?',
      prev: 'Назад',
      next: 'Вперёд',
      soon: 'Скоро',
    },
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
    sound: 'Звук',
    on: 'Вкл',
    off: 'Выкл',
    skipIntro: 'Пропустить',
    credits: {
      open: 'Авторы',
      title: 'Авторы',
      rows: [
        ['Дизайн и разработка', 'Джахонгир Жалолиддинов'],
        ['Персонаж', 'Оригинальный, анимирован кодом'],
        ['Шрифты', 'Inter, Oranienbaum, JetBrains Mono'],
        ['Технологии', 'React, TypeScript, GSAP, Lenis, Vite'],
        ['Хостинг', 'Vercel'],
      ],
    },
    caseStudy: {
      back: 'Все работы',
      about: 'О проекте',
      role: 'Роль',
      launch: 'Запуск',
      stack: 'Стек',
      status: 'Статус',
      visit: 'Открыть сайт',
      features: 'Что умеет',
      next: 'Следующий проект',
      screens: 'экранов',
      items: 'шт.',
    },
    hero: {
      facts: [
        'Дизайнер, который пишет код',
        'Разработчик, который рисует',
        'Нарочно ломает свои приложения',
        '9 класс, школа аль-Хорезми',
        'Топ-3 по математике, топ-5 по физике',
        'Класс лидирует в лиге «Заковат»',
        'Хорошо играет в футбол',
        'Живёт в Ташкенте',
      ],
      and: 'и',
      statement:
        'Создаю цифровые продукты с ясностью, вниманием к деталям и хакерским любопытством для бизнеса и школ в Узбекистане и за его пределами.',
      cols: { certs: 'Сертификаты', projects: 'Проекты', capabilities: 'Навыки', trusted: 'Мне доверяют' },
      certsEmpty: 'Новые сертификаты скоро появятся.',
      capabilities: [
        'Арт-дирекшн',
        'Дизайн сайтов',
        'Full-stack разработка',
        'Telegram-боты и Mini App',
        'Безопасность баз данных (RLS)',
        'Анимация и интерактив',
        'Пользовательский опыт',
      ],
      hint: 'Наведите на голову и нажмите',
    },
    play: {
      desc: 'Место для всего, что между: экраны, детали, сертификаты и фото. Что-то стало настоящим продуктом, что-то осталось частью процесса.',
      open: 'Открыть',
    },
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
        about:
          'Soliha Cooking — кондитерская, пекарня и кафе. За сайтом работает весь бизнес: онлайн-заказы, заявки на торты на заказ, бронь столов, аккаунты и отдельные рабочие места для админов, кухни и курьеров.',
      },
      'spetion-school': {
        kind: 'Школьная платформа',
        role: 'Дизайн и full-stack',
        blurb: 'Сайт школы и платформа управления для учеников, учителей, родителей и сотрудников.',
        about:
          'Частной школе Spetion нужно было одно место для всего учебного дня: публичный сайт и защищённый портал, где у учеников, учителей, родителей, директора и администраторов свои инструменты.',
      },
      'medora-ai': {
        kind: 'AI-помощник по здоровью',
        role: 'Дизайн и full-stack',
        blurb: 'AI-помощник, который помогает понять симптомы и вовремя обратиться к врачу.',
        about:
          'В Medora AI можно показать на 3D-модели тела, где болит, ответить на несколько вопросов и получить осторожное резюме следующих шагов. Также есть дневник здоровья, официальная информация о лекарствах, ближайшие клиники и семейные профили. Приложение не ставит диагнозы, а тревожные признаки проверяются до любого ответа AI.',
      },
      'atmosphere': {
        kind: 'Живая 3D-Земля',
        role: 'Дизайн и full-stack',
        blurb: 'Живая 3D-Земля с реальными данными о погоде, океане, землетрясениях, климате и космосе.',
        about:
          'Atmosphere помещает всю планету в браузер. Вращайте глобус, нажмите на любую точку и узнайте её погоду, море, климат и природные события или перемещайтесь во времени. Данные берутся из 35 реальных наборов от NOAA, NASA, USGS и других источников, а у значений указаны источник и давность.',
      },
      'soliha-telegram': {
        kind: 'Telegram-бот и Mini App',
        role: 'Бот и бэкенд',
        blurb: 'Заказ в Soliha Cooking, не выходя из Telegram.',
        about:
          'Клиенты в Узбекистане уже живут в Telegram, поэтому магазин встречает их там: меню, заказ тортов, отслеживание заказов и весь магазин как Mini App с автоматическим входом.',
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
        { n: '5', l: 'Работающих продуктов' },
        { n: '137', l: 'Тестов прав доступа в одной платформе' },
        { n: '88%', l: 'Олимпиада по экономике, школьный этап' },
        { n: '3', l: 'Языка' },
      ],
      life: {
        label: 'За пределами экрана',
        title: 'Ученик, олимпиадник и футболист.',
        cards: [
          { k: 'Школа', h: 'Специализированная школа имени аль-Хорезми', t: 'Учусь в 9 классе специализированной школы имени аль-Хорезми в Ташкенте и параллельно делаю сайты.' },
          { k: 'Олимпиады', h: 'Математика, физика, экономика', t: 'Топ-3 на олимпиадах по математике и топ-5 по физике. По экономике: 22 / 25 (88%) в школьном этапе Узбекской олимпиады 2025–2026.' },
          { k: 'Заковат', h: 'Интеллектуальная лига', t: 'Мой класс лидирует в интеллектуальной лиге «Заковат»: 1 место в апреле 2026, а также Best Award и диплом.' },
          { k: 'Футбол', h: 'На поле', t: 'Вдали от клавиатуры играю в футбол, и играю хорошо. Командная игра на поле — та же командная работа в коде.' },
        ],
        all: 'Смотреть все',
      },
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
      fonts: 'Шрифты: Inter, Oranienbaum, JetBrains Mono',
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
