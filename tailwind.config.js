/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy:        { DEFAULT: '#1A2238', light: '#1E2A42', dark: '#111827', deeper: '#0D1321' },
        'orange-accent': '#CC5500',
        'orange-hover':  '#B84D00',
        champagne:   '#F7E7CE',
      },
      fontFamily: {
        playfair: ['"Playfair Display"', 'Georgia', 'serif'],
        inter:    ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 25px 60px -12px rgba(0,0,0,0.6)',
        glass:  '0 8px 32px 0 rgba(0,0,0,0.37)',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
}
