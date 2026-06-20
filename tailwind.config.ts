import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#f0f4ff",
          100: "#dbe4ff",
          200: "#bac8ff",
          500: "#1a3a6b",
          600: "#162f57",
          700: "#112444",
          800: "#0d1a31",
          900: "#080f1e",
        },
        gold: {
          400: "#f5c842",
          500: "#e6b800",
          600: "#cc9f00",
        },
      },
    },
  },
  plugins: [],
};

export default config;
