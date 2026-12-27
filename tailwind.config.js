/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f7fafa",
        surface: "#ffffff",
        ink: "#061826",
        brand: "#0b4778",
        teal: "#75d7cf",
        mist: "#e3f4f2",
        steel: "#4b5f6e",
        line: "#d2dde2",
        danger: "#a3271f"
      },
      fontFamily: {
        sans: ["Geist Variable", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["Geist Mono Variable", "ui-monospace", "monospace"]
      }
    }
  },
  plugins: []
};
