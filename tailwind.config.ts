import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        pravi: {
          navy: '#17365D',
          deep: '#102A43',
          blue: '#285A8E',
          saffron: '#D99A2B',
          bg: '#F5F7FA',
          white: '#FFFFFF',
          text: '#182230',
          muted: '#5E6B7A',
          border: '#D8DEE6',
          success: '#2E7D32',
          warning: '#A15C00',
          error: '#B42318',
        },
        gov: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#38a9f6',
          500: '#0e8ce4',
          600: '#17365D',
          700: '#102A43',
          800: '#0c3f6d',
          900: '#082848',
        }
      },
      fontFamily: {
        sans: ['Noto Sans', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      maxWidth: {
        'page': '1440px',
      }
    },
  },
  plugins: [],
} satisfies Config;
