/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0099ff',       // Vibrant electric blue
        secondary: '#00d4ff',     // Bright cyan
        accent: '#0066cc',        // Deep blue
        // Theme-aware tokens: values live in src/index.css (:root = dark, [data-theme='light'] = light).
        // `white` is the foreground colour, so text-white/60, border-white/10 and bg-white/5 flip with the theme.
        white: 'rgb(var(--c-fg) / <alpha-value>)',
        dark: 'rgb(var(--c-bg) / <alpha-value>)',               // Page background (#0d0d0d in dark mode)
        'dark-lighter': 'rgb(var(--c-surface) / <alpha-value>)', // Cards and inputs (#1a1a1a in dark mode)
        // Brand blue for text: identical to primary/secondary in dark mode, darker in light mode for contrast.
        brand: 'rgb(var(--c-brand) / <alpha-value>)',
        'brand-soft': 'rgb(var(--c-brand-soft) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Helvetica', 'Arial', 'sans-serif'],
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
      },
      screens: {
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      }
    },
  },
  plugins: [],
}
