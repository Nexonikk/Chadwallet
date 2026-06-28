"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { TokenInfo, formatPrice, formatChange } from "@/lib/birdeye";

interface TickerBannerProps {
  tokens: TokenInfo[];
  direction?: "left" | "right";
  speed?: number;
}

function TokenLogo({ token }: { token: TokenInfo }) {
  const [err, setErr] = useState(false);
  if (token.logoURI && !err) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={token.logoURI}
        alt={token.symbol}
        className="w-5 h-5 rounded-full object-cover bg-chad-border"
        onError={() => setErr(true)}
      />
    );
  }
  return (
    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-chad-green/30 to-chad-blue/30 flex items-center justify-center text-[9px] font-bold text-chad-text">
      {token.symbol.slice(0, 2)}
    </div>
  );
}

export default function TickerBanner({ tokens, direction = "left", speed = 40 }: TickerBannerProps) {
  const router = useRouter();
  const trackRef = useRef<HTMLDivElement>(null);
  const animRef = useRef<number>();
  const xRef = useRef(0);
  const pausedRef = useRef(false);

  // Double tokens for seamless loop
  const doubled = [...tokens, ...tokens];

  useEffect(() => {
    const track = trackRef.current;
    if (!track || tokens.length === 0) return;

    const itemWidth = track.scrollWidth / 2;
    const step = direction === "left" ? -0.5 : 0.5;

    const animate = () => {
      if (!pausedRef.current) {
        xRef.current += step;
        if (direction === "left" && xRef.current <= -itemWidth) xRef.current = 0;
        if (direction === "right" && xRef.current >= 0) xRef.current = -itemWidth;
        track.style.transform = `translateX(${xRef.current}px)`;
      }
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [tokens, direction, speed]);

  const handleClick = (token: TokenInfo) => {
    router.push(`/trade?token=${token.address}&symbol=${token.symbol}`);
  };

  if (tokens.length === 0) {
    return (
      <div className="flex items-center gap-6 py-2.5 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton w-24 h-5 rounded" />
        ))}
      </div>
    );
  }

  return (
    <div
      className="overflow-hidden relative"
      onMouseEnter={() => { pausedRef.current = true; }}
      onMouseLeave={() => { pausedRef.current = false; }}
    >
      {/* Fade edges */}
      <div className="absolute left-0 top-0 bottom-0 w-16 z-10 pointer-events-none bg-gradient-to-r from-chad-black to-transparent" />
      <div className="absolute right-0 top-0 bottom-0 w-16 z-10 pointer-events-none bg-gradient-to-l from-chad-black to-transparent" />

      <div ref={trackRef} className="flex items-center gap-0" style={{ willChange: "transform" }}>
        {doubled.map((token, i) => {
          const isPositive = token.priceChange24h >= 0;
          return (
            <button
              key={`${token.address}-${i}`}
              onClick={() => handleClick(token)}
              className="ticker-item group"
            >
              <TokenLogo token={token} />
              <span className="text-xs font-semibold text-chad-text group-hover:text-chad-text transition-colors">
                {token.symbol}
              </span>
              <span className="text-xs font-mono text-chad-muted">
                {formatPrice(token.price)}
              </span>
              <span className={`text-xs font-semibold ${isPositive ? "text-chad-green" : "text-chad-red"}`}>
                {formatChange(token.priceChange24h)}
              </span>
              <span className="w-px h-3 bg-chad-black/10 ml-2" />
            </button>
          );
        })}
      </div>
    </div>
  );
}
