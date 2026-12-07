/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#0B2E5B",
          deep: "#071E3D",
          mid: "#1D4E89",
        },
        brand: {
          red: "#C4161C",
          dark: "#9B1016",
        },
        mist: "#F4F8FC",
        sky: "#E7F2FB",
      },
      fontFamily: {
        sans: ["Source Sans 3", "Noto Sans Tamil", "sans-serif"],
        display: ["Fraunces", "Noto Sans Tamil", "serif"],
      },
      boxShadow: {
        soft: "0 16px 40px rgba(11, 46, 91, 0.08)",
      },
    },
  },
  plugins: [],
};
