import { COLORS, BUILDER } from './src/constants/colors.js';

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
          bg: '#ffffff',
          dark: '#f8fafc',
          gray: '#f1f5f9',
          surface: '#ffffff',
          card: '#ffffff',
          border: '#e2e8f0',
          borderLight: '#cbd5e1',
          blue: COLORS.ugBlue, // UG Official Blue
          blueHover: COLORS.ugBlueHover,
          blueDark: '#08255b',
          blueDarker: COLORS.ugNavy,
          sky: COLORS.sky, // acento celeste (glows, highlights)
          violet: COLORS.violet, // acento violeta
          accent: COLORS.ugBlue,
          ugBlue: COLORS.ugBlue,
          green: '#16a34a',
          purple: '#9333ea',
          pink: '#db2777',
          orange: '#ea580c',
          onAccent: '#ffffff',
          textMuted: '#64748b',
          textLight: '#334155',
        },
        builder: {
          green: BUILDER.GREEN,
          blue: BUILDER.BLUE,
          purple: BUILDER.PURPLE,
          pink: BUILDER.PINK,
          orange: BUILDER.ORANGE,
          greenDark: BUILDER.GREEN_DARK,
          blueDark: BUILDER.BLUE_DARK,
          purpleDark: BUILDER.PURPLE_DARK,
          pinkDark: BUILDER.PINK_DARK,
          orangeDark: BUILDER.ORANGE_DARK,
          paper: BUILDER.PAPER,
        },
        aws: {
          orange: COLORS.awsOrange,
          dark: '#232f3e',
          lightOrange: '#ffad33',
        },
        social: {
          whatsapp: '#25D366',
          linkedin: '#0A66C2',
          scholar: '#4285F4',
          researchgate: '#00CCBB',
        },
        brand: {
          page: '#ffffff',
          dark: '#f8fafc',
          card: '#ffffff',
          cardBlue: '#f8fafc',
          surface: '#ffffff',
          border: '#e2e8f0',
          cyan: COLORS.ugBlue,
          blue: COLORS.ugBlue,
          accent: COLORS.ugBlue,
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
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono Variable"', 'JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'glow-cyan': '0 0 25px -5px rgba(15, 71, 173, 0.25)',
        'glow-sbg': '0 0 20px -2px rgba(15, 71, 173, 0.2)',
        'pixel-box': '0 0 0 1px #e2e8f0, 0 4px 12px rgba(0,0,0,0.06)',
      }
    },
  },
  plugins: [],
}
