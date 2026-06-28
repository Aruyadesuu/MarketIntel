/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fear: { DEFAULT: '#d03b3b', light: '#fcebeb' },
        greed: { DEFAULT: '#0ca30c', light: '#eaf3de' },
        neutral: { DEFAULT: '#898781', light: '#f1efe8' },
      }
    }
  },
  plugins: []
}
