export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        amber: {
          500: '#FFC107',
          600: '#FFB300',
          700: '#FFA000',
        },
        orange: {
          500: '#FF9800',
          600: '#FB8C00',
          700: '#F57C00',
        },
      },
    },
  },
  plugins: [],
}