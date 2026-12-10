/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bgWarm: '#F5F3ED',       // Ivory
        textDark: '#0B0B0B',     // Carbon Black
        surfaceStone: '#EAE6DD', // Warm Ivory Stone
        greySecondary: '#6B6A66',
        borderSoft: '#DBD7CE',
        accentOlive: '#8A8F72',  // Brand Olive
        accentSand: '#C19A6B',   // Brand Sand
      },
      fontFamily: {
        sans: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],
        display: ['var(--font-montserrat)', 'Montserrat', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
