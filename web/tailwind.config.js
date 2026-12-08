/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Figtree Variable"', 'Figtree', 'system-ui', 'sans-serif'] },
      colors: {
        ink: '#0a0b0b',
        panel: '#131415',
        raised: '#1b1d1e',
        hover: '#242729',
        line: 'rgba(255,255,255,0.08)',
        fg: '#f2f4f3',
        muted: '#9ba4a0',
        faint: '#6b7471',
        brand: { DEFAULT: '#1ed760', dim: '#17a84a', deep: '#0d3b1e' },
        violet: '#9887ef',
        amber: '#d28e05',
        rose: '#e24d8b',
        sky: '#338ced',
        flame: '#e76624',
        aqua: '#00a888',
      },
      boxShadow: { glow: '0 0 0 1px rgba(30,215,96,.35), 0 8px 40px -8px rgba(30,215,96,.35)' },
      keyframes: {
        shimmer: { '0%': { backgroundPosition: '-400px 0' }, '100%': { backgroundPosition: '400px 0' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(6px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { shimmer: 'shimmer 1.4s linear infinite', rise: 'rise .35s ease-out both' },
    },
  },
  plugins: [],
}
