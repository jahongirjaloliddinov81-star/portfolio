/**
 * Site-wide configuration. Edit these values to update the site.
 * Any contact value left as an empty string is hidden automatically.
 */
export const site = {
  name: 'Jahongir Jaloliddinov',
  shortName: 'JAHONGIR',
  brand: 'JAHONGIR.DEV',
  role: 'Creative Developer',
  roles: ['Creative Developer', 'Full-Stack Developer', 'Digital Product Builder'],
  tagline: 'Turning ideas into digital experiences.',
  url: 'https://jahongir-jaloliddinov.vercel.app',

  /** Availability badge in the navigation. Set `show: false` to hide it. */
  availability: {
    show: false,
    label: 'Available for new projects',
  },

  contact: {
    email: '', // e.g. 'hello@example.com'
    github: 'https://github.com/jahongirjaloliddinov81-star',
    linkedin: '', // e.g. 'https://www.linkedin.com/in/your-name'
    telegram: '', // e.g. 'https://t.me/your_username'
  },

  /**
   * Contact form endpoint. Read from VITE_CONTACT_ENDPOINT at build time.
   * Must accept POST JSON { name, email, message } and answer 2xx on success
   * (Formspree, Getform, your own API...). Empty = form disabled, no fake sends.
   */
  contactEndpoint: (import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined)?.trim() ?? '',
} as const

export const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'lab', label: 'Experiments' },
  { id: 'contact', label: 'Contact' },
] as const
