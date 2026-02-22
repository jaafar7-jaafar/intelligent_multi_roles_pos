/** @type {import('tailwindcss').Config} */
module.exports = {
  // This tells Tailwind WHERE to look for class names in our project files
  // so it only includes the CSS classes we actually use (smaller file size)
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
