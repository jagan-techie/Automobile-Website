/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0D0E11',
        surface: '#14161B',
        elevated: '#1B1E25',
        accent: {
          DEFAULT: '#D95A2B',
          hover: '#E86D3F',
          deep: '#B5451D',
          muted: 'rgba(217,90,43, 0.14)',
        },
        silver: '#D1D5DC',
        steel: '#9DA3AE',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 18px 44px rgba(3, 6, 12, 0.55)',
        glow: '0 1px 2px rgba(3, 6, 12, 0.45), 0 8px 20px -10px rgba(217,90,43, 0.4)',
        'glow-lg': '0 0 0 4px rgba(232,109,63, 0.25)',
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
