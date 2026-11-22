import Anthropic from '@anthropic-ai/sdk'
import { site } from '../src/data/site.js'
import { projects } from '../src/data/projects.js'
import { about, process as steps, tools } from '../src/data/content.js'

/**
 * POST /api/ask  { question: string, history?: {role, content}[] }  ->  { answer: string }
 * The portfolio's voice assistant. It answers only from the facts below, about Jahongir and his work.
 * Needs ANTHROPIC_API_KEY in the Vercel project's environment variables; without it, it answers 503.
 */

const MAX_QUESTION = 500
const MAX_TURNS = 8
const WINDOW_MS = 60_000
const MAX_PER_WINDOW = 12
const hits = new Map<string, number[]>()

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > MAX_PER_WINDOW
}

/** Everything the assistant is allowed to know. Built from the same data the website shows. */
function knowledge() {
  const contact = Object.entries(site.contact)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n')
  const proj = projects
    .map(
      (p) =>
        `## ${p.title} (${p.status}, ${p.year}) - ${p.urlLabel}\n${p.shortDescription}\n${p.longDescription.join(' ')}\nConcept: ${p.concept}\nDesign: ${p.design}\nDevelopment: ${p.development}\nTechnologies: ${p.technologies.join(', ')}\nFeatures:\n${p.featureGroups
          .map((g) => `- ${g.title}: ${g.items.join('; ')}`)
          .join('\n')}`,
    )
    .join('\n\n')
  return `# About ${site.name}
Role: ${site.roles.join(', ')}. Based in Uzbekistan.
Tagline: ${site.tagline}
${about.intro}
${about.pillars.map((p) => `${p.title}: ${p.text}`).join('\n')}

# How he works
${steps.map((s) => `${s.n} ${s.title}: ${s.text}`).join('\n')}

# Toolkit
${tools.map((t) => `${t.name} (${t.group}): ${t.detail}`).join('\n')}

# Projects
${proj}

# Contact
${contact || 'Contact details are on the website.'}
This website itself: ${site.url} (React, TypeScript, Three.js, GSAP, deployed on Vercel).`
}

const SYSTEM = `You are the voice assistant on the portfolio website of ${site.name}. Visitors click a glowing sphere and talk to you; your replies are read aloud.

Answer questions about ${site.name.split(' ')[0]}, his projects, skills and how to contact him, using only the facts in <facts>. If something is not in the facts (age, education, prices, availability, personal life, clients), say you don't know that and suggest contacting him. Never invent details.

Speak naturally: 1 to 3 short sentences, no lists, no markdown, no emojis, no URLs read out character by character (say "solihacooking dot uz"). Reply in the visitor's language (Uzbek, Russian or English). Refer to him in the third person. Politely decline unrelated tasks (homework, code, other topics) in one sentence and steer back to the portfolio.

<facts>
${knowledge()}
</facts>`

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

export async function POST(req: Request): Promise<Response> {
  if (!client) return json({ error: 'not_configured' }, 503)

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (rateLimited(ip)) return json({ error: 'rate_limited' }, 429)

  let body: { question?: unknown; history?: unknown }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const question = typeof body.question === 'string' ? body.question.trim().slice(0, MAX_QUESTION) : ''
  if (!question) return json({ error: 'empty' }, 400)

  const history: Anthropic.Beta.BetaMessageParam[] = Array.isArray(body.history)
    ? body.history
        .filter(
          (m): m is { role: 'user' | 'assistant'; content: string } =>
            !!m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string',
        )
        .slice(-MAX_TURNS)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 1200) }))
    : []
  // the conversation must start with the visitor
  while (history.length && history[0].role !== 'user') history.shift()

  try {
    const response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 2000, // replies are spoken, so they are deliberately short
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      messages: [...history, { role: 'user', content: question }],
    })
    if (response.stop_reason === 'refusal') {
      return json({ answer: "Sorry, I can't help with that. Ask me about Jahongir's projects or how to reach him." })
    }
    const answer = response.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join(' ')
      .trim()
    return json({ answer: answer || "Sorry, I didn't catch that. Could you ask again?" })
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return json({ error: 'busy' }, 429)
    if (error instanceof Anthropic.AuthenticationError) return json({ error: 'not_configured' }, 503)
    if (error instanceof Anthropic.APIError) return json({ error: 'upstream', status: error.status }, 502)
    return json({ error: 'failed' }, 500)
  }
}
