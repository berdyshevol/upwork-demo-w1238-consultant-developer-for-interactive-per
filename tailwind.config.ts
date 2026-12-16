import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c2a33',
        trail: { 50: '#f2f7f5', 100: '#dcebe5', 500: '#2f7d64', 600: '#256651', 700: '#1d5141' },
        sun: { 100: '#fdf1dc', 500: '#e0962b' },
      },
      fontFamily: { serif: ['Georgia', 'Cambria', 'serif'] },
    },
  },
  plugins: [],
} satisfies Config;
