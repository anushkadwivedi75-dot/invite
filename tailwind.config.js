/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FFFDF9',
          100: '#FFF9F5',
          200: '#FDF3EE',
          300: '#F5ECE3',
        },
        blush: {
          50: '#FDF4F6',
          100: '#FCE7ED',
          200: '#F7D6E0',
          300: '#EBA8BE',
          400: '#DF7B9A',
          500: '#B83B64', // rani rose accent
          600: '#992B50',
          700: '#751B3A',
        },
        marigold: {
          50: '#FFFDF0',
          100: '#FEF9DA',
          200: '#FDE6A8', // soft butter marigold
          300: '#F9D47D',
          400: '#F5C75B',
          500: '#E09F3E', // warm saffron gold
          600: '#C77A1D',
          700: '#9C580F',
        },
        kumaon: {
          pine: '#5C7457',
          forest: '#3F533B',
          sage: '#8BA086',
          mist: '#D5DFD3',
          sandstone: '#E8D8C4',
        },
        charcoal: {
          DEFAULT: '#2A1E22',
          soft: '#4A3B40',
          muted: '#736368',
        }
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Playfair Display', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        script: ['"Pinyon Script"', '"Great Vibes"', 'cursive'],
        alex: ['"Alex Brush"', '"Pinyon Script"', 'cursive'],
        cinzel: ['"Cinzel Decorative"', 'serif'],
        devanagari: ['"Tiro Devanagari Hindi"', '"Noto Serif Devanagari"', 'serif'],
        hindi: ['"Tiro Devanagari Hindi"', '"Noto Serif Devanagari"', 'serif'],
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'float-slow': 'float 6s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: 1, transform: 'scale(1)' },
          '50%': { opacity: 0.85, transform: 'scale(1.03)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        }
      }
    },
  },
  plugins: [],
}
