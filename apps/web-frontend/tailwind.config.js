/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        custom: {
          'light-blue': '#51e2f5',
          'blue-green': '#9df9ef',
          'dusty-white': '#edf756',
          'pink-sand': '#ffa8B6',
        },
      },
    },
  },
  plugins: [],
}
