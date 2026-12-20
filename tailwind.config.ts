import type { Config } from 'tailwindcss';
export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#30303B', dark: '#1d1d20', paper: '#F9F9FB', line: '#EDEDF1', mute: '#747480',
        lav: { 200: '#E8DDFF', 300: '#CBB2FF', 400: '#C1A4FF', 500: '#8781EB', 600: '#854BFF' },
        coral: '#FF6B6B',
      },
      fontFamily: { sans: ['var(--font-inter)', 'system-ui', 'sans-serif'], mono: ['var(--font-mono)', 'ui-monospace', 'monospace'] },
      letterSpacing: { tightest: '-0.04em' },
    },
  },
  plugins: [],
} satisfies Config;
