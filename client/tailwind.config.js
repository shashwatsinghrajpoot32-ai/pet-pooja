/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF7F50",
          50: "#fff4ef",
          100: "#ffe8d9",
          200: "#ffc9a8",
          300: "#ffa476",
          400: "#ff8f5c",
          500: "#FF7F50",
          600: "#e86230",
          700: "#c44b20",
          800: "#9e3a18",
          900: "#7a2c10",
        },
        secondary: {
          DEFAULT: "#2C3338",
          light: "#4A5568",
        },
        background: "#FDFBF7",
        cream: "#FFF8F3",
        success: "#22C55E",
        warning: "#F59E0B",
        error: "#EF4444",
      },
      fontFamily: {
        sans: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'card': '0 2px 12px rgba(0,0,0,0.06)',
        'card-hover': '0 8px 32px rgba(0,0,0,0.12)',
        'primary': '0 4px 20px rgba(255,127,80,0.35)',
      },
      backgroundImage: {
        'hero-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FF7F50' fill-opacity='0.04'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
