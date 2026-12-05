/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          950: "#081c12",
          900: "#0f2b1c",
          800: "#153a26",
          700: "#1f4d33",
          600: "#2a6142",
        },
        gold: {
          DEFAULT: "#f5c542",
          300: "#ffe08a",
          400: "#f8d15f",
          500: "#f5c542",
          600: "#d9a92c",
        },
        cream: {
          DEFAULT: "#fff6e0",
          200: "#fffaf0",
          300: "#f7e8c8",
          400: "#e8d4ae",
        },
        candy: {
          DEFAULT: "#d64545",
          200: "#ffc4c4",
          400: "#e56060",
          500: "#d64545",
          600: "#b83535",
          700: "#8f2626",
        },
      },
      fontFamily: {
        sans: ["var(--font-app)"],
        display: ["var(--font-app)"],
      },
      borderRadius: {
        "4xl": "2rem",
      },
      boxShadow: {
        card: "0 18px 45px -20px rgba(0, 0, 0, 0.65)",
        gold: "0 14px 30px -12px rgba(245, 197, 66, 0.55)",
        candy: "0 18px 40px -18px rgba(214, 69, 69, 0.7)",
      },
      keyframes: {
        snow: {
          "0%": { transform: "translate3d(0, -10vh, 0) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "var(--flake-opacity, 0.3)" },
          "90%": { opacity: "var(--flake-opacity, 0.3)" },
          "100%": { transform: "translate3d(24px, 110vh, 0) rotate(160deg)", opacity: "0" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(245, 197, 66, 0.6)" },
          "70%": { boxShadow: "0 0 0 18px rgba(245, 197, 66, 0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(245, 197, 66, 0)" },
        },
        sparkle: {
          "0%": { transform: "translate(-50%, -50%) scale(0.4)", opacity: "1" },
          "100%": {
            transform: "translate(var(--dx), var(--dy)) scale(1) rotate(var(--rot))",
            opacity: "0",
          },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px) scale(0.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        sheetUp: {
          "0%": { opacity: "0", transform: "translateY(28px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        popIn: {
          "0%": { transform: "scale(0.7)", opacity: "0" },
          "70%": { transform: "scale(1.06)" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        snow: "snow linear infinite",
        floaty: "floaty 3s ease-in-out infinite",
        pulseRing: "pulseRing 1.8s ease-out infinite",
        sparkle: "sparkle 900ms ease-out forwards",
        fadeUp: "fadeUp 260ms ease-out both",
        sheetUp: "sheetUp 260ms cubic-bezier(0.22, 1, 0.36, 1) both",
        shimmer: "shimmer 1.4s linear infinite",
        popIn: "popIn 240ms cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
