// Illustrations live under public/ as <name>-800.webp, -1400.webp and -2000.webp;
// a figure's src is the path without the width and extension.
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const WIDTHS = [800, 1400, 2000];

export const figureSrc = (src: string, w: number) => `${BASE}${src}-${w}.webp`;
export const figureSrcSet = (src: string) => WIDTHS.map((w) => `${figureSrc(src, w)} ${w}w`).join(', ');
