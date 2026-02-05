/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Background colors
        'bg-deep': '#0a1015',
        'bg-surface': '#1a2a35',
        'bg-elevated': '#253545',

        // UI colors
        'primary': '#00ff88',
        'accent': '#00ffff',
        'error': '#ff4444',
        'warning': '#ffaa00',
        'text-dim': '#88aacc',
        'grid-border': '#2a3a45',

        // Resource colors
        'atp': '#ffff00',
        'proteins': '#6699ff',
        'waste': '#666655',
        'glucose': '#ffcc00',
        'oxygen': '#00ccff',
        'gold': '#ffd700',

        // Building colors
        'mitochondria': '#ff8800',
        'conveyor': '#556677',
        'splitter': '#00cccc',
        'merger': '#cc00cc',
        'ribosome': '#6699ff',

        // Extra resource colors
        'amino-acid': '#66cc66',
        'raw-protein': '#9966ff',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      borderRadius: {
        'sm': '4px',
        'md': '8px',
        'lg': '12px',
      },
      spacing: {
        'xs': '5px',
        'sm': '10px',
        'md': '15px',
        'lg': '20px',
        'xl': '30px',
      },
      animation: {
        'star-pop': 'star-pop 0.3s ease forwards',
        'pulse-glow': 'pulse-glow 0.8s ease-in-out infinite alternate',
      },
      keyframes: {
        'star-pop': {
          '0%': { transform: 'scale(0)' },
          '50%': { transform: 'scale(1.3)' },
          '100%': { transform: 'scale(1)' },
        },
        'pulse-glow': {
          '0%': { transform: 'scale(0.9)', opacity: '0.8' },
          '100%': { transform: 'scale(1.1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
