/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fdfbf7',
          100: '#faf5eb',
          200: '#f4e8d0',
          300: '#ead6a8',
          400: '#dbb870',
          500: '#c99a42',
          600: '#b78234',
          700: '#98682a',
          800: '#7a5323',
          900: '#63431e',
        },
        bronze: {
          50: '#faf8f5',
          100: '#f4f0e9',
          200: '#e5ddd0',
          300: '#d0c2ab',
          400: '#b39f7f',
          500: '#9a835f',
          600: '#8c7254',
          700: '#755d45',
          800: '#604d3b',
          900: '#4f4031',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      ringColor: {
        DEFAULT: '#ffebc2ff',
      },
    },
  },
  plugins: [],
}
