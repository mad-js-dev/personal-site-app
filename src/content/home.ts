/**
 * HOME CONTENT — single source of truth for the home subviews.
 * Each view binds its TEXT (kicker / description / CTA) to its ARTIFACT
 * (the 3D holo), which is generated FROM the items below — change the
 * copy or the items and both the text and the scene follow.
 *
 * Branch: home-content-update (preview-deployed to Vercel). Copy is DRAFT (marked DRAFT where it waits
 * for real content); Brayser rewrites inline before we lock the pass.
 */

export type HoloRole = 'phos' | 'acc' | 'dim'

export type ArtifactItem = {
  /** short label rendered as the item's caption (hover / head text) */
  label: string
  /** the scene shape this item materializes */
  shape:
    | 'slab'          // blog post / document block
    | 'terrain'       // mmo-ai signature heightfield
    | 'crate'         // pantry-app crate
    | 'grid'          // kanban board
    | 'page'          // storybook page
    | 'envelope'      // contact channel
    | 'glyph'         // identity monogram cube (intro)
    | 'ruled-line'    // cv ruled section
  /** secondary text (date, url, channel handle) */
  meta?: string
  /** accent-mark this item (newest post, READY stamp...) */
  bright?: boolean
}

export type SectionContent = {
  /** big heading of the subview */
  kicker: string
  /** one-liner under the heading */
  description: string
  /** optional intro-only second paragraph (site purpose + invitation) */
  purpose?: string
  /** optional intro-only third micro-paragraph (knob/lights + language teaser) */
  teaser?: string
  /** the deep-link CTA to the real route — sections only; intro carries the
   *  dock buttons instead */
  cta?: { label: string; url: string }
  /** artifact spec — the 3D holo is generated from these items */
  artifact: {
    /** scene archetype the generator expands */
    kind: HoloKind
    /** the items the scene is built from, in draw order */
    items: ArtifactItem[]
    /** one-line status readout (sync line) */
    sync: string
  }
}

export type HoloKind = 'monolith' | 'strata' | 'constellation' | 'dossier' | 'relay'

/* -------------------- avatar narration (P0 script) ------------------------
   The digital avatar sits for an interview on its own machine. The console
   prints the interview transcript — spoken answers, typed — and the face
   chatters in sync with each answer (P3). The avatar talks in first
   person; the "—" lines are the unheard questions. KINDS: only boot/q/a
   /note/prompt. Timestamps are generated at play time; THE SCRIPT: */
export type StdoutLine = {
  kind: 'boot' | 'q' | 'a' | 'note' | 'prompt'
  text: string
}

export const INTRO_STDOUT: StdoutLine[] = [
  { kind: 'boot', text: 'interview --with brais --on-the-record' },
  { kind: 'q', text: '— so, who are you?' },
  { kind: 'a', text: "It's just me — Brais, a software builder." },
  { kind: 'q', text: '— what do you build?' },
  { kind: 'a', text: "Mostly enterprise front-ends. A decade of Vue 3, TypeScript, design systems from Figma." },
  { kind: 'q', text: '— led anything?' },
  { kind: 'a', text: "Teams when they needed it. SPAs for Siemens, Allianz. Built government design guides too." },
  { kind: 'q', text: '— what now?' },
  { kind: 'a', text: "Games and AI tools. That's where my own work is heading." },
  { kind: 'q', text: '— and this screen?' },
  { kind: 'a', text: "The buttons below open my sections — portfolio, CV, blog, contact. Pick one, see what boots." },
  { kind: 'note', text: '(knob on the right recolors the machine · light switch under it · i18n ships with the backend)' },
  { kind: 'prompt', text: '' },
]

/* ------------------------------------------------------------------ */

export const INTRO: SectionContent = {
  kicker: '$ whois — brais',
  description:
    'Brais is just me — a software builder. A decade of enterprise front-ends ' +
    '(Vue 3, TypeScript, design systems), now steering games and AI tools too.',
  purpose:
    'This screen is the machine it all runs on: the buttons below open the sections — ' +
    'the portfolio shows the work, the CV carries the record, the blog keeps the receipts, ' +
    'and the direct line stays open. Pick one, see what boots.',
  teaser:
    'Turn the knob on the right — the whole machine recolors in real time, and the switch ' +
    'under it flips day and night. Language pick ships with the backend stage; the glass ' + 
    'is ready to talk more tongues.',
  artifact: {
    kind: 'monolith',
    items: [
      { label: 'brais', shape: 'glyph', meta: 'senior FE · vue/ts · atomic design', bright: true },
      { label: 'design systems · SPAs · kiosks · ERP', shape: 'ruled-line', meta: 'enterprise' },
      { label: 'games · systems · AI tools', shape: 'ruled-line', meta: 'own builds' },
      { label: 'UTC-3 · remote ok', shape: 'ruled-line', meta: 'loc' },
    ],
    sync: 'PROFILE.SYNC ██░░░░░░ whois — reading identity',
  },
}

export const BLOG: SectionContent = {
  kicker: 'THE BLOG',
  description:
    'DRAFT/ Write in public, twice over: a devlog for the builds and LinkedIn-targeted ' +
    'articles for the network. Every milestone ships as a post.',
  cta: { label: 'cd blog/', url: '#/blog' },
  artifact: {
    kind: 'strata',
    items: [
      { label: 'why sqlite per shard', shape: 'slab', meta: '2026-02-12', bright: false },
      { label: 'tokens primer — storybook', shape: 'slab', meta: '2026-02-14', bright: false },
      { label: 'kanban board core notes', shape: 'slab', meta: '2026-02-17', bright: false },
      { label: 'contour curves, not noise', shape: 'slab', meta: '2026-02-18', bright: false },
      { label: 'pantry-app rev4 shipped', shape: 'slab', meta: '2026-02-18', bright: false },
      { label: 'goldschmidt 101 (drafting)', shape: 'slab', meta: '2026-02-19', bright: true },
    ],
    sync: 'BLOG.SYNC ██░░░░ drafting — "goldschmidt 101"',
  },
}

export const PORTFOLIO: SectionContent = {
  kicker: 'THE PORTFOLIO',
  description:
    'DRAFT/ Selected projects, case by case — what shipped and why. ' +
    'The constellation is the work: four threads, one builder.',
  cta: { label: 'cd portfolio/', url: '#/portfolio' },
  artifact: {
    kind: 'constellation',
    items: [
      { label: 'mmo-ai', shape: 'terrain', meta: 'in progress · godot', bright: true },
      { label: 'pantry-app', shape: 'crate', meta: 'shipped rev4 · react' },
      { label: 'kanban-panel', shape: 'grid', meta: 'board core · react' },
      { label: 'storybook', shape: 'page', meta: 'internal comps · react' },
    ],
    sync: 'PORTFOLIO.SYNC ███░░░░░ 4 projects mapped',
  },
}

export const CV: SectionContent = {
  kicker: 'THE CENTERPIECE',
  description:
    'Senior front-end developer — ten-plus years from animated Flash banners to enterprise ' +
    'Vue 3 systems: design systems from Figma, architecting scalable UIs, leading teams ' +
    'when they need leading. Here it reads like a site; it travels as a PDF.',
  cta: { label: 'cd cv/', url: '#/cv' },
  artifact: {
    kind: 'dossier',
    items: [
      { label: 'PROFILE', shape: 'ruled-line', meta: 'senior FE · vue/es6/pinia · atomic design', bright: true },
      { label: 'CAREER', shape: 'ruled-line', meta: 'inditex ERP · uk rail kiosks · netcentric SPAs (TL)' },
      { label: 'AROUND', shape: 'ruled-line', meta: 'gov design systems · 16-site network · mvp builds' },
      { label: 'SPAN', shape: 'ruled-line', meta: '2007 → now — flash era to typescript' },
      { label: 'READY', shape: 'glyph', meta: 'print-ready rev', bright: true },
    ],
    sync: 'CV.SYNC ██████████ 2007→2026 — compiled · open to work',
  },
}

export const CONTACT: SectionContent = {
  kicker: 'THE DIRECT LINE',
  description:
    'DRAFT/ One form, no friction. Discussion happens on LinkedIn — the door stays open here.',
  cta: { label: 'cd contact/', url: '#/contact' },
  artifact: {
    kind: 'relay',
    items: [
      { label: 'form', shape: 'envelope', meta: 'name · mail · message', bright: true },
      { label: 'mail', shape: 'envelope', meta: 'direct address' },
      { label: 'linkedin', shape: 'envelope', meta: '/in/braiser' },
      { label: 'github', shape: 'envelope', meta: '@mad-js-dev' },
    ],
    sync: 'MAIL.SYNC ● listening — ready for a message',
  },
}

/** subview registry — the home reads the app's views from here */
export const HOME_SECTIONS: Record<'blog' | 'portfolio' | 'cv' | 'contact', SectionContent> = {
  blog: BLOG,
  portfolio: PORTFOLIO,
  cv: CV,
  contact: CONTACT,
}
