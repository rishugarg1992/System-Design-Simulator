/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        lb:    { bg: '#E6F1FB', fg: '#185FA5', border: '#B5D4F4' },
        cache: { bg: '#EAF3DE', fg: '#3B6D11', border: '#C0DD97' },
        queue: { bg: '#FAEEDA', fg: '#854F0B', border: '#FAC775' },
        db:    { bg: '#EEEDFE', fg: '#534AB7', border: '#CECBF6' },
        svc:   { bg: '#E1F5EE', fg: '#0F6E56', border: '#9FE1CB' },
        client:{ bg: '#FCEBEB', fg: '#A32D2D', border: '#F7C1C1' },
      },
    },
  },
  plugins: [],
}
