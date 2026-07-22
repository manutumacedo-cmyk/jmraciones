import type { Config } from "tailwindcss";
import animatePlugin from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          900: "#142A18",
          700: "#1E3D22",
          600: "#2A4F2E",
        },
        lime: {
          500: "#A8D93B",
          600: "#93C42C",
          100: "#EAF5D0",
        },
        marigold: {
          500: "#E8A23A",
          600: "#D18F26",
        },
        cream: {
          50: "#FAF8F2",
        },
        ink: {
          900: "#1A1D16",
          500: "#5C6355",
          200: "#DCE0D4",
        },
        // Estados — usados como text-danger/bg-danger/text-success/etc en
        // toda la app; existían como variable CSS pero nunca se habían
        // registrado como color de Tailwind, así que esas clases no hacían nada.
        success: "var(--color-success)",
        danger: "var(--color-danger)",
        warning: "var(--color-warning)",
        // Semantic aliases para shadcn/ui compatibility
        border: "var(--color-ink-200)",
        input: "var(--color-white)",
        ring: "var(--color-lime-500)",
        background: "var(--color-cream-50)",
        foreground: "var(--color-ink-900)",
        primary: {
          DEFAULT: "var(--color-lime-500)",
          foreground: "var(--color-forest-900)",
        },
        secondary: {
          DEFAULT: "var(--color-forest-700)",
          foreground: "var(--color-white)",
        },
        destructive: {
          DEFAULT: "#C0392B",
          foreground: "var(--color-white)",
        },
        muted: {
          DEFAULT: "var(--color-ink-500)",
          foreground: "var(--color-ink-200)",
        },
        accent: {
          DEFAULT: "var(--color-marigold-500)",
          foreground: "var(--color-forest-900)",
        },
        popover: {
          DEFAULT: "var(--color-white)",
          foreground: "var(--color-ink-900)",
        },
        card: {
          DEFAULT: "var(--color-white)",
          foreground: "var(--color-ink-900)",
        },
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"],
      },
      fontSize: {
        xs: "0.75rem",
        sm: "0.875rem",
        base: "1rem",
        lg: "1.125rem",
        xl: "1.25rem",
        "2xl": "1.5rem",
        "3xl": "1.875rem",
        "4xl": "2.25rem",
        "5xl": "3rem",
        "6xl": "3.5rem",
      },
      borderRadius: {
        sm: "6px",
        md: "12px",
        lg: "20px",
        full: "999px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(20, 42, 24, 0.08), 0 1px 2px rgba(20, 42, 24, 0.06)",
        "card-hover": "0 8px 20px rgba(20, 42, 24, 0.12)",
        drawer: "-8px 0 24px rgba(20, 42, 24, 0.18)",
      },
      transitionTimingFunction: {
        standard: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "220ms",
      },
      spacing: {
        1: "4px",
        2: "8px",
        3: "12px",
        4: "16px",
        5: "24px",
        6: "32px",
        8: "48px",
        10: "64px",
      },
    },
  },
  plugins: [animatePlugin],
};

export default config;
