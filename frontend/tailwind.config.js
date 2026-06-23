/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // "Ink & Signal" palette: a deep slate-ink base (not pure black/gray-900
        // default) with a warm signal-amber accent for unread/active state —
        // chosen so presence dots and unread badges have a color that doesn't
        // double as a link or button color anywhere else in the UI.
        ink: {
          50: "#f4f5f7",
          100: "#e7e9ed",
          200: "#cdd1d9",
          300: "#9ba2b0",
          400: "#6b7280",
          500: "#4b5263",
          600: "#363c4a",
          700: "#262b35",
          800: "#1a1e26",
          900: "#11141a",
          950: "#0a0c10",
        },
        signal: {
          400: "#f0a857",
          500: "#e08e34",
          600: "#c4731f",
        },
        presence: {
          online: "#3fb27f",
          away: "#e0a93a",
        },
      },
      fontFamily: {
        display: ["'Source Serif 4'", "Georgia", "serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      borderRadius: {
        chat: "0.875rem",
      },
    },
  },
  plugins: [],
};
