/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0B0E14',
        surface: '#11161F',
        elevated: '#171E2B',
        accent: {
          DEFAULT: '#3B82F6',
          hover: '#60A5FA',
          deep: '#1D4ED8',
          muted: 'rgba(59, 130, 246, 0.14)',
        },
        silver: '#D1D9E6',
        steel: '#9AA6B8',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 18px 44px rgba(3, 6, 12, 0.55)',
        glow: '0 1px 2px rgba(3, 6, 12, 0.45), 0 8px 20px -10px rgba(59, 130, 246, 0.4)',
        'glow-lg': '0 0 0 4px rgba(96, 165, 250, 0.25)',
      },
      backgroundImage: {
        'orange-metallic': 'linear-gradient(135deg, #FF7138 0%, #FF5A1F 50%, #C83C0C 100%)',
        'carbon-grid':
          'linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
