/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      keyframes: {
        rollPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(0.94)', opacity: '0.7' },
        },
      },
      animation: {
        'roll-pulse': 'rollPulse 0.3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
