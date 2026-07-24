/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      opacity: {
        '3':  '0.03',
        '8':  '0.08',
        '15': '0.15',
      },
      colors: {
        eco: {
          50:  '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        cyber: {
          50:  '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4',
          600: '#0891b2',
          700: '#0e7490',
          800: '#155e75',
          900: '#164e63',
        },
        neon: {
          green:  '#00ff88',
          blue:   '#00d4ff',
          purple: '#8b5cf6',
          orange: '#ff6b35',
        },
        glass: {
          white: 'rgba(255,255,255,0.08)',
          dark:  'rgba(0,0,0,0.4)',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['JetBrains Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      backgroundImage: {
        'eco-gradient':    'linear-gradient(135deg, #0a0f1e 0%, #0d1f2d 50%, #0a1a0f 100%)',
        'card-gradient':   'linear-gradient(135deg, rgba(0,200,150,0.1) 0%, rgba(0,180,255,0.1) 100%)',
        'hero-gradient':   'linear-gradient(135deg, #00ff88 0%, #00d4ff 50%, #8b5cf6 100%)',
        'glow-green':      'radial-gradient(circle, rgba(0,255,136,0.15) 0%, transparent 70%)',
        'glow-blue':       'radial-gradient(circle, rgba(0,212,255,0.15) 0%, transparent 70%)',
      },
      boxShadow: {
        'glass':      '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
        'neon-green': '0 0 20px rgba(0,255,136,0.4), 0 0 40px rgba(0,255,136,0.2)',
        'neon-blue':  '0 0 20px rgba(0,212,255,0.4), 0 0 40px rgba(0,212,255,0.2)',
        'card':       '0 4px 24px rgba(0,0,0,0.4)',
        'glow':       '0 0 60px rgba(0,200,150,0.3)',
      },
      animation: {
        'pulse-slow':   'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'float':        'float 6s ease-in-out infinite',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
        'scan':         'scan 2s linear infinite',
        'data-flow':    'dataFlow 3s linear infinite',
        'spin-slow':    'spin 8s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0,255,136,0.4)' },
          '50%':      { boxShadow: '0 0 40px rgba(0,255,136,0.8)' },
        },
        scan: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        dataFlow: {
          '0%':   { backgroundPosition: '0% 50%' },
          '100%': { backgroundPosition: '100% 50%' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
