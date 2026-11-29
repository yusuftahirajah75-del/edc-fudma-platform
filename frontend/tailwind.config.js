/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fudma: {
          green: {
            DEFAULT: '#15803d',
            light: '#22c55e',
            dark: '#14532d',
            50: '#f0fdf4',
            100: '#dcfce7',
            200: '#bbf7d0',
            300: '#86efac',
            400: '#4ade80',
            500: '#22c55e',
            600: '#16a34a',
            700: '#15803d', // Brand primary emerald
            800: '#166534',
            900: '#14532d', // Institutional deep green
            950: '#052e16',
          },
          gold: {
            DEFAULT: '#eab308',
            light: '#fde047',
            dark: '#ca8a04',
            50: '#fefce8',
            100: '#fef9c3',
            200: '#fef08a',
            300: '#fde047',
            400: '#facc15',
            500: '#eab308', // Excellence accent
            600: '#ca8a04',
            700: '#a16207',
            800: '#854d0e',
            900: '#713f12',
          },
          amber: {
            DEFAULT: '#f59e0b',
            500: '#f59e0b',
            600: '#d97706',
          },
          red: {
            DEFAULT: '#dc2626',
            50: '#fef2f2',
            100: '#fee2e2',
            500: '#ef4444',
            600: '#dc2626', // Urgent / featured accent
            700: '#b91c1c',
          },
          blue: {
            DEFAULT: '#2563eb',
            50: '#eff6ff',
            100: '#dbeafe',
            600: '#2563eb',
            700: '#1d4ed8', // Technology / digital print accent
            800: '#1e40af',
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['Outfit', 'Plus Jakarta Sans', 'sans-serif']
      }
    },
  },
  plugins: [],
}

