import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17202a",
        leaf: "#2f7d5a",
        sun: "#f3b340",
        coral: "#de6b48",
      },
      boxShadow: {
        soft: "0 20px 50px rgba(23, 32, 42, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
