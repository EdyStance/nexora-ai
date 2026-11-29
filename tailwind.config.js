/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nexora: {
          background: "#080b12",
          panel: "#151c29",
          blue: "#2563eb"
        }
      }
    }
  },
  plugins: [],
};
