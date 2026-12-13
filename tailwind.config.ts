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
          red: "#E31E24",
          blue: "#00529C",
          green: "#00A859",
          navy: "#142B45",
          gray: "#F5F7FA",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#00529C",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#F5F7FA",
          foreground: "#142B45",
        },
        destructive: {
          DEFAULT: "#E31E24",
          foreground: "#FFFFFF",
        },
        success: {
          DEFAULT: "#00A859",
          foreground: "#FFFFFF",
        },
        muted: {
          DEFAULT: "#F5F7FA",
          foreground: "#5A6B82",
        },
        accent: {
          DEFAULT: "#EEF3F9",
          foreground: "#142B45",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#142B45",
        },
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          "sans-serif",
        ],
      },
      borderRadius: {
        lg: "0.875rem",
        md: "0.625rem",
        sm: "0.375rem",
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(20, 43, 69, 0.06), 0 2px 6px -1px rgba(20, 43, 69, 0.04)",
        card: "0 1px 3px rgba(20, 43, 69, 0.06), 0 8px 24px -4px rgba(20, 43, 69, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
