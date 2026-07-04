/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Support dark mode class
  theme: {
    extend: {
      colors: {
        darkBg: '#030712',
        darkCard: 'rgba(17, 24, 39, 0.7)',
        darkBorder: 'rgba(255, 255, 255, 0.08)',
        accentBlue: '#3b82f6',
        accentSky: '#0ea5e9',
        accentIndigo: '#6366f1',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-hover': '0 8px 32px 0 rgba(59, 130, 246, 0.15)',
      }
    },
  },
  plugins: [],
}
