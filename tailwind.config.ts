import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#F4F1EA",
        navy: "#15192B",
        ink: "#15192B",
        line: "#E6E0D3",
        coral: "#F2593B",
        sun: "#F5D26B",
        mint: "#A9E8C4",
        green: { DEFAULT: "#1E7A62" },
        amber: { DEFAULT: "#E9A23B" },
        rose: { DEFAULT: "#B42318" },
      },
      fontFamily: { sans: ["var(--font-jakarta)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
