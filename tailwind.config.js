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
          page: '#070b14',
          dark: '#080d1a',
          card: '#0f172a',
          cardBlue: '#10192d',
          surface: '#172033',
          border: '#1e293b',
          cyan: '#38bdf8',
          blue: '#0284c7',
          awsOrange: '#ff9900',
          awsOrangeHover: '#ec7211',
          accent: '#22d3ee',
        }
      },
      fontSize: {
        'hero-title': ['44px', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '800' }],
        'hero-sub': ['14px', { lineHeight: '1.625' }],
      },
      dropShadow: {
        'hero-title': '0 2px 8px rgba(0,0,0,0.5)',
        'hero-sub': '0 1px 4px rgba(0,0,0,0.4)',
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
