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
        border: "hsl(214, 20%, 90%)",
        background: "hsl(0, 0%, 100%)",
        foreground: "hsl(215, 25%, 12%)",
        muted: {
          DEFAULT: "hsl(210, 20%, 97%)",
          foreground: "hsl(215, 14%, 48%)",
        },
        primary: {
          50:  "#f0f4ff",
          100: "#e0eaff",
          200: "#c7d8ff",
          300: "#a4bcff",
          400: "#7b97ff",
          500: "#5570f1",
          600: "#3d52d5",
          700: "#3040b8",
          800: "#2b3895",
          900: "#283475",
          DEFAULT: "#3d52d5",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#f0f4ff",
          foreground: "#3d52d5",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#ffffff",
        },
        success: {
          DEFAULT: "#22c55e",
          foreground: "#ffffff",
        },
        warning: {
          DEFAULT: "#f59e0b",
          foreground: "#ffffff",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.75rem",
        "2xl": "1rem",
      },
      boxShadow: {
        xs:     "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        sm:     "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        md:     "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
        lg:     "0 10px 15px -3px rgb(0 0 0 / 0.07), 0 4px 6px -4px rgb(0 0 0 / 0.05)",
        dialog: "0 20px 60px -10px rgb(0 0 0 / 0.15)",
      },
      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideUp: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        scaleIn: { from: { opacity: "0", transform: "scale(0.96)" }, to: { opacity: "1", transform: "scale(1)" } },
      },
      animation: {
        "fade-in":  "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.25s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
