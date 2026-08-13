import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "on-primary": "#003737",
        "inverse-primary": "#006a6a",
        "outline-variant": "#3a4a49",
        "background-matte": "#000000",
        "primary-fixed": "#00fbfb",
        "primary": "#ffffff",
        "outline": "#839493",
        "error-container": "#93000a",
        "text-muted": "#888888",
        "neon-cyan-glow": "rgba(0, 255, 255, 0.4)",
        "tertiary-container": "#e4e2e1",
        "surface-container-low": "#1c1b1b",
        "surface-variant": "#353534",
        "tertiary-fixed": "#e4e2e1",
        "on-error-container": "#ffdad6",
        "on-secondary-fixed": "#1a1c1c",
        "on-secondary": "#2f3131",
        "surface-container-highest": "#353534",
        "primary-fixed-dim": "#00dddd",
        "on-secondary-container": "#b4b5b5",
        "on-background": "#e5e2e1",
        "secondary-fixed-dim": "#c6c6c7",
        "on-primary-fixed": "#002020",
        "secondary-fixed": "#e2e2e2",
        "surface": "#131313",
        "on-tertiary-container": "#656464",
        "on-primary-container": "#007070",
        "on-error": "#690005",
        "on-surface": "#e5e2e1",
        "on-primary-fixed-variant": "#004f4f",
        "surface-container-lowest": "#0e0e0e",
        "primary-container": "#00fbfb",
        "error": "#ffb4ab",
        "background": "#131313",
        "on-tertiary": "#303030",
        "surface-container": "#201f1f",
        "on-surface-variant": "#b9cac9",
        "on-tertiary-fixed-variant": "#474747",
        "surface-tint": "#00dddd",
        "tertiary": "#ffffff",
        "on-secondary-fixed-variant": "#454747",
        "secondary": "#c6c6c7",
        "secondary-container": "#454747",
        "on-tertiary-fixed": "#1b1c1c",
        "inverse-on-surface": "#313030",
        "inverse-surface": "#e5e2e1",
        "surface-container-high": "#2a2a2a",
        "surface-dim": "#131313",
        "tertiary-fixed-dim": "#c8c6c6",
        "grid-line": "#333333",
        "surface-bright": "#3a3939"
      },
      borderRadius: {
        DEFAULT: "0.25rem",
        lg: "0.5rem",
        xl: "0.75rem",
        full: "9999px"
      },
      spacing: {
        "margin-md": "32px",
        "grid-unit": "8px",
        "gutter": "24px",
        "margin-sm": "16px",
        "container-max": "1200px",
        "margin-lg": "64px"
      },
      fontFamily: {
        "body-md": ["var(--font-jetbrains-mono)"],
        "display-hero-mobile": ["var(--font-space-grotesk)"],
        "headline-lg": ["var(--font-space-grotesk)"],
        "headline-md": ["var(--font-space-grotesk)"],
        "display-hero": ["var(--font-space-grotesk)"],
        "body-lg": ["var(--font-jetbrains-mono)"],
        "label-sm": ["var(--font-jetbrains-mono)"],
        "sans": ["var(--font-jetbrains-mono)"],
        "display": ["var(--font-space-grotesk)"]
      },
      fontSize: {
        "body-md": ["16px", { lineHeight: "1.6", fontWeight: "400" }],
        "display-hero-mobile": ["32px", { lineHeight: "1.1", fontWeight: "700" }],
        "headline-lg": ["32px", { lineHeight: "1.2", letterSpacing: "0.05em", fontWeight: "500" }],
        "headline-md": ["24px", { lineHeight: "1.2", fontWeight: "500" }],
        "display-hero": ["48px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "1.6", fontWeight: "400" }],
        "label-sm": ["12px", { lineHeight: "1.4", letterSpacing: "0.1em", fontWeight: "500" }]
      },
      boxShadow: {
        neon: "0 0 15px rgba(0, 255, 255, 0.3)",
      }
    },
  },
  plugins: [tailwindcssAnimate, require("@tailwindcss/forms"), require("@tailwindcss/container-queries")],
};

export default config;
