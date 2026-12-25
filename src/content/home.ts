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
  /** the deep-link CTA to the real route of this section */
  cta: { label: string; url: string }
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

/* ------------------------------------------------------------------ */

export const INTRO: SectionContent = {
  kicker: '$ whois — brais',
  description:
    'Software builder — games, systems, AI and web. One site where all of it lives: ' +
    'CV in the center, portfolio around it, blog in public, contact for real.',
  cta: { label: 'explore the work', url: '#/blog' },
  artifact: {
    kind: 'monolith',
    items: [
      { label: 'brais', shape: 'glyph', meta: 'software builder', bright: true },
      { label: 'games · systems · AI · web', shape: 'ruled-line', meta: 'domains' },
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
    'DRAFT/ One page that carries everything — read it like a site here, take it as a PDF. ' +
    'The blog and portfolio are its living annex.',
  cta: { label: 'cd cv/', url: '#/cv' },
  artifact: {
    kind: 'dossier',
    items: [
      { label: 'CAREER', shape: 'ruled-line', meta: 'senior builds 2015 → now' },
      { label: 'STACK', shape: 'ruled-line', meta: 'js/ts · c# · python · godot' },
      { label: 'EDUCATION', shape: 'ruled-line', meta: 'cs → practice' },
      { label: 'READY', shape: 'glyph', meta: 'rev4', bright: true },
    ],
    sync: 'CV.SYNC ██████████ 100% — compiled, ready to view',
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
