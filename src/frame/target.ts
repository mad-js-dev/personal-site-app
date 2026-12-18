/** Mutable frame targets, read by the glitch pipeline without React context
 *  plumbing (pipeline is not a hook). Frame.tsx keeps this in sync. */
export const frameTarget: { screen: HTMLElement | null; framed: boolean; bezel: HTMLElement | null } = {
  screen: null,
  framed: false,
  bezel: null,
}
