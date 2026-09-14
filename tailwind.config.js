/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#080d1a',
          card: '#0f172a',
          surface: '#172033',
          border: '#1e293b',
          cyan: '#38bdf8',
          blue: '#0284c7',
          awsOrange: '#ff9900',
          awsOrangeHover: '#ec7211',
          accent: '#22d3ee',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -5px rgba(56, 189, 248, 0.3)',
        'glow-orange': '0 0 25px -5px rgba(255, 153, 0, 0.35)',
      }
    },
  },
  plugins: [],
}
