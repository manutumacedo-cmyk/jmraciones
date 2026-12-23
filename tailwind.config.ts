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
          900: "#183B2A",
          700: "#25533C",
          600: "#33684D",
        },
        marigold: {
          500: "#FFC93C",
          600: "#E5AE1C",
        },
        cream: {
          50: "#F0ECE8",
          100: "#F0ECE8",
        },
        ink: {
          900: "#152015",
          500: "#50594F",
          200: "#DAD6D0",
        },
        // Las páginas de cuenta y de compra usan "gray": acá se vuelven los
        // tonos cálidos de la marca, así toda la tienda se ve igual.
        gray: {
          50: "#F0ECE8",
          100: "#E8E3DD",
          200: "#DAD6D0",
          300: "#C6C1B9",
          400: "#7C8479",
          500: "#50594F",
          600: "#50594F",
          700: "#333D32",
          800: "#1F2C1F",
          900: "#183B2A",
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
        ring: "var(--color-forest-900)",
        background: "var(--color-cream-50)",
        foreground: "var(--color-ink-900)",
        primary: {
          DEFAULT: "var(--color-forest-900)",
          foreground: "var(--color-cream-50)",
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
        display: ["var(--font-montserrat)", "system-ui", "sans-serif"],
        body: ["var(--font-montserrat)", "system-ui", "sans-serif"],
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
        "7xl": "4.5rem",
        "8xl": "6rem",
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        full: "999px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(24, 59, 42, 0.08), 0 1px 2px rgba(24, 59, 42, 0.06)",
        "card-hover": "0 8px 20px rgba(24, 59, 42, 0.12)",
        drawer: "-8px 0 24px rgba(24, 59, 42, 0.18)",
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
