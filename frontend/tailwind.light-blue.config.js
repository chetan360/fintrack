const ocean = {
  50: '#eff7ff',
  100: '#dceeff',
  200: '#bfddf7',
  300: '#93c5ef',
  400: '#69a9e3',
  500: '#377cb8',
  600: '#286ba7',
  700: '#235d91',
  800: '#1e4b78',
  900: '#183b61',
  950: '#112841',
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
        // White surfaces, pale-blue canvas and a restrained blue accent.
        white: '#ffffff',
        slate: {
          50: '#f5f9ff',
          100: '#edf5ff',
          200: '#dce8f5',
          300: '#c4d6e8',
          400: '#8095ad',
          500: '#596e85',
          600: '#465d75',
          700: '#344a63',
          800: '#24374c',
          900: '#192c40',
          950: '#101e2c',
        },
        brand: ocean,
        emerald: ocean,
        teal: ocean,
        status: {
          track: ocean[600],    // on_track: blue
          near: '#f59e0b',       // near_limit: amber / orange
          over: '#ef4444',       // over_budget: rose / red
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
