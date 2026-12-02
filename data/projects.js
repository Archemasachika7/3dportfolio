/**
 * Projects that ship with the site itself, so they appear even when
 * Supabase isn't configured. lib/queries.js merges these with whatever
 * Supabase returns; a Supabase row with the same slug replaces the local
 * one, so a project can move into the admin later without showing twice.
 *
 * Tag slugs match the seeded `tags` table (supabase/reset_and_setup.sql),
 * which is what places a project under the Work filters and Career Map
 * domains.
 */

const TAGS = {
  tech: { name: "Tech", type: "domain" },
  software: { name: "Software", type: "skill" },
  "machine-learning": { name: "Machine Learning", type: "skill" },
  business: { name: "Business", type: "domain" },
  "business-analytics": { name: "Business Analytics", type: "skill" },
  "data-science": { name: "Data Science", type: "skill" },
  python: { name: "Python", type: "tool" },
  entrepreneurship: { name: "Entrepreneurship", type: "skill" }
}

function localTag(slug) {
  const tag = TAGS[slug]
  return tag ? { id: `local-tag-${slug}`, slug, ...tag } : null
}

const tags = (...slugs) => slugs.map(localTag).filter(Boolean)

export const localProjects = [
  {
    id: "local-opennote",
    slug: "opennote",
    title: "OpenNote",
    short_bio:
      "A free, pen-first notebook where notes can run: paste an AI-made visualiser between your handwritten pages and it runs there, offline.",
    long_description: [
      "OpenNote is a notebook for lectures and problem sets. You write with a stylus, record the class, and paste an interactive AI artifact (HTML, SVG or React) into a Live page, where it runs in a sandbox between your handwritten pages. You can still write on top of it.",
      "Handwriting uses pressure-sensitive pens, shape snapping and a lasso. Lecture recordings sync with your ink, so tapping a stroke plays that moment. Transcripts run on the device with Whisper. Tape hides key terms and turns them into flashcards scheduled with FSRS-6 spaced repetition.",
      "It runs on the web, Android and Windows from one codebase (React, Vite, Capacitor and Tauri). Notes stay on the device first; sign-in is optional, and sync is end-to-end encrypted with your passphrase before anything is uploaded."
    ].join("\n\n"),
    year: 2026,
    role: "Solo builder — product, design, engineering",
    thumbnail_url: "/media/projects/opennote/opennote-launch-poster.jpg",
    hero_media_url: null,
    launch_video: {
      src: "/media/projects/opennote/opennote-launch.mp4",
      poster: "/media/projects/opennote/opennote-launch-poster.jpg",
      captions: "/media/projects/opennote/opennote-launch.vtt",
      label: "LAUNCH FILM"
    },
    project_url: "https://opennote-neon-nine.vercel.app",
    live_url: null,
    github_url: "https://github.com/Archemasachika7/opennote",
    documentation_url: null,
    note: null,
    featured: true,
    published: true,
    sort_order: -20,
    tags: tags("tech", "software", "machine-learning", "entrepreneurship"),
    media: [],
    reports: []
  },
  {
    id: "local-monify",
    slug: "monify",
    title: "Monify",
    short_bio:
      "A paper-trading and quant research desk for Indian and US stocks: practise with virtual cash, backtest Python strategies and train in Quant Gym.",
    long_description: [
      "Monify is a paper-trading and quantitative research workspace. Each practice account starts with ₹10,00,000 and $10,000 of virtual cash to trade Indian and US stocks, with live quotes from Angel One SmartAPI and Alpaca and a labelled Yahoo Finance fallback.",
      "The Desk is a keyboard-driven, full-screen workspace: type a ticker and a code such as TCS VOL or HDFCBANK ICICIBANK PAIR and every unpinned pane updates. Strategies can be backtested in Python from exported candles, with fills, ending value, return and maximum drawdown. Quant Gym drills build trading intuition.",
      "It also exposes an MCP server, so AI apps and terminals can research and place demo orders with scoped, expiring tokens. No tool can move real money. A native Rust app for Windows is in testing."
    ].join("\n\n"),
    year: 2026,
    role: "Solo builder — product, quant logic, engineering",
    thumbnail_url: "/media/projects/monify/monify-wide.jpg",
    hero_media_url: null,
    launch_video: {
      src: "/media/projects/monify/monify-wide.mp4",
      poster: "/media/projects/monify/monify-wide.jpg",
      captions: null,
      label: "LAUNCH FILM — WHAT IS MONEY?"
    },
    project_url: "https://monify.antideploy.app",
    live_url: null,
    github_url: null,
    documentation_url: null,
    note: "SOURCE CODE GOES PUBLIC SOON",
    featured: true,
    published: true,
    sort_order: -10,
    tags: tags("business", "business-analytics", "data-science", "python", "software", "entrepreneurship"),
    media: [],
    reports: []
  }
]

/**
 * Career-map domains, mirroring the seed in supabase/reset_and_setup.sql.
 * Used only when Supabase returns no domain nodes, so the Work filters and
 * Career Map still group the local projects into sectors.
 */
const NODE_TAGS = {
  engineering: ["engineering", "civil", "structural", "bim"],
  "data-ai": ["data", "data-science", "data-engineering", "machine-learning", "analytics"],
  "business-analytics": ["business", "business-analytics", "analytics", "decision-analytics", "operations", "strategy"],
  leadership: ["leadership", "entrepreneurship", "marketing", "management"],
  core: ["core", "engineering", "civil", "structural", "bim"],
  "core-consultancy": ["core-consultancy", "engineering", "structural", "bim", "consulting", "analytics"],
  tech: ["tech", "software", "cloud", "data-engineering", "python", "sql"],
  "data-analytics-lens": ["data", "data-science", "data-engineering", "machine-learning", "analytics"],
  "business-lens": ["business", "business-analytics", "decision-analytics", "strategy", "operations"],
  miscellaneous: ["miscellaneous", "leadership", "entrepreneurship", "marketing", "management"]
}

const NODES = [
  ["engineering", "ENGINEERING", "primary", 1],
  ["data-ai", "DATA + AI", "primary", 2],
  ["business-analytics", "BUSINESS + ANALYTICS", "primary", 3],
  ["leadership", "LEADERSHIP + ENTREPRENEURSHIP", "primary", 4],
  ["core", "CORE", "lens", 1],
  ["core-consultancy", "CORE CONSULTANCY", "lens", 2],
  ["tech", "TECH", "lens", 3],
  ["data-analytics-lens", "DATA / ANALYTICS", "lens", 4],
  ["business-lens", "BUSINESS", "lens", 5],
  ["miscellaneous", "MISCELLANEOUS", "lens", 6]
]

export const fallbackDomainNodes = NODES.map(([slug, label, level, sort_order]) => ({
  id: `local-node-${slug}`,
  slug,
  label,
  level,
  sort_order,
  description: null,
  tags: NODE_TAGS[slug].map((t) => ({ id: `local-tag-${t}`, slug: t, name: t, type: null }))
}))
