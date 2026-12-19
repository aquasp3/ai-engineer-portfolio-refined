import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      colors: {
        "page-bg": "var(--page-bg)",
        surface: "var(--surface)",
        "surface-subtle": "var(--surface-subtle)",
        ink: "var(--ink)",
        "muted-ink": "var(--muted-ink)",
        "border-token": "var(--border)",
        "border-subtle": "var(--border-subtle)",
        "accent-hover": "var(--accent-hover)",
        "accent-text": "var(--accent-text)",
        gold: "var(--gold)",
        ok: "var(--ok)",
        border: "var(--border)",
        input: "var(--border)",
        ring: "var(--gold)",
        background: "var(--page-bg)",
        foreground: "var(--ink)",
        primary: {
          DEFAULT: "var(--accent)",
          foreground: "#FFF0DC",
        },
        secondary: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        destructive: {
          DEFAULT: "var(--accent)",
          foreground: "#FFF0DC",
        },
        muted: {
          DEFAULT: "var(--surface-subtle)",
          foreground: "var(--muted-ink)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "#FFF0DC",
        },
        popover: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        sidebar: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
          primary: "var(--accent)",
          "primary-foreground": "#FFF0DC",
          accent: "var(--surface-subtle)",
          "accent-foreground": "var(--ink)",
          border: "var(--border)",
          ring: "var(--gold)",
        },
      },
      borderRadius: {
        none: "0px",
        sm: "0px",
        DEFAULT: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        "2xl": "0px",
        "3xl": "0px",
        full: "9999px",
      },
      transitionTimingFunction: {
        out: "var(--ease-out)",
        "in-out": "var(--ease-in-out)",
        spring: "var(--ease-spring)",
      },
      transitionDuration: {
        fast: "var(--d-fast)",
        base: "var(--d-base)",
        slow: "var(--d-slow)",
        page: "var(--d-page)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [tailwindcssAnimate],
} satisfies Config;
