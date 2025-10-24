import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        coral: '#ff5858',
        charcoal: '#262626',
        slate: '#414141',
        paper: '#f5f5f7',
      },
      boxShadow: {
        soft: '0 12px 30px rgba(0,0,0,0.08)',
        card: '7px 5px 10px rgba(0,0,0,0.333)',
      },
      borderRadius: {
        xl: '16px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
}

export default config

