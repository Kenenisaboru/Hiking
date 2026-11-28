/** @type {import('tailwindcss').Config} */
import { palette } from './src/theme/palette.js';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        night: palette.night,
        purple: palette.purple,
        teal: palette.teal,
        amber: {
          DEFAULT: palette.amber,
          soft: palette.amber,
        },
        flame: palette.flame,
        coral: palette.coral,
        mint: palette.mint,
        cream: {
          DEFAULT: palette.cream,
          muted: palette.lavender,
        },
        lavender: palette.lavender,
        surface: palette.surface,
        glass: palette.glass,
        'night-overlay': palette.nightOverlay,
        'flame-glow': palette.flameGlow,
        forest: {
          DEFAULT: palette.night,
          light: palette.surface,
          deep: palette.night,
        },
        orange: palette.flame,
      },
      fontFamily: {
        sans: ['Montserrat', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'forest-gradient': `linear-gradient(180deg, ${palette.night} 0%, ${palette.purple} 52%, ${palette.teal} 100%)`,
        'cta-gradient': `linear-gradient(135deg, ${palette.amber} 0%, ${palette.flame} 58%, ${palette.coral} 100%)`,
        'title-gradient': `linear-gradient(100deg, ${palette.amber} 0%, ${palette.flame} 100%)`,
        'results-gradient': `linear-gradient(90deg, ${palette.teal} 0%, ${palette.mint} 45%, ${palette.amber} 100%)`,
        'hero-overlay': `linear-gradient(to top, ${palette.night} 0%, ${palette.nightOverlay} 48%, transparent 100%), radial-gradient(ellipse at 50% 75%, ${palette.flameGlow} 0%, transparent 62%)`,
        'closing-glow': `radial-gradient(ellipse at center, ${palette.flameGlow} 0%, transparent 72%)`,
      },
      boxShadow: {
        'star-amber': `0 0 8px ${palette.amberStarGlow}`,
        'star-lavender': `0 0 8px ${palette.lavenderStarGlow}`,
        'tab-glow': `inset 0 0 0 1px ${palette.amberTabBorder}, 0 0 14px ${palette.flameTabGlow}`,
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.85)' },
          '50%': { opacity: '0.95', transform: 'scale(1.15)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        twinkle: 'twinkle 3.6s ease-in-out infinite',
        'fade-up': 'fade-up 0.25s ease-out',
      },
    },
  },
  plugins: [],
};
