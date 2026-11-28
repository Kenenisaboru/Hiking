/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: '#0f2a22',
          light: '#12362b',
          deep: '#091b15',
        },
        amber: {
          DEFAULT: '#f5a83b',
          soft: '#f8be68',
        },
        orange: {
          DEFAULT: '#e8692c',
        },
        cream: {
          DEFAULT: '#fff4dc',
          muted: '#e6d8bd',
        },
      },
      fontFamily: {
        sans: ['Montserrat', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'forest-gradient': 'linear-gradient(165deg, #0f2a22 0%, #12362b 55%, #091b15 100%)',
        'cta-gradient': 'linear-gradient(135deg, #f5a83b 0%, #e8692c 100%)',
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
