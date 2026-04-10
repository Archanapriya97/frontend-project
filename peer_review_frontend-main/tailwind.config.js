/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          paper: "#F3EFE6",
          ink: "#1F2D2F",
          sea: "#6DB7B2",
          amber: "#E2A750",
          coral: "#D76957",
        },
      },
      fontFamily: {
        sans: ["Manrope", "sans-serif"],
        display: ["Sora", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 40px rgba(24, 33, 35, 0.14)",
      },
      backgroundImage: {
        mesh:
          "radial-gradient(at 20% 15%, rgba(109,183,178,0.35), transparent 40%), radial-gradient(at 85% 0%, rgba(226,167,80,0.28), transparent 40%), radial-gradient(at 80% 85%, rgba(215,105,87,0.25), transparent 38%)",
      },
      keyframes: {
        riseIn: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        riseIn: "riseIn 0.5s ease-out both",
      },
    },
  },
  plugins: [],
}

