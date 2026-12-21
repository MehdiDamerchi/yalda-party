/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        yalda: {
          red: "#c0392b",
          green: "#1e7a4d",
          cream: "#fdf6ec",
          gold: "#d4a017",
          pink: "#f4b6c2",
          ink: "#2b1a1a",
          darkBg: "#1a1412",
          darkCard: "#2b2220",
          darkInk: "#f5ede2",
        },
      },
      fontFamily: { sans: ["Vazirmatn", "Tahoma", "sans-serif"] },
      boxShadow: {
        soft: "0 8px 24px rgba(43,26,26,0.08)",
        card: "0 12px 32px rgba(43,26,26,0.12)",
      },
      borderRadius: { xl2: "1.25rem" },
    },
  },
  plugins: [],
};
