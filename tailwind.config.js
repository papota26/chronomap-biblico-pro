/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sand: { DEFAULT: '#F4EFE6', dark: '#E8DFCF' },
        water: '#D8E2E8',
        gold: { DEFAULT: '#C59B27', dark: '#9C7A1C', light: '#E6CF8A' },
        terracotta: '#B85042',
        ink: { DEFAULT: '#2F2A24', soft: '#5C5246', faint: '#8B806F' },
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        serif: ['"EB Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: { glass: '0 10px 40px -10px rgba(47,42,36,0.35)' },
    },
  },
  plugins: [],
};
