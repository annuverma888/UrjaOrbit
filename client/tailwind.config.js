/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Preserved Existing RenewTech Palettes
        renew: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
          950: '#052e16',
        },
        navy: {
          800: '#1e293b',
          900: '#0f172a',
          950: '#090d16',
        },
        solar: {
          50: '#fffbeb',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        wind: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        // Deep Navy, Deep Emerald, Forest, Vibrant Lime & Off-White tokens for UrjaOrbit
        orbit: {
          navy: '#081322',
          deep: '#0d1f33',
          forest: '#064e3b',
          emerald: '#059669',
          lime: '#84cc16',
          limeBright: '#a3e635',
          offwhite: '#f7faf8',
          mint: '#d1fae5',
          mist: '#ecfdf5',
        },
        // Semantic Token Aliases
        brand: {
          primary: '#16a34a', // renew-600
          hover: '#15803d',   // renew-700
          light: '#f0fdf4',   // renew-50
          dark: '#14532d',    // renew-900
          navy: '#0f172a',    // navy-900
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(11, 25, 44, 0.04)',
        'xs': '0 1px 3px 0 rgba(11, 25, 44, 0.05), 0 1px 2px -1px rgba(11, 25, 44, 0.03)',
        'soft': '0 4px 16px -4px rgba(11, 25, 44, 0.06), 0 2px 6px -2px rgba(11, 25, 44, 0.04)',
        'elevated': '0 18px 40px -16px rgba(11, 25, 44, 0.14), 0 6px 14px -6px rgba(11, 25, 44, 0.06)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.03)',
        'card-hover': '0 14px 30px -10px rgba(5, 150, 105, 0.14), 0 6px 14px -6px rgba(11, 25, 44, 0.07)',
        'emerald-glow': '0 10px 24px -8px rgba(5, 150, 105, 0.42), 0 4px 10px -4px rgba(16, 185, 129, 0.22)',
        'lime-glow': '0 10px 26px -8px rgba(132, 204, 22, 0.42), 0 4px 10px -4px rgba(5, 150, 105, 0.25)',
        'forest-elevated': '0 24px 50px -18px rgba(6, 78, 59, 0.35), 0 8px 20px -8px rgba(8, 19, 34, 0.28)',
        'dropdown': '0 14px 36px -8px rgba(11, 25, 44, 0.14), 0 4px 10px -3px rgba(11, 25, 44, 0.06)',
      },
    },
  },
  plugins: [],
};
