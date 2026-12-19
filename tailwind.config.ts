import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-fredoka)", "sans-serif"],
        sans: ["var(--font-nunito)", "sans-serif"],
      },
      colors: {
        night: {
          deep: "#0B1026",
          mid: "#131B3A",
          soft: "#1E2852",
        },
        moon: {
          gold: "#FFD166",
          soft: "#FFE599",
        },
      },
    },
  },
  plugins: [],
};
export default config;
