/**
 * Projects shown on the orbit globe and in the project detail view.
 * To add a project: copy one object, change the values, and add images to /public/projects.
 * Only list features and technologies that are really implemented.
 */
export type ProjectCategory =
  | 'WEB DEVELOPMENT'
  | 'FULL-STACK DEVELOPMENT'
  | 'DIGITAL PRODUCTS'
  | 'EXPERIMENTS'

export type ProjectStatus = 'Live' | 'In development' | 'Concept' | 'Archived'

export interface ProjectImage {
  src: string
  alt: string
  /** Short label shown on the globe card. */
  label: string
}

export interface Project {
  id: string
  index: string
  title: string
  categories: ProjectCategory[]
  year: string
  status: ProjectStatus
  featured: boolean
  accent: string
  shortDescription: string
  longDescription: string[]
  concept: string
  design: string
  development: string
  /** Short highlights for cards. */
  features: string[]
  /** Complete feature list, grouped by area. */
  featureGroups: { title: string; items: string[] }[]
  technologies: string[]
  url: string
  urlLabel: string
  liveLabel: string
  /** True once the live site allows being shown inside this portfolio (frame-ancestors). */
  embeddable: boolean
  githubUrl: string // empty = hidden (the repositories are private)
  preview: ProjectImage
  gallery: ProjectImage[]
}

export const projects: Project[] = [
  {
    id: 'soliha-cooking',
    index: '01',
    title: 'Soliha Cooking',
    categories: ['FULL-STACK DEVELOPMENT', 'WEB DEVELOPMENT', 'DIGITAL PRODUCTS'],
    year: '2026',
    status: 'Live',
    featured: true,
    accent: '#d9b77c',
    shortDescription: 'A cake, bakery and café brand turned into a complete online business platform.',
    longDescription: [
      'Soliha Cooking is a cake shop, bakery and café. The website is the public face of the brand, and behind it runs the whole business: online orders, custom cake requests, table reservations, customer accounts and separate workspaces for the admin team, the kitchen and couriers.',
      'The site is in Uzbek and Russian, works on phones first, and can be installed like an app.',
    ],
    concept:
      'Give a local food brand the same digital tools as a large chain, while keeping it simple enough for the owner and staff to run every day.',
    design:
      'A warm, premium look built around the brand’s gold logo, large serif headlines and real product photography, so the cakes stay the hero.',
    development:
      'Next.js and TypeScript on the front, Supabase (PostgreSQL, Auth, Storage, Realtime) behind it with row-level security on every table, and a Telegram bot for staff notifications. Covered by database and unit tests.',
    features: [
      'Online catalogue with filters and product pages',
      'Cart and 5-step checkout with order tracking',
      'Custom cake requests with photo uploads and quotes',
      'Table reservations with double-booking protection',
      'Customer accounts: orders, addresses, favourites, reviews',
      'Admin dashboard with revenue charts, products, staff and settings',
      'Real-time kitchen board with sound alerts and courier screen',
      'Telegram notifications with order status buttons',
      'Uzbek and Russian, installable as an app',
    ],
    featureGroups: [
      { title: 'Website & online shop', items: [
        'Homepage with promo carousel, category tiles, new and popular shelves, reviews and location',
        'Catalogue with category sidebar, filters and search; product pages with variants and allergens',
        'Cart and 5-step checkout with promo codes, prices always calculated on the server',
        'Order tracking page with a status timeline',
        'Café menu, gallery, about, news & deals, locations with map, FAQ and contact',
        'Catering request form and careers page with job applications',
        'Uzbek and Russian, SEO (sitemap, structured data), installable as an app',
      ] },
      { title: 'Custom cakes, tables & reviews', items: [
        'Custom cake requests with private photo uploads, quotes and accept / reject',
        'Table reservations with double-booking protection',
        'Customer reviews with moderation',
      ] },
      { title: 'Customer accounts', items: [
        'Sign-in with phone + Telegram code or Google, no passwords',
        'Profile with @username and birthday, saved addresses',
        'Order history with reorder, favourites, reviews and notifications',
        'Loyalty programme with points (ready, switched off until the owner enables it)',
      ] },
      { title: 'Admin dashboard', items: [
        'KPIs, daily and monthly revenue charts, best sellers, revenue by category',
        'Orders: filters, live new-order highlight, statuses, cancel reasons, courier, notes, 80 mm receipt printing',
        'Products with photos and variants, categories, discounts, banners, gallery, news, branches, vacancies, FAQ',
        'Custom cake quotes, reservations, customers, delivery zones and fees, site texts and settings',
        'Staff accounts with roles: super admin, admin, order manager, kitchen, courier',
        'Live notification centre with sound, marketing broadcasts and an audit log',
      ] },
      { title: 'Kitchen & couriers', items: [
        'Real-time kitchen board with sound alerts, urgent and overdue markers',
        'Courier screen with call and map buttons and delivery statuses',
      ] },
      { title: 'Telegram bot & Mini App', items: [
        'Bot in Uzbek and Russian: menu, my orders, promotions, profile and contacts',
        'Mini App that opens the real website already signed in',
        'Order a custom cake step by step inside the chat, with photos',
        'Staff alerts with Confirm / Preparing / Ready buttons, checked against the sender’s role',
        'Kitchen tickets without personal data, courier delivery cards, automatic customer status messages',
      ] },
      { title: 'Security & quality', items: [
        'Row-level security on every table and a role permission matrix',
        'Notification outbox with retries, rate limiting and security headers',
        'Database, unit and Telegram integration tests',
      ] },
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Supabase', 'PostgreSQL', 'next-intl', 'Telegram Bot API', 'Vitest', 'Vercel'],
    url: 'https://www.solihacooking.uz',
    urlLabel: 'solihacooking.uz',
    liveLabel: 'Live website',
    embeddable: true,
    githubUrl: '',
    preview: { src: '/projects/soliha-home.jpg', alt: 'Soliha Cooking homepage with a tiered cake', label: 'Home' },
    gallery: [
      { src: '/projects/soliha-home.jpg', alt: 'Soliha Cooking homepage hero', label: 'Home' },
      { src: '/projects/soliha-home-2.jpg', alt: 'Soliha Cooking new products shelf', label: 'New products' },
      { src: '/projects/soliha-menu.jpg', alt: 'Soliha Cooking menu with category filters', label: 'Menu' },
      { src: '/projects/soliha-menu-2.jpg', alt: 'Soliha Cooking product catalogue', label: 'Catalogue' },
      { src: '/projects/soliha-custom-cake.jpg', alt: 'Soliha Cooking custom cake request page', label: 'Custom cake' },
      { src: '/projects/soliha-reservation.jpg', alt: 'Soliha Cooking table reservation form', label: 'Reservations' },
      { src: '/projects/soliha-cafe-menu.jpg', alt: 'Soliha Cooking café menu', label: 'Café menu' },
      { src: '/projects/soliha-home-3.jpg', alt: 'Soliha Cooking best sellers section', label: 'Best sellers' },
      { src: '/projects/soliha-home-4.jpg', alt: 'Soliha Cooking product cards', label: 'Products' },
      { src: '/projects/soliha-home-5.jpg', alt: 'Soliha Cooking Telegram ordering promo with QR code', label: 'Telegram' },
      { src: '/projects/soliha-about.jpg', alt: 'Soliha Cooking about page', label: 'About' },
      { src: '/projects/soliha-news.jpg', alt: 'Soliha Cooking news and deals page', label: 'News & deals' },
      { src: '/projects/soliha-locations.jpg', alt: 'Soliha Cooking locations page with map', label: 'Locations' },
      { src: '/projects/soliha-catering.jpg', alt: 'Soliha Cooking catering request page', label: 'Catering' },
      { src: '/projects/soliha-careers.jpg', alt: 'Soliha Cooking careers page', label: 'Careers' },
      { src: '/projects/soliha-faq.jpg', alt: 'Soliha Cooking FAQ page', label: 'FAQ' },
      { src: '/projects/soliha-contact.jpg', alt: 'Soliha Cooking contact page', label: 'Contact' },
      { src: '/projects/soliha-login.jpg', alt: 'Soliha Cooking sign-in page', label: 'Sign in' },
    ],
  },
  {
    id: 'spetion-school',
    index: '02',
    title: 'Spetion School',
    categories: ['FULL-STACK DEVELOPMENT', 'DIGITAL PRODUCTS'],
    year: '2026',
    status: 'Live',
    featured: true,
    accent: '#ff3b55',
    shortDescription: 'A school website and management platform for students, teachers, parents and staff.',
    longDescription: [
      'Spetion Private School needed one place for the whole school day. The platform combines a public website with a secure portal where students, teachers, parents, the director and administrators each get their own tools.',
      'It runs in English, Uzbek and Russian, works offline as an installable app, and every permission is checked inside the database.',
    ],
    concept:
      'One digital ecosystem for the whole school: journal, timetable, homework, exams, messages and reports, with each role seeing only what it should.',
    design:
      'A dark, confident interface with a single red accent taken from the school logo, large clear headlines and dashboards designed to be read at a glance.',
    development:
      'Next.js and TypeScript with Supabase (PostgreSQL with row-level security, Auth, Storage, Realtime). Backed by 137 database permission tests, unit tests and Playwright browser and accessibility tests.',
    features: [
      'Public school website with news, events, gallery and library',
      'Electronic journal, timetable, attendance and homework',
      'Online exams with timer, autosave and automatic marking',
      'Exam builder with 8 question types',
      'Gradebook with Excel export and class rankings',
      'Messaging between parents, teachers and students',
      'Digital whiteboard with version history',
      'AI study assistant',
      'Director and admin dashboards, audit log, timetable editor',
      'English, Uzbek and Russian, installable and offline-ready',
    ],
    featureGroups: [
      { title: 'Public website', items: [
        'Hero, editable about, education, teachers, news, events, gallery and library',
        'Contact form, mobile menu, English / Uzbek / Russian',
      ] },
      { title: 'Students', items: [
        'Dashboard with a live lesson clock (Tashkent time), marks, class position, attendance, homework, exams and goals',
        'Electronic journal with charts, timetable and homework submission',
        'Online exams with timer and autosave',
        'Messages to their own teachers and an AI study assistant',
        'Help Centre with a confidential safeguarding route, consultation booking and study planner',
        'Achievements, study notes with formulas, library, shared whiteboards and a printable report',
      ] },
      { title: 'Teachers', items: [
        'Spreadsheet gradebook with Excel export, attendance and homework',
        'Exam builder: 8 question types, automatic marking, results to the journal, PDF mock exams',
        'Study-note editor and digital whiteboard with version history',
        'Messages with parents, library uploads, achievements, consultation hours and class announcements',
      ] },
      { title: 'Parents', items: [
        'Everything for each linked child',
        'Messages with teachers and meeting invitations with replies',
      ] },
      { title: 'Director', items: [
        'School overview, class performance and rankings with Excel export',
        'Study-note review and publishing, announcements, events and parent meetings',
        'Projects, documents, Help Centre and safeguarding review (every review audited)',
      ] },
      { title: 'Administrator', items: [
        'Accounts and school setup: years, terms, subjects, classes, supervisors, bell times, ranking settings',
        'Timetable editor with clash check',
        'Permissions, website content and news, audit log and health checks',
      ] },
      { title: 'For everyone', items: [
        'Notifications with deep links and a month / week / day calendar',
        'Announcements, FAQ, lost & found, search and personal settings saved to the account',
        'Installable app that works offline',
      ] },
      { title: 'Security & quality', items: [
        'Every permission checked inside the database (row-level security)',
        '137 database permission tests, unit tests, Playwright browser and accessibility tests',
      ] },
    ],
    technologies: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Supabase', 'PostgreSQL', 'next-intl', 'Recharts', 'Zod', 'Playwright', 'Vitest', 'Claude API', 'Vercel'],
    url: 'https://spetion-school.vercel.app',
    urlLabel: 'spetion-school.vercel.app',
    liveLabel: 'Live project',
    embeddable: true,
    githubUrl: '',
    preview: { src: '/projects/spetion-home.jpg', alt: 'Spetion School homepage: Education Without Limits', label: 'Home' },
    gallery: [
      { src: '/projects/spetion-home.jpg', alt: 'Spetion School homepage hero', label: 'Home' },
      { src: '/projects/spetion-home-3.jpg', alt: 'Spetion School digital ecosystem section', label: 'Platform' },
      { src: '/projects/spetion-about.jpg', alt: 'Spetion School about section', label: 'About' },
      { src: '/projects/spetion-support.jpg', alt: 'Spetion School student support section', label: 'Support' },
      { src: '/projects/spetion-ecosystem.jpg', alt: 'Spetion School electronic journal and digital tools', label: 'Digital learning' },
      { src: '/projects/spetion-news.jpg', alt: 'Spetion School news and achievements', label: 'News' },
      { src: '/projects/spetion-contact.jpg', alt: 'Spetion School contact section', label: 'Contact' },
      { src: '/projects/spetion-login.jpg', alt: 'Spetion School portal sign-in', label: 'Portal' },
      { src: '/projects/spetion-mobile.jpg', alt: 'Spetion School site on a phone', label: 'Mobile' },
      { src: '/projects/spetion-mobile-login.jpg', alt: 'Spetion School portal sign-in on a phone', label: 'Mobile portal' },
    ],
  },
  {
    id: 'medora-ai',
    index: '03',
    title: 'Medora AI',
    categories: ['FULL-STACK DEVELOPMENT', 'DIGITAL PRODUCTS'],
    year: '2026',
    status: 'Live',
    featured: true,
    accent: '#4fd8e8',
    shortDescription: 'An AI health companion that helps people understand their symptoms, track their health and know when to see a doctor.',
    longDescription: [
      'Medora AI is a calm, clear companion for everyday health questions. People point to where it hurts on an interactive 3D body, answer a few relevant questions and get a careful summary of possible next steps. They can also keep a health journal, look up official medicine information, find nearby care and look after their family’s records.',
      'Medora is not a doctor and says so. It never diagnoses, prescribes or suggests doses, and a rule-based safety check looks for emergency warning signs before any AI answer is shown.',
    ],
    concept:
      'Help people arrive at the doctor better prepared: describe what they feel, see how it changes over time, and recognise when it is time to get professional help.',
    design:
      'A quiet, dark interface with a single cyan accent, a realistic 3D anatomy model as the centrepiece and large, touch-friendly controls. Charts describe trends in neutral words, never as a diagnosis.',
    development:
      'Next.js and TypeScript with a Three.js anatomy explorer, the Claude API behind a server-only AI layer with Zod-validated answers and an unsafe-content filter, and a medical safety engine made of pure, unit-tested rules. Supabase with row-level security for accounts, and a demo mode that keeps sample data only in the browser.',
    features: [
      'Interactive 3D body explorer: body, muscles, skeleton and organs',
      'Symptom assessment with follow-up questions and a clear next step',
      'AI health assistant with a cautious, structured summary',
      'Emergency warning signs checked before any AI answer',
      'Health journal with temperature, pain, sleep and mood trends',
      'Medicine explorer with official label information and sources',
      'Nearby hospitals, clinics and pharmacies on a map',
      'Family profiles, doctor reports, wellness tracking and health guides',
      'Uzbek, English and Russian, with a demo mode that needs no account',
    ],
    featureGroups: [
      { title: 'Symptoms & AI assistant', items: [
        'Interactive 3D anatomy model with front, back and side views and body, muscle, skeleton and organ layers',
        '70+ selectable body regions, also available as an accessible list for keyboard and screen readers',
        'Step-by-step assessment: body areas, symptoms, description, details, questions and result',
        'AI health assistant that asks only relevant follow-up questions and keeps a consultation history',
        'Summaries that separate what you said from possibilities and unknowns, always labelled as AI',
      ] },
      { title: 'Safety first', items: [
        'Emergency warning signs checked by independent rules before any AI, in Uzbek, English and Russian',
        'Extra rules for children when the active profile is a child',
        'Green, yellow and red risk levels; when unsure it escalates to "see a professional"',
        'Emergency screen with the local ambulance number, an emergency summary and what to do while you wait',
        'AI answers filtered for doses, prescriptions and certainty claims; unsafe answers are replaced, not shown',
      ] },
      { title: 'My health', items: [
        'Health journal with timeline, calendar and trends for temperature, pain, sleep and mood',
        'Symptom and medication history with reminders exactly as the clinician prescribed',
        'Health reports to bring to an appointment, with you choosing what is included',
        'Dashboard with latest readings, temperature history and neutral insights from your own records',
      ] },
      { title: 'Medicines, care & wellness', items: [
        'Medicine explorer with official label information, sources and verification dates',
        'Checks recorded allergies and duplicate active ingredients; never decides a dose',
        'Nearby hospitals, clinics, doctors, pharmacies and dentists from OpenStreetMap',
        'Wellness tracking for water, sleep, movement, mood and habits, plus a guided breathing exercise',
        'Health education centre with short guides that list their sources',
      ] },
      { title: 'Family & privacy', items: [
        'Separate, private profiles for children and parents; records never mix',
        'Country-specific emergency numbers checked against official sources',
        'Privacy centre: see what is stored and why, export or delete at any time',
        'Demo mode with fictional sample data that stays only in the browser',
      ] },
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Three.js', 'React Three Fiber', 'Claude API', 'Supabase', 'PostgreSQL', 'Zod', 'Recharts', 'Leaflet', 'Vitest', 'Playwright', 'Vercel'],
    url: 'https://medora-ai-theta.vercel.app',
    urlLabel: 'medora-ai-theta.vercel.app',
    liveLabel: 'Live project',
    embeddable: false,
    githubUrl: '',
    preview: { src: '/projects/medora-home.jpg', alt: 'Medora AI homepage: Your health. Better understood.', label: 'Home' },
    gallery: [
      { src: '/projects/medora-home.jpg', alt: 'Medora AI homepage with a 3D anatomy model', label: 'Home' },
      { src: '/projects/medora-about.jpg', alt: 'Medora AI: a calm, clear companion for everyday health questions', label: 'About' },
      { src: '/projects/medora-dashboard.jpg', alt: 'Medora AI dashboard with temperature history and insights', label: 'Dashboard' },
      { src: '/projects/medora-symptoms.jpg', alt: 'Medora AI symptom explorer with a 3D muscle model', label: 'Symptom explorer' },
      { src: '/projects/medora-assistant.jpg', alt: 'Medora AI health assistant chat', label: 'AI assistant' },
      { src: '/projects/medora-journal.jpg', alt: 'Medora AI health journal timeline', label: 'Health journal' },
      { src: '/projects/medora-medicines.jpg', alt: 'Medora AI medicine explorer', label: 'Medicines' },
      { src: '/projects/medora-medication-safety.jpg', alt: 'Medora AI medication safety and emergency check', label: 'Safety' },
      { src: '/projects/medora-emergency.jpg', alt: 'Medora AI emergency screen with the ambulance number', label: 'Emergency' },
      { src: '/projects/medora-wellness.jpg', alt: 'Medora AI wellness tracking', label: 'Wellness' },
      { src: '/projects/medora-family.jpg', alt: 'Medora AI family profiles', label: 'Family' },
      { src: '/projects/medora-learn.jpg', alt: 'Medora AI health education guides', label: 'Learn' },
      { src: '/projects/medora-countries.jpg', alt: 'Medora AI country-specific emergency numbers', label: 'Countries' },
      { src: '/projects/medora-privacy.jpg', alt: 'Medora AI privacy centre', label: 'Privacy' },
      { src: '/projects/medora-login.jpg', alt: 'Medora AI sign-in with demo mode', label: 'Sign in' },
      { src: '/projects/medora-mobile.jpg', alt: 'Medora AI on a phone', label: 'Mobile' },
    ],
  },
  {
    id: 'atmosphere',
    index: '04',
    title: 'Atmosphere',
    categories: ['FULL-STACK DEVELOPMENT', 'WEB DEVELOPMENT', 'DIGITAL PRODUCTS'],
    year: '2026',
    status: 'Live',
    featured: true,
    accent: '#38bdf8',
    shortDescription: 'A living 3D Earth with real weather, ocean, earthquake, climate, satellite and space weather data.',
    longDescription: [
      'Atmosphere is an interactive planet in the browser. Turn the globe, click any point and see what is there: the weather and its forecast, the sea, the ground, the climate and the natural events happening nearby. Fourteen sections share one Earth, so moving between them never reloads the map.',
      'The data is real. It comes from 35 datasets by providers such as NOAA, NASA, USGS and Copernicus, and values show their source and age. If a provider does not answer, the site says so instead of guessing. It is not a warning service.',
    ],
    concept:
      'Put the whole planet in one place and stay honest about it: show measured and modelled data side by side, say where each value comes from and how old it is, and never fill a gap with invented numbers.',
    design:
      'The Earth is the interface. A dark, quiet frame keeps the globe in the centre, with sections on the left, the details of the chosen place on the right and one timeline underneath. Sky blue is the only accent, so the colours of the data stand out.',
    development:
      'Next.js and TypeScript with MapLibre GL and custom WebGL layers for weather fields, wind particles, city lights and the glow of the atmosphere. The server reads NOAA’s forecast files directly, decodes them and caches every provider with retries. Supabase with row-level security stores optional accounts. Covered by 52 unit tests, Playwright user journeys and checks against the live providers.',
    features: [
      '3D globe with real day and night, city lights, raised terrain and 3D buildings',
      'Click any point for weather, a 16-day forecast, elevation and local data',
      'Animated wind and ocean currents from real vectors',
      '23 global layers: temperature, rain, pressure, waves, sea ice, aurora and more',
      'Earthquakes, volcanoes, tectonic plates, wildfires, floods and storms',
      'Climate records, sea ice since 1978 and a projection to 2050',
      'Daily NASA satellite images with 13 products',
      'Time machine to replay past weather and look into the forecast',
      'Source and age shown for the data, with a health page for every dataset',
    ],
    featureGroups: [
      { title: 'The Earth', items: [
        '3D globe and flat map with day and night from the real position of the Sun',
        'Eight basemaps, from daily satellite to terrain, topographic and night lights',
        'Close-up photographs with their resolution and date, raised terrain at true scale',
        '3D buildings wherever OpenStreetMap has a height, roads and street names',
        'Search by keyboard for places, coordinates, volcanoes and current events',
        '242 countries and territories and 3,907 named seas, rivers, lakes, mountains, deserts and islands',
      ] },
      { title: 'Weather & atmosphere', items: [
        'Current conditions and a 16-day forecast for any point on Earth',
        'Compare four weather models, a 31-member ensemble and a second provider',
        'Past weather back to 1940',
        'Animated wind at several heights, jet stream, pressure systems, clouds, rain and ozone',
        'Air quality, plus pollen in Europe',
      ] },
      { title: 'Oceans, water & ice', items: [
        'Ocean currents, waves, swell, sea temperature and sea level',
        'Modelled river discharge, with flood and drought alerts',
        'Arctic and Antarctic sea ice since 1978, with any year to compare',
        'Snow depth and glacier outlines',
      ] },
      { title: 'Geology & disasters', items: [
        'Earthquakes soon after USGS publishes them, with filters and historical search',
        'Tectonic plate boundaries by type and a global volcano catalogue',
        'Natural events from USGS, GDACS, NASA and NOAA with severity and source links',
        'Wildfire detections from the last 24 hours',
      ] },
      { title: 'Climate, satellites & space', items: [
        'CO₂, methane, global temperature and sea level records',
        'Local climate, warming trend and climate class for any place, with a projection to 2050',
        '13 daily satellite products with date and opacity',
        'Solar wind, geomagnetic storms, flares and an aurora forecast',
      ] },
      { title: 'Time, sharing & settings', items: [
        'One timeline for every layer; each dataset moves in its own real steps',
        'Real moments to replay, such as Hurricane Ian and the 2022 European heatwave',
        'Links that reopen the same view, layers, time and place',
        'Saved places, units and time zone, with an optional account to sync them',
        'Menus in English, Uzbek and Russian, and a layout for phones',
      ] },
      { title: 'Data & quality', items: [
        'Data Center with every dataset, its licence, freshness and health',
        'Delayed data is labelled, and a provider that fails is named',
        'No keys in the way: everything can be explored without an account',
        'Unit tests, Playwright journeys and live checks against the providers',
      ] },
    ],
    technologies: ['Next.js 16', 'React 19', 'TypeScript', 'MapLibre GL', 'WebGL', 'Tailwind CSS 4', 'D3', 'Supabase', 'PostgreSQL', 'Vitest', 'Playwright', 'Vercel'],
    url: 'https://global-earth-platform.vercel.app',
    urlLabel: 'global-earth-platform.vercel.app',
    liveLabel: 'Live project',
    embeddable: false,
    githubUrl: '',
    preview: { src: '/projects/atmosphere-home.jpg', alt: 'Atmosphere: a 3D Earth half in daylight, half in night with city lights', label: 'Explore' },
    gallery: [
      { src: '/projects/atmosphere-home.jpg', alt: 'The Earth right now, with real day and night and city lights', label: 'Explore' },
      { src: '/projects/atmosphere-weather.jpg', alt: 'Current weather for a point in Uzbekistan over the global temperature layer', label: 'Weather' },
      { src: '/projects/atmosphere-atmosphere.jpg', alt: 'Surface wind on the globe, from NOAA’s GFS model', label: 'Atmosphere' },
      { src: '/projects/atmosphere-flat.jpg', alt: 'The same wind on the flat map, with animated streams', label: 'Flat map' },
      { src: '/projects/atmosphere-oceans.jpg', alt: 'Ocean currents in the North Atlantic with waves, swell and sea temperature', label: 'Oceans' },
      { src: '/projects/atmosphere-geology.jpg', alt: 'Latest earthquakes and tectonic plate boundaries', label: 'Geology' },
      { src: '/projects/atmosphere-hydrology.jpg', alt: 'Rivers and lakes with flood and drought alerts', label: 'Hydrology' },
      { src: '/projects/atmosphere-cryosphere.jpg', alt: 'Arctic and Antarctic sea ice compared with earlier years', label: 'Cryosphere' },
      { src: '/projects/atmosphere-climate.jpg', alt: 'Global temperature and CO₂ records with the sea temperature anomaly', label: 'Climate' },
      { src: '/projects/atmosphere-disasters.jpg', alt: 'Natural events and active wildfires around the world', label: 'Disasters' },
      { src: '/projects/atmosphere-satellite.jpg', alt: 'Daily NASA satellite image wrapped around the globe', label: 'Satellite' },
      { src: '/projects/atmosphere-space.jpg', alt: 'Space weather: solar wind, storm scales and the aurora forecast', label: 'Space weather' },
      { src: '/projects/atmosphere-time.jpg', alt: 'Time machine showing the wind of Hurricane Ian in September 2022', label: 'Time machine' },
      { src: '/projects/atmosphere-city.jpg', alt: 'Close-up of New York with 3D buildings and aerial photographs', label: '3D city' },
      { src: '/projects/atmosphere-data.jpg', alt: 'Data Center listing every dataset and its status', label: 'Data center' },
      { src: '/projects/atmosphere-settings.jpg', alt: 'Settings for language, units, time zone and motion', label: 'Settings' },
      { src: '/projects/atmosphere-mobile.jpg', alt: 'Atmosphere on a phone', label: 'Mobile' },
    ],
  },
  {
    id: 'soliha-telegram',
    index: '05',
    title: 'Soliha Telegram Bot',
    categories: ['DIGITAL PRODUCTS', 'FULL-STACK DEVELOPMENT'],
    year: '2026',
    status: 'Live',
    featured: true,
    accent: '#2aabee',
    shortDescription: 'A Telegram bot and Mini App that lets customers order from Soliha Cooking without leaving Telegram.',
    longDescription: [
      'Most customers in Uzbekistan already live in Telegram, so Soliha Cooking meets them there. @SolihaCookingBot shows the menu, takes custom cake orders step by step, tracks orders and opens the full shop as a Mini App, signed in automatically.',
      'The same bot is the back office for staff: new orders, kitchen tickets and courier deliveries arrive in Telegram with buttons that update the real order in the database.',
    ],
    concept:
      'One account across the website and Telegram: everything the bot does goes through the same database functions as the website, so prices, stock and order statuses always match.',
    design:
      'Native Telegram menus and buttons in Uzbek and Russian, with the Mini App reusing the website design inside Telegram, including Telegram’s own back button and main button.',
    development:
      'A webhook on the Soliha Cooking Next.js app with a secret header, update de-duplication and rate limiting, a notification outbox with retries, server-verified Mini App sign-in, and integration tests for the bot and the Mini App.',
    features: [
      'Menu, orders, promotions and profile inside Telegram',
      'Mini App opens the real shop already signed in',
      'Custom cake orders step by step in the chat, with photos',
      'Staff, kitchen and courier notifications with action buttons',
    ],
    featureGroups: [
      { title: 'For customers', items: [
        'Welcome flow with Uzbek or Russian, remembered for next time',
        'Main menu: catalogue, my orders with real statuses, promotions, address with map pin, contacts and profile',
        'Commands: /start, /menu, /orders, /customcake, /reservation, /profile, /language, /contact, /help',
        'Order a custom cake step by step: type, flavour, date, time, size, inscription, up to 6 photos, phone, pickup or delivery',
        'Automatic messages when an order is preparing, ready, on the way or delivered',
        'Notification switches in the profile, and a marketing opt-out',
      ] },
      { title: 'Mini App', items: [
        'Opens the real website pages inside Telegram, already signed in',
        'Sign-in verified on the server from Telegram’s signed data',
        'Telegram back button and a main "Checkout" button on the cart',
      ] },
      { title: 'Account linking', items: [
        'Link by sharing your own phone contact (verified)',
        'Website login codes delivered in the chat',
        '"Connect Telegram" button on the website, one Telegram account per profile',
      ] },
      { title: 'For staff', items: [
        'New orders, cake requests, reservations and messages with Accept / Preparing / Ready buttons',
        'Buttons check the sender’s staff role before changing anything',
        '/admin, /dashboard and /neworders for linked staff',
        'Kitchen tickets without customer phone, address or prices',
        'Couriers get their own delivery card: Picked up, On the way, Delivered, Problem',
        'Staff and group chats connected with one-time links, no chat IDs typed by hand',
      ] },
      { title: 'Reliability & security', items: [
        'Webhook protected by a secret header, with update de-duplication and rate limiting',
        'Notification outbox with retries and blocked-bot handling',
        'Same database functions as the website, so the database stays the final guard',
        'Integration tests for the chat cake order, the bot and the Mini App signature',
      ] },
    ],
    technologies: ['Telegram Bot API', 'Telegram Mini Apps', 'Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Vitest', 'Vercel'],
    url: 'https://t.me/SolihaCookingBot',
    urlLabel: 't.me/SolihaCookingBot',
    liveLabel: 'Open in Telegram',
    embeddable: false,
    githubUrl: '',
    preview: { src: '/projects/soliha-tg-bot.jpg', alt: 'SolihaCooking bot page on Telegram', label: 'Bot' },
    gallery: [
      { src: '/projects/soliha-tg-bot.jpg', alt: 'SolihaCooking bot page on Telegram', label: 'Bot' },
      { src: '/projects/soliha-tg-bot-mobile.jpg', alt: 'SolihaCooking bot on a phone', label: 'Mobile' },
      { src: '/projects/soliha-home-5.jpg', alt: 'Order in Telegram section with QR code on the Soliha Cooking website', label: 'On the website' },
    ],
  },
]

/** Every gallery image becomes a card on the globe, linked back to its project. */
export const globeCards = projects.flatMap((project) =>
  project.gallery.map((image, i) => ({
    key: `${project.id}-${i}`,
    project,
    image,
  })),
)
