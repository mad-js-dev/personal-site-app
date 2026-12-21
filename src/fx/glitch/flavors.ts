/** Per-view glitch flavors — same shader, different parameters.
 *  outMs = glitch-out ramp (fast — the tear must be apparent quickly),
 *  holdMs = peak hold (view swaps underneath), inMs = the glitch overlay
 *  FADE-OUT duration (glitch holds + jitters, then dissolves).
 *  seed drives the slice/noise pattern. */
export type Flavor = { outMs: number; holdMs: number; inMs: number; seed: number }

export const FLAVORS: Record<string, Flavor> = {
  intro:     { outMs: 70,  holdMs: 60,  inMs: 260, seed: 0.18 }, // mild
  blog:      { outMs: 140, holdMs: 80,  inMs: 320, seed: 0.86 }, // wide tears
  portfolio: { outMs: 70,  holdMs: 90,  inMs: 280, seed: 0.44 }, // hard split
  cv:        { outMs: 45,  holdMs: 40,  inMs: 200, seed: 0.61 }, // razor slices
  contact:   { outMs: 120, holdMs: 120, inMs: 360, seed: 0.93 }, // noise burst
}

export const FALLBACK_FLAVOR: Flavor = FLAVORS.intro
