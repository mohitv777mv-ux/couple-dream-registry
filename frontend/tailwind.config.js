/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        terracotta: {
          50: '#f9f3eb',
          100: '#f3e9dc',
          200: '#ede0d0',
          300: '#e4d4c0',
          400: '#c98a6b',
          500: '#b84a24',
          600: '#9c3c1b',
          700: '#7d2e12',
        },
        emerald: {
          50: '#e1efe9',
          100: '#d4eadc',
          500: '#1d6356',
          600: '#13473d',
        },
        brass: {
          50: '#f5ebd9',
          100: '#e9dcc1',
          500: '#8f6524',
        },
        slate: {
          variant: '#57483f',
          outline: '#9e8a78',
          outlineVariant: '#dfd0be',
        },
      },
      fontFamily: {
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        headline: ['"Cormorant Garamond"', 'serif'],
        label: ['"Plus Jakarta Sans"', 'sans-serif'],
      },
      borderRadius: {
        'arch': '28px 28px 6px 6px',
      },
      boxShadow: {
        'soft': '0 4px 18px rgb(38 27 21 / 0.04)',
        'soft-raised': '0 8px 28px rgb(38 27 21 / 0.08)',
      },
    },
  },
  plugins: [],
}