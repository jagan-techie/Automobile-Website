/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#060B16',
        surface: '#0E172B',
        elevated: '#162440',
        accent: {
          DEFAULT: '#D8B153',
          hover: '#ECCA6E',
          deep: '#B0882C',
          muted: 'rgba(216,177,83, 0.16)',
        },
        silver: '#CCD5E3',
        steel: '#96A5BD',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 22px 54px rgba(2, 6, 18, 0.65)',
        glow: '0 1px 2px rgba(2, 6, 18, 0.55), 0 10px 26px -10px rgba(216,177,83, 0.45)',
        'glow-lg': '0 0 0 4px rgba(236,202,110, 0.28)',
      },
      backgroundImage: {
        'brass-metallic': 'linear-gradient(135deg, #F3DC96 0%, #D8B153 50%, #B0882C 100%)',
        'carbon-grid':
          'linear-gradient(rgba(216,177,83,0.032) 1px, transparent 1px), linear-gradient(90deg, rgba(216,177,83,0.032) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
