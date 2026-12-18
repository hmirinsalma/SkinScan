/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Nouvelle Palette Violette/Lavande
        'primary': {
          50: '#F4EFF3',   // Blanc cassé
          100: '#DCD3E0',  // Lavande clair
          200: '#B7AFC9',  // Lavande
          300: '#8A82A6',  // Violet moyen
          400: '#585272',  // Violet foncé
          500: '#3A3550',  // Violet très foncé
        },
        
        // Backgrounds
        'light-bg': '#F4EFF3',
        'light-surface': '#FFFFFF',
        'light-border': '#DCD3E0',
        
        // Texte
        'text-primary': '#3A3550',
        'text-secondary': '#585272',
        'text-muted': '#8A82A6',
        
        // Accents
        'accent-green': '#22C55E',
        'accent-orange': '#F59E0B',
        'accent-red': '#EF4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      borderRadius: {
        'modern': '1rem',
        'modern-lg': '1.5rem',
        'modern-xl': '2rem',
      },
      boxShadow: {
        'modern-sm': '0 1px 2px 0 rgb(0 0 0 / 0.3)',
        'modern-md': '0 4px 6px -1px rgb(0 0 0 / 0.5)',
        'modern-lg': '0 10px 15px -3px rgb(0 0 0 / 0.6)',
        'modern-xl': '0 20px 25px -5px rgb(0 0 0 / 0.7)',
      },
      backdropBlur: {
        'modern': '20px',
      },
    },
  },
  plugins: [],
}
