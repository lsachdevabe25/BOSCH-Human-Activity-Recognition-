/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bosch: {
          red: '#E2001A',
          'red-hover': '#C00016',
          blue: '#005691',
          'blue-light': '#008ECF',
          dark: '#0B0F17',
          card: '#121824',
          'card-hover': '#182030',
          border: '#1F293D',
          muted: '#8E9BAE',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      }
    },
  },
  plugins: [],
}

