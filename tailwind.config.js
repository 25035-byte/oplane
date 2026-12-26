/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eff3fb',
          100: '#dbe4f6',
          200: '#b9cbed',
          300: '#8aa6de',
          400: '#547bcb',
          500: '#3258b6',
          600: '#24439a',
          700: '#1e357b',
          800: '#172554',
          900: '#111b3d',
        },
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        popover: '0 10px 30px rgba(15, 23, 42, 0.10)',
      },
      borderRadius: {
        card: '10px',
      },
    },
  },
  plugins: [],
}
