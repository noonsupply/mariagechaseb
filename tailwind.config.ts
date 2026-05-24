import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#FFFBF5",
        card: "#FFFFFF",
        rose: "#F4436C",
        peach: "#FF8C69",
        gold: "#F5C518",
        mint: "#3ECFB2",
        lavender: "#A78BFA",
        dark: "#1E1014",
        muted: "#7C6570",
        border: "#F0E6EA",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Fraunces", "serif"],
        body: ["var(--font-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        hand: ["var(--font-caveat)", "Caveat", "cursive"],
      },
    },
  },
  plugins: [],
};

export default config;
