/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050D18',
          900: '#071426',
          850: '#0B1728',
          800: '#112238',
          700: '#1B3150',
          600: '#27446B',
          500: '#3A5F91',
        },
        emerald: {
          glow: '#00D68F',
          DEFAULT: '#00D68F',
          dark: '#00A86B',
          light: '#2FE5A7',
        },
        neon: {
          green: '#7CFFB2',
          cyan: '#20D9F5',
        },
        slate: {
          text: '#A8B5C7',
          dim: '#627792',
          border: '#1F334E',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-emerald': '0 0 25px -3px rgba(0, 214, 143, 0.35)',
        'glow-cyan': '0 0 25px -3px rgba(32, 217, 245, 0.35)',
        'glow-neon': '0 0 35px -5px rgba(124, 255, 178, 0.4)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
