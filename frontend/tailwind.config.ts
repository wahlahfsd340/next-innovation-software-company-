import type { Config } from "tailwindcss";
const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: { bg: c("bg"), surface: c("surface"), ink: c("ink"), muted: c("muted"), line: c("line"), primary: c("primary"), accent: c("accent") },
    fontFamily: { display: ["var(--font-display)"], sans: ["var(--font-body)"] },
    borderRadius: { card: "16px" },
  } },
} satisfies Config;
