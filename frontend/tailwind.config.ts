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
        // New minimal professional palette
        slate: {
          DEFAULT: "#64748B",
          light: "#94A3B8",
          dark: "#475569",
        },
        dark: {
          DEFAULT: "#1E293B",
          light: "#334155",
          dark: "#0F172A",
        },
        mint: {
          DEFAULT: "#C8E6C9",
          light: "#E8F5E9",
          dark: "#A5D6A7",
        },
        lavender: {
          DEFAULT: "#D1C4E9",
          light: "#E1D9F2",
          dark: "#B39DDB",
        },
        rose: {
          DEFAULT: "#F8BBD0",
          light: "#FCE4EC",
          dark: "#F48FB1",
        },
        blush: {
          DEFAULT: "#FDE2E4",
          light: "#FFF0F1",
          dark: "#FECDD3",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      letterSpacing: {
        tighter: "-0.02em",
        tight: "-0.01em",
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
