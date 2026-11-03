import type { Config } from 'tailwindcss'

const c = (v: string) => `hsl(var(--${v}) / <alpha-value>)`

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: c('background'),
        foreground: c('foreground'),
        card: c('card'),
        muted: c('muted'),
        'muted-foreground': c('muted-foreground'),
        border: c('border'),
        primary: c('primary'),
        'primary-foreground': c('primary-foreground'),
        'primary-soft': c('primary-soft'),
        destructive: c('destructive'),
      },
      fontFamily: { sans: ['var(--font-sans)', 'var(--font-deva)', 'system-ui', 'sans-serif'] },
      borderRadius: { xl: '0.9rem', '2xl': '1.25rem' },
      keyframes: { fade: { from: { opacity: '0' }, to: { opacity: '1' } } },
      animation: { fade: 'fade 0.15s ease-out' },
    },
  },
  plugins: [],
}
export default config
