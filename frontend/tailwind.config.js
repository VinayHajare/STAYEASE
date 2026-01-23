/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        'primary-dark': '#2563eb',
        secondary: '#64748b',
        accent: '#06b6d4',
        danger: '#ef4444',
        warning: '#f59e0b',
        success: '#22c55e',
        info: '#0ea5e9',
        background: '#ffffff',
        surface: '#f3f4f6',
        border: '#e5e7eb',
        'text-primary': '#1e293b',
        'text-secondary': '#475569',
        'text-muted': '#6b7280',
        'text-light': '#9ca3af',
      },
      radius: {
        DEFAULT: '0.5rem',
      },
      shadow: {
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.1)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
}
