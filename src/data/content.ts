/**
 * Editable content for the About, Toolkit, Lab and Process sections.
 * The toolkit is a proposed list: add, remove or edit entries freely.
 */

export const about = {
  headline: 'More than just code.',
  intro:
    "I'm Jahongir, a developer who enjoys turning creative ideas into functional digital experiences. I explore modern technologies, experiment with interactive interfaces, and build products that solve real problems.",
  pillars: [
    {
      label: 'APPROACH',
      title: 'Whole products, not just pages',
      text: 'I like owning the full picture: the interface people touch, the data behind it, the security around it and the launch at the end.',
    },
    {
      label: 'PHILOSOPHY',
      title: 'Design and engineering together',
      text: 'Good ideas deserve good craft. I care about how something feels as much as how it works, and I keep both in the same conversation.',
    },
    {
      label: 'WHAT I BUILD',
      title: 'Tools that real people use',
      text: 'Websites, platforms and digital products that a business or a school can rely on every single day.',
    },
    {
      label: 'CURIOSITY',
      title: 'Always experimenting',
      text: '3D on the web, motion, real-time interfaces and AI. I learn by building small experiments and bringing the best ideas into real work.',
    },
  ],
}

export type ToolGroup = 'FRONTEND' | 'BACKEND' | 'TOOLS'

export interface Tool {
  name: string
  short: string
  group: ToolGroup
  detail: string
}

export const tools: Tool[] = [
  { name: 'HTML', short: 'HT', group: 'FRONTEND', detail: 'Semantic, accessible structure for every page.' },
  { name: 'CSS', short: 'CS', group: 'FRONTEND', detail: 'Layouts, motion and 3D transforms, including Tailwind CSS.' },
  { name: 'JavaScript', short: 'JS', group: 'FRONTEND', detail: 'The language of the web, from small interactions to full apps.' },
  { name: 'TypeScript', short: 'TS', group: 'FRONTEND', detail: 'Strict types to keep large codebases safe and readable.' },
  { name: 'React', short: 'RE', group: 'FRONTEND', detail: 'Component-based interfaces, including Next.js and React Three Fiber.' },
  { name: 'Node.js', short: 'NO', group: 'BACKEND', detail: 'Server code, scripts and tooling in JavaScript.' },
  { name: 'Supabase', short: 'SB', group: 'BACKEND', detail: 'Auth, storage, realtime and Postgres with row-level security.' },
  { name: 'PostgreSQL', short: 'PG', group: 'BACKEND', detail: 'Relational data modelling, constraints, triggers and policies.' },
  { name: 'Git', short: 'GT', group: 'TOOLS', detail: 'Version control for every change.' },
  { name: 'GitHub', short: 'GH', group: 'TOOLS', detail: 'Repositories, history and collaboration.' },
  { name: 'VS Code', short: 'VS', group: 'TOOLS', detail: 'Everyday editor and workspace.' },
  { name: 'Vercel', short: 'VC', group: 'TOOLS', detail: 'Deployments, previews and custom domains.' },
]

export type ExperimentKind = 'particles' | 'globe' | 'glitch' | 'waves' | 'grid' | 'cursor'

export interface Experiment {
  id: string
  title: string
  tag: string
  description: string
  kind: ExperimentKind
  /** Layout size inside the lab grid. */
  size: 'wide' | 'tall' | 'small'
  /** Section of this site where the experiment is used, if any. */
  link?: string
}

export const experiments: Experiment[] = [
  { id: 'field', title: 'Particle Field', tag: 'WEBGL / CANVAS', description: 'Particles that drift, connect and run away from your cursor.', kind: 'particles', size: 'wide' },
  { id: 'orbit', title: 'Orbit Engine', tag: 'CSS 3D', description: 'A CSS 3D sphere layout: the first sketch of the project orbit on this site.', kind: 'globe', size: 'tall', link: '#work' },
  { id: 'glitch', title: 'Signal Glitch', tag: 'TYPOGRAPHY', description: 'Hover to scramble the signal and watch it decode itself.', kind: 'glitch', size: 'small' },
  { id: 'waves', title: 'Wave Terrain', tag: 'CANVAS', description: 'A procedural landscape of moving lines. Move the cursor to bend it.', kind: 'waves', size: 'small' },
  { id: 'grid', title: 'Reactive Grid', tag: 'INTERACTION', description: 'A matrix of cells that lights up around your pointer.', kind: 'grid', size: 'wide' },
]

export const process = [
  { n: '01', title: 'Discover', text: 'Understanding the problem and defining the vision.' },
  { n: '02', title: 'Design', text: 'Planning the experience and interface.' },
  { n: '03', title: 'Develop', text: 'Turning ideas into working products.' },
  { n: '04', title: 'Refine', text: 'Testing, optimizing, and improving.' },
  { n: '05', title: 'Launch', text: 'Delivering the finished digital experience.' },
]
