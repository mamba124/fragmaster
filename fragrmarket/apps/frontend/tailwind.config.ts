import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fdf4f0",
          100: "#fbe4d8",
          200: "#f6c8b1",
          300: "#f0a47f",
          400: "#e8774d",
          500: "#e05a2b",
          600: "#d14520",
          700: "#ad361c",
          800: "#8b2d1d",
          900: "#71281a",
          950: "#3d110b",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
