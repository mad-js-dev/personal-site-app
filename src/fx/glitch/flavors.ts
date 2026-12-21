/** Per-view glitch flavors — same shader, different parameters.
 *  outMs = glitch-out ramp (fast — the tear must be apparent quickly),
 *  holdMs = peak hold (view swaps underneath), inMs = the glitch overlay
 *  FADE-OUT duration (glitch holds + jitters, then dissolves).
 *  seed drives the slice/noise pattern. */
export type Flavor = { outMs: number; holdMs: number; inMs: number; seed: number }

export const FLAVORS: Record<string, Flavor> = {
  intro:     { outMs: 35,  holdMs: 60,  inMs: 130, seed: 0.18 }, // mild
  blog:      { outMs: 70,  holdMs: 80,  inMs: 160, seed: 0.86 }, // wide tears
  portfolio: { outMs: 35,  holdMs: 90,  inMs: 140, seed: 0.44 }, // hard split
  cv:        { outMs: 22,  holdMs: 40,  inMs: 100, seed: 0.61 }, // razor slices
  contact:   { outMs: 60,  holdMs: 120, inMs: 180, seed: 0.93 }, // noise burst
}

export const FALLBACK_FLAVOR: Flavor = FLAVORS.intro
