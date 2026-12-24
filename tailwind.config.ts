import type { Config } from 'tailwindcss';

// Colours are CSS variables holding RGB channels, so opacity modifiers
// (bg-module/10) still work.
const channel = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  // `dark` on <html>, set before paint from the saved choice or the system
  // setting (see app/layout.tsx).
  darkMode: 'class',
  theme: {
    extend: {
      // Every colour is a theme variable (light values in :root, dark in
      // .dark; see globals.css).
      colors: {
        ink: channel('--ink'),
        muted: channel('--muted'),
        paper: channel('--paper'),
        panel: channel('--panel'),
        line: channel('--line'),
        // Control borders and unfilled bars.
        off: channel('--off'),
        accent: channel('--accent'),
        // Text on a solid accent fill.
        onaccent: channel('--on-accent'),
        module: channel('--module'),
        phase: channel('--phase'),
      },
      fontFamily: {
        // Titles in the serif, everything read or pressed in the sans.
        display: ['"Source Serif 4"', 'Georgia', 'serif'],
        sans: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        // References and figures are not set apart.
        mono: ['"Source Sans 3"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      // Small text is a step larger than Tailwind's, for reading on a phone.
      fontSize: {
        xs: ['0.875rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.4rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
      },
      // Near-square corners throughout.
      borderRadius: { sm: '2px', DEFAULT: '2px', md: '3px', lg: '3px', xl: '4px', '2xl': '4px' },
      boxShadow: {
        card: '0 0 #0000',
        lift: '0 2px 4px rgb(19 26 38 / 0.06), 0 12px 28px -8px rgb(19 26 38 / 0.24)',
      },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to: { opacity: '1', transform: 'none' },
        },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: {
        rise: 'rise 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        fade: 'fade 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
