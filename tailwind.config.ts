import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body: ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-dm-mono)', 'monospace'],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        cream: {
          50: '#fdfcf8',
          100: '#f9f6ef',
          200: '#f2ece0',
          300: '#e8dece',
        },
        forest: {
          50: '#f0f4f0',
          100: '#d9e5d9',
          200: '#b3ccb3',
          300: '#8db38d',
          400: '#669966',
          500: '#4d7a4d',
          600: '#3d6b3d',
          700: '#2d5a2d',
          800: '#1e3d1e',
          900: '#122412',
        },
        gold: {
          400: '#d4a853',
          500: '#c49a3c',
          600: '#a87e28',
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease forwards',
        'fade-in': 'fadeIn 0.4s ease forwards',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
