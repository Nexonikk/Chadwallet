"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import darkLogo from "../assets/logo/dark.png"; 


export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`top-0 left-0 right-0 z-50 transition-all duration-300`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-chad-dark">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            {/* ChadWallet logo placeholder — replace with actual asset */}
            <div>
            <Image src={darkLogo} alt="ChadWallet" width={32} height={32} className="rounded-full" />
            </div>
            <span className="font-black text-xl tracking-tight text-chad-text">
              Chad<span className="text-chad-green">Wallet</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/#features" className="text-sm text-chad-muted hover:text-chad-text transition-colors">
              Features
            </Link>
            <Link href="/#how-it-works" className="text-sm text-chad-muted hover:text-chad-text transition-colors">
              How It Works
            </Link>
            <Link href="/trade" className="text-sm text-chad-muted hover:text-chad-text transition-colors">
              Trade
            </Link>
            <a
              href="https://t.me/chadwallet"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-chad-muted hover:text-chad-text transition-colors"
            >
              Community
            </a>
          </div>

          {/* Right actions */}
          <div className="hidden md:flex items-center gap-3">
            {/* App Store */}
            <a
              href="https://apps.apple.com/us/app/chadwallet/id6757367474"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-chad-border hover:border-white/20 transition-all text-xs text-chad-text hover:text-chad-text"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              App Store
            </a>
            <a
              href="https://play.google.com/store/apps/details?id=xyz.chadwallet.www"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-chad-border hover:border-white/20 transition-all text-xs text-chad-text hover:text-chad-text"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-chad-green">
                <path d="M3 20.5v-17c0-.83.94-1.3 1.6-.8l14 8.5c.6.36.6 1.24 0 1.6l-14 8.5c-.66.5-1.6.03-1.6-.8z"/>
              </svg>
              Google Play
            </a>
            <Link
              href="/trade"
              className="btn-green px-4 py-1.5 rounded-lg text-sm font-semibold"
            >
              Launch App
            </Link>
          </div>

          {/* Mobile menu toggle */}
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-chad-text/70 hover:text-chad-text"
          >
            <div className={`w-5 h-0.5 bg-current transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
            <div className={`w-5 h-0.5 bg-current mt-1 transition-all ${menuOpen ? "opacity-0" : ""}`} />
            <div className={`w-5 h-0.5 bg-current mt-1 transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden glass border-t border-chad-border px-4 py-4 space-y-3">
          <Link href="/#features" className="block py-2 text-chad-muted hover:text-chad-text" onClick={() => setMenuOpen(false)}>Features</Link>
          <Link href="/trade" className="block py-2 text-chad-muted hover:text-chad-text" onClick={() => setMenuOpen(false)}>Trade</Link>
          <Link href="/trade" className="btn-green block text-center py-2.5 rounded-xl font-semibold" onClick={() => setMenuOpen(false)}>Launch App</Link>
        </div>
      )}
    </nav>
  );
}
