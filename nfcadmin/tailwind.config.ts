import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        nfc: {
          green: '#008751',
          dark: '#063b29',
          ink: '#17231d',
          mist: '#f3f7f4',
        },
      },
    },
  },
  plugins: [],
};

export default config;
