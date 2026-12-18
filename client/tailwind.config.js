/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#111210',
        surface: '#181916',
        elevated: '#20221E',
        accent: {
          DEFAULT: '#C6A15B',
          hover: '#D6B472',
          deep: '#A3813E',
          muted: 'rgba(198,161,91, 0.14)',
        },
        silver: '#D5D2CA',
        steel: '#A3A096',
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 18px 44px rgba(5, 6, 4, 0.55)',
        glow: '0 1px 2px rgba(5, 6, 4, 0.45), 0 8px 20px -10px rgba(198,161,91, 0.38)',
        'glow-lg': '0 0 0 4px rgba(214,180,114, 0.25)',
      },
      backgroundImage: {
        'brass-metallic': 'linear-gradient(135deg, #E2C68A 0%, #C6A15B 50%, #A3813E 100%)',
        'carbon-grid':
          'linear-gradient(rgba(244,242,237,0.022) 1px, transparent 1px), linear-gradient(90deg, rgba(244,242,237,0.022) 1px, transparent 1px)',
      },
    },
  },
  plugins: [],
};
