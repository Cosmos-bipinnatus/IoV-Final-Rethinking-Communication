/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#FFFFFF',
        surface: '#F8FAFC',
        border: '#E2E8F0',
        ink: '#0F172A',
        muted: '#64748B',
        wired: '#2563EB',
        wiredSoft: '#EFF6FF',
        wireless: '#EA580C',
        wirelessSoft: '#FFF7ED',
        link: '#0D9488',
        linkSoft: '#F0FDFA',
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Inter"', '"Noto Sans TC"', 'monospace'],
      },
    },
  },
  plugins: [],
};
