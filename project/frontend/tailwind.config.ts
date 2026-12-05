import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";
import tailwindcssContainerQueries from "@tailwindcss/container-queries";
import tailwindcssForms from "@tailwindcss/forms";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "brand-blue": "#0056D2",
        "brand-blue-hover": "#0043A6",
        "text-primary": "#1F1F1F",
        "text-secondary": "#666666",
        "bg-light": "#FFFFFF",
        "bg-gray": "#F5F5F5",
        "bg-gray-dark": "#EBEBEB",
        "border-color": "#E5E5E5",
        "error": "#D93025",
        "error-bg": "#FCE8E6",
        "success": "#0D8246",
        "success-bg": "#E6F4EA",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 4px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
        header: "0 1px 3px rgba(0,0,0,0.1)",
      },
      borderRadius: {
        DEFAULT: "0.375rem",
        md: "0.5rem",
        lg: "0.75rem",
      }
    },
  },
  plugins: [tailwindcssAnimate, tailwindcssForms, tailwindcssContainerQueries],
};

export default config;
