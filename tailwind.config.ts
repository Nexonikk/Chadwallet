import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        chad: {
          black: "#000000",
          dark: "#0a0a0a",
          card: "#111111",
          border: "#222222",
          green: "#00FF88",
          "green-dim": "#00CC6A",
          blue: "#4F8EF7",
          purple: "#8B5CF6",
          red: "#FF4560",
          gold: "#FFD700",
          muted: "#8F9BB3",
          text: "#FFFFFF",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      backgroundImage: {
        "grad-hero": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,255,136,0.12) 0%, transparent 70%)",
        "grad-card": "linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)",
        "grad-green": "linear-gradient(135deg, #00FF88 0%, #00CC6A 100%)",
        "grad-banner": "linear-gradient(90deg, #000000 0%, #0a0a0a 50%, #000000 100%)",
      },
      animation: {
        "scroll-x": "scrollX 20s linear infinite",
        "marquee": "marquee 30s linear infinite",
        "scroll-left": "scrollLeft 30s linear infinite",
        "scroll-right": "scrollRight 25s linear infinite",
        "pulse-green": "pulseGreen 2s ease-in-out infinite",
        "fade-in": "fadeIn 0.6s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
        float: "float 6s ease-in-out infinite",
      },
      keyframes: {
        scrollX: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-100%)" },
        },
        scrollLeft: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        scrollRight: {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        pulseGreen: {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 0 0 rgba(0,255,136,0.4)" },
          "50%": { opacity: "0.8", boxShadow: "0 0 20px 4px rgba(0,255,136,0.2)" },
        },
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-100%)" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(30px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-15px)" },
        },
      },
      boxShadow: {
        "green-glow": "0 0 30px rgba(0,255,136,0.2)",
        "card-glow": "0 4px 24px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.05)",
        "green-sm": "0 0 10px rgba(0,255,136,0.3)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
export default config;
