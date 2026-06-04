/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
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
          50: "#f0f4ff",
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
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        sm: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        md: "0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.05)",
        lg: "0 10px 15px -3px rgb(0 0 0 / 0.07), 0 4px 6px -4px rgb(0 0 0 / 0.05)",
        xl: "0 20px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.04)",
        dialog: "0 25px 65px -12px rgb(0 0 0 / 0.18)",
        glow: "0 0 40px -8px rgb(61 82 213 / 0.35)",
        "glow-sm": "0 0 20px -4px rgb(61 82 213 / 0.25)",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        fadeInUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideUp: { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideDown: { from: { opacity: "0", transform: "translateY(-8px) scale(0.98)" }, to: { opacity: "1", transform: "translateY(0) scale(1)" } },
        scaleIn: { from: { opacity: "0", transform: "scale(0.95)" }, to: { opacity: "1", transform: "scale(1)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        float: { "0%, 100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-6px)" } },
        pulseSoft: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.7" } },
        pingSoft: { "0%": { transform: "scale(1)", opacity: "0.8" }, "75%, 100%": { transform: "scale(1.8)", opacity: "0" } },
        marqueeRtl: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "fade-in-up": "fadeInUp 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        "slide-up": "slideUp 0.3s ease-out",
        "slide-down": "slideDown 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
        "scale-in": "scaleIn 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
        shimmer: "shimmer 2s linear infinite",
        float: "float 4s ease-in-out infinite",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        "ping-soft": "pingSoft 1.5s cubic-bezier(0, 0, 0.2, 1) infinite",
        "marquee-rtl": "marqueeRtl linear infinite",
      },
    },
  },
  plugins: [],
};
