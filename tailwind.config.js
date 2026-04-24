/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: {
          50: '#f0f9fa',
          100: '#daedee',
          200: '#b5dbdf',
          300: '#85c1c9',
          400: '#52a0ab',
          500: '#3a8591',
          600: '#2f6b78',
          700: '#285862',
          800: '#244852',
          900: '#213e47',
          950: '#0f2329',
        },
        gold: {
          50: '#fdfbea',
          100: '#faf4c9',
          200: '#f5e695',
          300: '#efd359',
          400: '#eabf2e',
          500: '#d9a617',
          600: '#bc8110',
          700: '#965c11',
          800: '#7c4a15',
          900: '#693d17',
          950: '#3d2009',
        },
      },
    },
  },
  plugins: [],
}