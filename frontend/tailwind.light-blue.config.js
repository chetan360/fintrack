const saffron = {
  50: '#FFF6EE',
  100: '#FFE8D3',
  200: '#FECDA6',
  300: '#FDAA6E',
  400: '#FA7F35',
  500: '#D96B27',
  600: '#C25818',
  700: '#9F4415',
  800: '#7F3618',
  900: '#672E16',
  950: '#371509',
};

const forest = {
  50: '#EFFAF3',
  100: '#D8F3E2',
  200: '#B4E6C8',
  300: '#82D2A5',
  400: '#4BB77E',
  500: '#1D9A5D',
  600: '#15803D',
  700: '#136634',
  800: '#12512C',
  900: '#104326',
  950: '#082515',
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        white: '#FFFDF9',
        paper: {
          50: '#FFFDF9',
          100: '#F6F3EC',
          200: '#ECE6DA',
          300: '#DDD5C4',
        },
        ink: {
          950: '#0E1116',
          900: '#151A22',
          800: '#1E2530',
          700: '#2A3342',
        },
        // Remap neutral slate scale to warm-stone in light and deep-ink in dark compatibility
        slate: {
          50: '#F6F3EC',
          100: '#EDE8DD',
          200: '#DDD6C7',
          300: '#C8BFAE',
          400: '#8C8476',
          500: '#6B6458',
          600: '#524C42',
          700: '#353C49',
          800: '#242B36',
          900: '#151A22',
          950: '#0E1116',
        },
        brand: saffron,
        accent: saffron,
        emerald: forest,
        teal: forest,
        inflow: {
          light: '#15803D',
          dark: '#34D399',
        },
        outflow: {
          light: '#D9383A',
          dark: '#FB7185',
        },
        status: {
          track: '#15803D',
          near: '#D96B27',
          over: '#D9383A',
        },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
