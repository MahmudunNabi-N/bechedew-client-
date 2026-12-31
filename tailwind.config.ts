import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f2f7f2",
          100: "#e0eee0",
          200: "#c2dcc2",
          300: "#9ac29a",
          400: "#6da06d",
          500: "#4c814c",
          600: "#38663a",
          700: "#2d5230",
          800: "#244228",
          900: "#1b3522",
          DEFAULT: "#2d5230",
        },
        lime: { accent: "#c6e265" },
        cream: "#faf7f1",
        charcoal: "#1c2420",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "#2d5230", foreground: "#ffffff" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "#c6e265", foreground: "#1b3522" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },
        destructive: { DEFAULT: "#b42318", foreground: "#ffffff" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(28,36,32,.05), 0 8px 24px -12px rgba(28,36,32,.18)",
        lift: "0 2px 4px rgba(28,36,32,.06), 0 16px 40px -16px rgba(28,36,32,.25)",
      },
    },
  },
  plugins: [],
};
export default config;
