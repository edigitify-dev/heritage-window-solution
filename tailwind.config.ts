import type { Config } from "tailwindcss";
export default { content: ["./src/**/*.{ts,tsx}"], theme: { extend: {
  colors: { ivory:"#F5F2EC", beige:"#E8E0D4", sand:"#C8B99F", charcoal:"#24231F", bronze:"#9A8264" },
  fontFamily: { serif:["var(--font-serif)","Georgia","serif"], sans:["var(--font-sans)","system-ui","sans-serif"] } } },
  plugins: [] } satisfies Config;
