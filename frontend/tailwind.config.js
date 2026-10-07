/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sbg: {
          bg: '#0b0f15',
          dark: '#0f141c',
          gray: '#161d26',
          surface: '#1c2430',
          card: '#161d26',
          border: '#253241',
          borderLight: '#324255',
          blue: '#42b4ff',
          blueHover: '#60c3ff',
          blueDark: '#0e3357',
          accent: '#38bdf8',
          indigo: '#6366f1',
          indigoLight: '#818cf8',
          indigoDark: '#4338ca',
          purple: '#8b5cf6',
          violet: '#7c3aed',
          textMuted: '#94a3b8',
          textLight: '#cbd5e1',
        },
        brand: {
          page: '#0b0f15',
          dark: '#0f141c',
          card: '#161d26',
          cardBlue: '#161d26',
          surface: '#1c2430',
          border: '#253241',
          cyan: '#42b4ff',
          blue: '#2563eb',
          indigo: '#6366f1',
          violet: '#7c3aed',
          accent: '#42b4ff',
        }
      },
      fontSize: {
        'hero-title': ['44px', { lineHeight: '1.15', letterSpacing: '-0.02em', fontWeight: '800' }],
        'hero-sub': ['14px', { lineHeight: '1.625' }],
      },
      dropShadow: {
        'hero-title': '0 2px 8px rgba(0,0,0,0.5)',
        'hero-sub': '0 1px 4px rgba(0,0,0,0.4)',
        'sbg-blue': '0 0 15px rgba(66, 180, 255, 0.4)',
        'sbg-indigo': '0 0 15px rgba(99, 102, 241, 0.4)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 25px -5px rgba(66, 180, 255, 0.35)',
        'glow-indigo': '0 0 25px -5px rgba(99, 102, 241, 0.35)',
        'glow-sbg': '0 0 20px -2px rgba(66, 180, 255, 0.25)',
        'pixel-box': '0 0 0 1px #253241, 0 4px 12px rgba(0,0,0,0.4)',
      }
    },
  },
  plugins: [],
}
