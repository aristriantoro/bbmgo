/** @type {import('tailwindcss').Config} */
const config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        pertamina: {
          red: "#ED1C24",
          blue: "#0054A6",
          blueDark: "#003B75",
          green: "#00A651",
          navy: "#0B132B",
          slateDark: "#131E3A",
          gray: "#F1F5F9",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#0054A6",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#F1F5F9",
          foreground: "#0B132B",
        },
        destructive: {
          DEFAULT: "#ED1C24",
          foreground: "#FFFFFF",
        },
        success: {
          DEFAULT: "#00A651",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F1F5F9",
          foreground: "#64748B",
        },
        accent: {
          DEFAULT: "#EEF3F9",
          foreground: "#0B132B",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#0B132B",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
        display: [
          '"Plus Jakarta Sans"',
          "Inter",
          "system-ui",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "0.875rem",
        md: "0.625rem",
        sm: "0.375rem",
      },
      boxShadow: {
        soft: "0 10px 40px -10px rgba(11, 19, 43, 0.12)",
        card: "0 1px 3px rgba(11, 19, 43, 0.06), 0 8px 24px -4px rgba(11, 19, 43, 0.06)",
        "glow-blue": "0 10px 25px -5px rgba(0, 84, 166, 0.4)",
        "glow-red": "0 10px 25px -5px rgba(237, 28, 36, 0.35)",
        "glow-green": "0 10px 25px -5px rgba(0, 166, 81, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
