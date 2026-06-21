/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        board: {
          bg: "#FAF7F2",
          text: "#3D352F",
          textMuted: "#8B7E74",
          border: "#E8E1D5",
        },
        day: {
          0: "#FFF3B0",
          1: "#FFD6E0",
          2: "#C7F0DB",
          3: "#B8E3FF",
          4: "#E0D3FF",
          5: "#FFE0B8",
          6: "#D8F5C8",
        },
      },
      fontFamily: {
        display: ['Quicksand', 'system-ui', 'sans-serif'],
        body: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        fadeOut: {
          '0%': { opacity: '1', transform: 'scale(1)' },
          '100%': { opacity: '0', transform: 'scale(0.9)' },
        },
        floatUp: {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-4px)' },
        },
        pulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.3s ease-out',
        fadeOut: 'fadeOut 0.2s ease-in forwards',
        floatUp: 'floatUp 0.2s ease-out forwards',
      },
      boxShadow: {
        'sticky': '2px 3px 8px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.08)',
        'sticky-hover': '4px 6px 16px rgba(0,0,0,0.18), 0 2px 4px rgba(0,0,0,0.12)',
      },
    },
  },
  plugins: [],
};
