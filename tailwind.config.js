import daisyui from 'daisyui'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Chakra Petch"', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(45,255,143,.45)',
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    logs: false,
    themes: [
      {
        argos: {
          'color-scheme': 'dark',
          primary: '#2dff8f',
          'primary-content': '#02140a',
          secondary: '#0f9d5c',
          accent: '#b8ff5a',
          neutral: '#0a140f',
          'base-100': '#050a07',
          'base-200': '#08110c',
          'base-300': '#0d1c14',
          'base-content': '#d8fbe8',
          info: '#5ad1ff',
          success: '#2dff8f',
          warning: '#ffc857',
          error: '#ff5d73',
          '--rounded-box': '1rem',
          '--rounded-btn': '0.65rem',
        },
      },
    ],
  },
}
