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
          DEFAULT: "#5B8FE5",
          light: "#7FA8F5",
          dark: "#3D6FBE",
        },
        coral: {
          DEFAULT: "#FF9580",
          light: "#FFB3A0",
          dark: "#E67760",
        },
        navy: {
          DEFAULT: "#1E2A47",
          light: "#2D4366",
          dark: "#0F1524",
        },
        lightblue: {
          DEFAULT: "#A3D5E8",
          light: "#C5E5F2",
          dark: "#7CBFD8",
        },
        cream: {
          DEFAULT: "#F5EFE7",
          light: "#FBF8F3",
          dark: "#EAE2D8",
        },
        peach: {
          DEFAULT: "#FFB8A8",
          light: "#FFD0C3",
          dark: "#FF9E8A",
        },
      },
      fontFamily: {
        sans: ["Inter", "Poppins", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px rgba(0, 0, 0, 0.08)",
        medium: "0 8px 30px rgba(0, 0, 0, 0.12)",
        large: "0 12px 40px rgba(0, 0, 0, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
