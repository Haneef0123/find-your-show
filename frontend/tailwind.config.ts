import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#5B8DBE",
          light: "#8AB4D7",
          dark: "#3D6B9E",
        },
        coral: {
          DEFAULT: "#F4A89E",
          light: "#F7C4BC",
          dark: "#E88476",
        },
        navy: {
          DEFAULT: "#1E3A5F",
          light: "#2D4F7F",
          dark: "#0F1D30",
        },
        cream: {
          DEFAULT: "#F5F1E8",
          light: "#FDFCF9",
          dark: "#E8E4DB",
        },
      },
      fontFamily: {
        sans: ["Inter", "Poppins", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
