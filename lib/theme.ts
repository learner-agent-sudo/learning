// A colour as RGB channels for light mode and a lighter twin for dark mode.
// Each was chosen for at least 4.5:1 contrast as text on the page and on its
// own 10% tint, and for its fill against `onaccent` text, in its theme.
export interface Tone {
  light: string;
  dark: string;
}

// One colour per volume: navy M&A, forest banking, plum securities, bronze
// insurance, brick Canada, amber software IP, teal privacy.
export const TONES = {
  blue: { light: '52 87 140', dark: '138 171 222' },
  navy: { light: '35 70 140', dark: '147 180 238' },
  violet: { light: '109 74 150', dark: '185 160 230' },
  green: { light: '26 104 78', dark: '110 200 160' },
  forest: { light: '23 105 79', dark: '116 205 165' },
  brick: { light: '179 38 58', dark: '242 144 156' },
  amber: { light: '168 66 8', dark: '245 154 98' },
  teal: { light: '11 110 120', dark: '111 203 211' },
  plum: { light: '102 71 166', dark: '187 162 236' },
  bronze: { light: '138 90 18', dark: '224 178 99' },
} satisfies Record<string, Tone>;

type Slot = '--module' | '--phase' | '--vol';

/** Inline style setting a colour slot for both themes (see globals.css). */
export function toneVars(slot: Slot, tone: Tone): React.CSSProperties {
  return { [slot]: tone.light, [`${slot}-d`]: tone.dark } as React.CSSProperties;
}
