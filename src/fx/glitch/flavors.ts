/** Per-view glitch flavors — same shader, different parameters.
 *  outMs = glitch-out ramp, holdMs = peak hold (swap underneath),
 *  inMs = glitch-in retract. seed drives the slice/noise pattern. */
export type Flavor = { outMs: number; holdMs: number; inMs: number; seed: number }

export const FLAVORS: Record<string, Flavor> = {
  intro:     { outMs: 150, holdMs: 60,  inMs: 160, seed: 0.18 }, // mild drift
  blog:      { outMs: 300, holdMs: 80,  inMs: 210, seed: 0.86 }, // slow wide tears
  portfolio: { outMs: 120, holdMs: 90,  inMs: 150, seed: 0.44 }, // snap + hard split
  cv:        { outMs: 75,  holdMs: 40,  inMs: 90,  seed: 0.61 },  // razor fast slices
  contact:   { outMs: 260, holdMs: 120, inMs: 240, seed: 0.93 }, // long noise burst
}

export const FALLBACK_FLAVOR: Flavor = FLAVORS.intro
