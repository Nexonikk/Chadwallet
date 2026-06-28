"use client";
import { useRef } from "react";
import Link from "next/link";
import { TokenInfo, formatPrice, formatChange, formatMarketCap } from "@/lib/birdeye";
import { getChangeColor } from "@/lib/utils";
import Image from "next/image";

import splashImg from "../assets/app store/splash.png";
import depositImg from "../assets/app store/deposit.png";
import discoverImg from "../assets/app store/discover.png";
import searchImg from "../assets/app store/search.png";
import kolImg from "../assets/app store/kol.png";
import launchImg from "../assets/app store/launch.png";
import portfolioImg from "../assets/app store/portfolio.png";
import tokenImg from "../assets/app store/token.png";
import xImg from "../assets/app store/x.png";

import flowBuySell from "../assets/flow/buy-sell-4.png";
import flowLaunch from "../assets/flow/launch-4.png";
import flowKol from "../assets/flow/kol-4.png";
import flowMemecoin from "../assets/flow/memecoin-4.png";
import flowPortfolio from "../assets/flow/portfolio-4.png";
import Dashboard from "../assets/flow/dashboard.png"
import flowRelaunch from "../assets/flow/relaunch-4.png";

interface Props {
  tokens: TokenInfo[];
}

function TokenLogo({ token, size = 10 }: { token: TokenInfo; size?: number }) {
  const cls = `w-${size} h-${size} rounded-full object-cover bg-chad-border flex-shrink-0`;
  if (token.logoURI) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={token.logoURI} alt={token.symbol} className={cls} onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
    );
  }
  return (
    <div className={`${cls} bg-gradient-to-br from-chad-green/20 to-chad-green-dim/20 flex items-center justify-center text-xs font-bold text-chad-text`}>
      {token.symbol.slice(0, 2)}
    </div>
  );
}

export default function LandingClient({ tokens }: Props) {
  const featRef = useRef<HTMLDivElement>(null);
  const top20 = tokens.slice(0, 20);

  return (
    <main className="flex-1">
      {/* ═══════════════════════════ HERO ═══════════════════════════ */}
      <section className="relative min-h-[85vh] flex flex-col items-center justify-center text-center px-4 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-grad-hero" />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-chad-green/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] bg-chad-green/5 blur-[100px] rounded-full pointer-events-none" />

        {/* Floating avatar orbs — style placeholders; replace with real user avatars */}
        <div className="absolute inset-0 pointer-events-none">
          {[
            { top: "20%", left: "8%", delay: "0s", scale: 1 },
            { top: "60%", left: "5%", delay: "1.5s", scale: 0.85 },
            { top: "35%", right: "7%", delay: "0.8s", scale: 1 },
            { top: "65%", right: "10%", delay: "2s", scale: 0.75 },
            { top: "15%", left: "30%", delay: "1.2s", scale: 0.7 },
            { top: "75%", right: "30%", delay: "0.4s", scale: 0.8 },
          ].map((pos, i) => (
            <div
              key={i}
              className="absolute animate-float"
              style={{
                top: pos.top,
                left: (pos as any).left,
                right: (pos as any).right,
                animationDelay: pos.delay,
                transform: `scale(${pos.scale})`,
              }}
            >
              {/* Alt: user avatar placeholder — swap src with real avatar images */}
              <div className="w-12 h-12 rounded-full border-2 border-chad-green/30 bg-gradient-to-br from-chad-card to-chad-border shadow-green-sm flex items-center justify-center text-lg font-bold text-chad-green/60 select-none">
                {["C", "W", "S", "D", "F", "B"][i]}
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 w-full max-w-4xl mx-auto min-h-screen flex flex-col items-center justify-center text-center fade-in-up px-4 pt-20 pb-32">
         
          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] tracking-tight text-chad-text mb-6 mx-auto">
            Find the next
            <br />
            <span className="grad-text">100x memecoin</span>
            <br />
            here.
          </h1>

          <p className="text-lg sm:text-xl text-chad-muted max-w-xl mx-auto mb-10 leading-relaxed font-light">
            Buy, sell, and launch memecoins in seconds. Follow KOL traders, catch early trends, and never miss out again.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-12">
            <Link
              href="/trade"
              className="btn-green px-8 py-4 rounded-2xl text-base font-bold shadow-green-glow"
            >
              Start Trading
            </Link>
            <a
              href="https://apps.apple.com/us/app/chadwallet/id6757367474"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 px-8 py-4 rounded-2xl border border-chad-border hover:border-white/20 text-chad-text font-semibold text-base transition-all hover:bg-chad-dark"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              Download App
            </a>
          </div>

          {/* Stats bar */}
          <div className="flex flex-wrap gap-6 justify-center text-sm">
            {[
              { label: "Traders", value: "500K+" },
              { label: "24h Volume", value: "$2.1B" },
              { label: "Tokens Listed", value: "50K+" },
              { label: "Avg Trade Time", value: "< 2s" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-2">
                <span className="font-black text-chad-text">{stat.value}</span>
                <span className="text-chad-muted">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* App screenshot — replaced with real asset */}
        <div className="relative z-10 mt-16 w-full max-w-4xl mx-auto px-4 fade-in-up" style={{ animationDelay: "0.2s" }}>
          <div className="relative rounded-[2rem] overflow-hidden">
            <Image src={Dashboard} alt="ChadWallet App" className="w-full h-auto object-cover" priority />
            {/* Glossy overlay */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
          </div>
          {/* Platform label */}
          <div className="text-center mt-8 text-xs text-chad-muted font-medium">
            Available on Web · iOS · Android
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ TRADE FROM ANYWHERE ═══════════════════════════ */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-chad-green/3 to-transparent pointer-events-none" />
        <div className="max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 text-chad-green text-xs font-bold uppercase tracking-widest mb-4">
            <span className="w-4 h-px bg-chad-green" />
            Now Available On Web
            <span className="w-4 h-px bg-chad-green" />
          </div>
          <h2 className="text-4xl md:text-6xl font-black text-chad-text leading-tight mb-4">
            Trade from anywhere.<br />Never lose a beat.
          </h2>
          <p className="text-chad-muted text-lg max-w-xl mx-auto mb-16">
            Open a trade on your phone, close it on your desktop — all in one app.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            <a
              href="https://play.google.com/store/apps/details?id=xyz.chadwallet.www"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl border border-chad-border hover:border-chad-green/30 transition-all bg-chad-dark"
            >
              <svg viewBox="0 0 24 24" fill="none" className="w-6 h-6">
                <path d="M3.18 23.76c.34.18.74.16 1.1-.06l11.54-6.66-2.5-2.5-10.14 9.22z" fill="#EA4335"/>
                <path d="M22.49 10.28L19.7 8.66l-2.8 2.53 2.8 2.8 2.81-1.62a1.44 1.44 0 000-2.09z" fill="#FBBC04"/>
                <path d="M1.54.54a1.42 1.42 0 00-.45 1.05v20.84c0 .41.16.78.45 1.05l.08.07 11.67-11.67v-.27L1.62.47l-.08.07z" fill="#4285F4"/>
                <path d="M15.82 17.04L4.28 23.7c-.34.2-.73.22-1.08.07l-.08.08.08.07c.35.15.74.13 1.08-.07l11.54-6.66-.08-.15z" fill="#34A853"/>
              </svg>
              <div className="text-left">
                <div className="text-[10px] text-chad-muted">GET IT ON</div>
                <div className="text-sm font-semibold text-chad-text">Google Play</div>
              </div>
            </a>
            <a
              href="https://apps.apple.com/us/app/chadwallet/id6757367474"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-5 py-3 rounded-xl border border-chad-border hover:border-chad-green/30 transition-all bg-chad-dark"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-chad-text">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <div className="text-left">
                <div className="text-[10px] text-chad-muted">Download on the</div>
                <div className="text-sm font-semibold text-chad-text">App Store</div>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ FEATURES GRID ═══════════════════════════ */}
      <section id="features" ref={featRef} className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-chad-text mb-4">
              Never miss out again.
            </h2>
            <p className="text-chad-muted text-lg">The only social-first trading app</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger-children">
            {/* Leaderboard */}
            <FeatureCard badge="Leaderboard" title="Become a legend, top the leaderboard" description="Compete with the best traders. Your PnL is your rank — climb to the top and earn legendary status." imageSrc={flowRelaunch} />

            {/* Feed */}
            <FeatureCard badge="Feed" title="Discover and follow top traders" description="Real-time feed of what the best traders are buying and selling. Follow their moves instantly." imageSrc={flowMemecoin} />

            {/* Alerts */}
            <FeatureCard badge="Alerts" title="Real-time notifications for what the best are buying" description="Get push alerts the moment top wallets enter positions. Never be last to the alpha." imageSrc={flowBuySell} />

            {/* Onboarding */}
            <FeatureCard badge="Easy Onboarding" title="Create an account in an instant" description="Sign in with Apple or Google. Your wallet is created automatically — no seed phrases, no complexity." imageSrc={depositImg} />

            {/* Multichain */}
            <FeatureCard badge="Zero Complexity" title="Multichain & gasless" description="Powered by Solana. Lightning-fast trades with near-zero fees. No gas math, no failed transactions." imageSrc={flowPortfolio} />

            {/* Fund with Apple Pay */}
            <FeatureCard badge="One Click To Buy" title="Fund with Apple Pay" description="Deposit instantly with Apple Pay, Google Pay, or card. No crypto needed to get started." imageSrc={tokenImg} />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ TRENDING TOKENS ═══════════════════════════ */}
      <section id="how-it-works" className="py-24 px-4 bg-chad-dark/50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-1.5 text-chad-green text-xs font-bold uppercase tracking-widest mb-4">
              <span className="live-dot" /> Live Market
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-chad-text mb-4">
              Access tokens before anyone else
            </h2>
            <p className="text-chad-muted max-w-lg mx-auto">
              Get the alpha early before it&apos;s in the spotlight. Real-time trending tokens powered by BirdEye.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {top20.slice(0, 8).map((token) => (
              <Link
                key={token.address}
                href={`/trade?token=${token.address}&symbol=${token.symbol}`}
                className="card-hover p-4 rounded-2xl bg-chad-card flex flex-col gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <TokenLogo token={token} size={10} />
                  <div className="min-w-0">
                    <div className="font-bold text-chad-text text-sm truncate">{token.symbol}</div>
                    <div className="text-xs text-chad-muted truncate">{token.name}</div>
                  </div>
                  <div className={`ml-auto text-xs font-bold px-2 py-1 rounded-lg ${token.priceChange24h >= 0 ? "bg-chad-green/10 text-chad-green" : "bg-chad-red/10 text-chad-red"}`}>
                    {formatChange(token.priceChange24h)}
                  </div>
                </div>
                <div>
                  <div className="text-xl font-black font-mono text-chad-text">{formatPrice(token.price)}</div>
                  <div className="text-xs text-chad-muted mt-0.5">MC: {formatMarketCap(token.marketCap)}</div>
                </div>
                {/* Mini sparkline placeholder */}
                <div className="flex items-end gap-0.5 h-8">
                  {Array.from({ length: 16 }).map((_, i) => {
                    const h = 20 + Math.abs(Math.sin(i * 1.2 + token.price) * 80);
                    const isLast = i > 11;
                    return (
                      <div
                        key={i}
                        style={{ height: `${Math.min(100, h)}%` }}
                        className={`flex-1 rounded-sm opacity-70 ${token.priceChange24h >= 0 ? "bg-chad-green" : "bg-chad-red"}`}
                      />
                    );
                  })}
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              href="/trade"
              className="inline-flex items-center gap-2 btn-green px-8 py-3.5 rounded-xl font-bold"
            >
              View All Tokens
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ KOL SECTION ═══════════════════════════ */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="text-chad-green text-xs font-bold uppercase tracking-widest mb-4">KOL Traders</div>
              <h2 className="text-4xl md:text-5xl font-black text-chad-text mb-6 leading-tight">
                Meet top traders who win consistently
              </h2>
              <p className="text-chad-muted text-lg mb-8 leading-relaxed">
                Follow winning strategies, grow your profit with confidence. See exactly what the best traders are buying — in real time.
              </p>
              <div className="space-y-4 mb-8">
                {[
                  { icon: "👁", title: "See their every move", desc: "Real-time feed of KOL trades as they happen" },
                  { icon: "📊", title: "Deep trader analytics", desc: "Win rate, PnL history, avg profit per trade" },
                  { icon: "🔔", title: "Instant alerts", desc: "Push notification the moment they enter a position" },
                ].map((item) => (
                  <div key={item.title} className="flex gap-4">
                    <div className="w-10 h-10 rounded-xl bg-chad-green/10  flex items-center justify-center text-xl flex-shrink-0">
                      {item.icon}
                    </div>
                    <div>
                      <div className="font-semibold text-chad-text text-sm">{item.title}</div>
                      <div className="text-chad-muted text-sm">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/trade" className="btn-green px-7 py-3.5 rounded-xl font-bold inline-block">
                Follow Top Traders
              </Link>
            </div>
            {/* KOL stat card */}
            <div className="rounded-3xl p-6 border border-chad-border">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-chad-green/30 to-chad-green-dim/20 flex items-center justify-center text-2xl font-black text-chad-green">
                  j
                </div>
                <div>
                  <div className="font-black text-chad-text text-lg">jijo</div>
                  <div className="text-chad-green text-2xl font-black">$2.49M</div>
                  <div className="text-chad-green text-xs">▲ $3.01K (1.59%) Today</div>
                </div>
              </div>
              {/* Fake upward chart */}
              <div className="h-24 flex items-end mb-4">
                <svg viewBox="0 0 200 80" className="w-full h-full" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00FF88" stopOpacity="0.3"/>
                      <stop offset="100%" stopColor="#00FF88" stopOpacity="0"/>
                    </linearGradient>
                  </defs>
                  <path d="M0 70 C20 65 30 60 50 50 S80 30 100 20 S140 5 160 3 S185 2 200 1 L200 80 L0 80 Z" fill="url(#chartGrad)"/>
                  <path d="M0 70 C20 65 30 60 50 50 S80 30 100 20 S140 5 160 3 S185 2 200 1" fill="none" stroke="#00FF88" strokeWidth="2"/>
                </svg>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Total PnL", value: "$4.31M", green: true },
                  { label: "Win Rate", value: "68.5%", green: true },
                  { label: "Trades", value: "37.4K", green: false },
                  { label: "Avg. Profit", value: "$148.29", green: true },
                ].map((s) => (
                  <div key={s.label} className="bg-chad-dark rounded-xl p-3">
                    <div className="text-xs text-chad-muted mb-1">{s.label}</div>
                    <div className={`text-sm font-black ${s.green ? "text-chad-green" : "text-chad-text"}`}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-4 bg-chad-dark/30">
        <div className="max-w-6xl mx-auto text-center mb-16">
          <div className="text-chad-green text-xs font-bold uppercase tracking-widest mb-4">For Creators</div>
          <h2 className="text-4xl md:text-5xl font-black text-chad-text mb-4">
            Launch memecoins in one tap
          </h2>
          <p className="text-chad-muted text-lg max-w-xl mx-auto">
            Turn memes, viral tweets, or your own ideas into coins instantly. No code, no complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
          <div className="order-2 lg:order-1 flex justify-center">
             <div className="relative rounded-[2rem] overflow-hidden border border-chad-border shadow-2xl bg-chad-card">
                <Image src={flowLaunch} alt="Launch Memecoin" className="max-w-full h-auto max-h-[600px] object-cover" />
             </div>
          </div>
          <div className="order-1 lg:order-2 space-y-6 text-left">
            {[
              { step: "01", icon: "🐸", title: "Pick your meme", desc: "Select an image from X, your gallery, or camera. AI auto-fills name & ticker." },
              { step: "02", icon: "⚡", title: "Set ticker & launch", desc: "Name your coin, set the ticker, add social links — done in 30 seconds." },
              { step: "03", icon: "🚀", title: "Watch it moon", desc: "Your coin goes live on Solana instantly. Share and build your community." },
            ].map((s) => (
              <div key={s.step} className="rounded-2xl p-6 relative overflow-hidden group hover:border-chad-green/30 transition-colors">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-chad-green text-xs font-black font-mono opacity-60">{s.step}</span>
                  <span className="text-2xl">{s.icon}</span>
                </div>
                <h3 className="font-bold text-chad-text mb-2 relative z-10">{s.title}</h3>
                <p className="text-sm text-chad-muted leading-relaxed relative z-10">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ APP SHOWCASE ═══════════════════════════ */}
      <section className="py-24 px-4 overflow-hidden bg-chad-dark/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-chad-text mb-4">
              The most powerful trading tools,<br />in your pocket.
            </h2>
            <p className="text-chad-muted text-lg">Designed for speed. Built for chads.</p>
          </div>
          
          <div className="relative w-full overflow-hidden flex items-center pb-12 pt-4">
            <div className="flex gap-6 animate-marquee pr-6">
              {[discoverImg, searchImg, kolImg, launchImg, portfolioImg, xImg].map((img, i) => (
                <div key={i} className="flex-shrink-0 w-[240px] sm:w-[280px] rounded-[2rem] overflow-hidden border border-chad-border shadow-2xl relative group">
                  <Image src={img} alt={`App screen ${i}`} className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-chad-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              ))}
            </div>
            <div className="flex gap-6 animate-marquee pr-6" aria-hidden="true">
              {[discoverImg, searchImg, kolImg, launchImg, portfolioImg, xImg].map((img, i) => (
                <div key={i} className="flex-shrink-0 w-[240px] sm:w-[280px] rounded-[2rem] overflow-hidden border border-chad-border shadow-2xl relative group">
                  <Image src={img} alt={`App screen ${i}`} className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-chad-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════ CTA SECTION ═══════════════════════════ */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-chad-green/5 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-chad-green/10 blur-[100px] rounded-full pointer-events-none" />

        {/* Floating trader orbs */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-10 h-10 rounded-full border border-chad-green/20 bg-chad-card animate-float"
              style={{
                top: `${15 + (i % 3) * 30}%`,
                left: `${5 + (i % 2) * 85}%`,
                animationDelay: `${i * 0.8}s`,
                animationDuration: `${4 + i}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h2 className="text-4xl md:text-6xl font-black text-chad-text mb-4 leading-tight">
            A trading app
            <br />
            <span className="grad-text">for the rest of us</span>
          </h2>
          <p className="text-chad-muted text-lg mb-10">
            Join 500,000 traders making their name on ChadWallet
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/trade" className="btn-green px-10 py-4 rounded-2xl text-base font-black shadow-green-glow">
              Start Trading
            </Link>
            <a
              href="https://apps.apple.com/us/app/chadwallet/id6757367474"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2.5 px-10 py-4 rounded-2xl border border-chad-border hover:border-white/20 text-chad-text font-semibold transition-all hover:bg-chad-dark"
            >
              Download App
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}

// ──────────────────────────────────────────────────
// Feature Card component
// ──────────────────────────────────────────────────
function FeatureCard({
  badge,
  title,
  description,
  imageSrc,
}: {
  badge: string;
  title: string;
  description: string;
  imageSrc: any;
}) {
  return (
    <div className="card-hover rounded-2xl bg-chad-card p-6 flex flex-col gap-4 overflow-hidden border border-chad-border">
      <div className="text-chad-green text-[10px] font-bold uppercase tracking-widest">{badge}</div>
      <h3 className="text-chad-text font-black text-lg leading-tight">{title}</h3>
      <div className="flex-1 rounded-xl overflow-hidden bg-chad-dark/50 flex items-center justify-center -mx-2 mt-2">
        <Image src={imageSrc} alt={title} className="w-full h-auto object-contain max-h-[250px] transform hover:scale-105 transition-transform duration-500" />
      </div>
      <p className="text-chad-muted text-sm leading-relaxed">{description}</p>
    </div>
  );
}
