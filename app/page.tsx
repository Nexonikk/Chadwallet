import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TickerBanner from "@/components/TickerBanner";
import LandingClient from "@/components/LandingClient";
import { getTrendingTokens } from "@/lib/birdeye";

export default async function HomePage() {
  // Fetch trending tokens server-side
  const tokens = await getTrendingTokens(30);

  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden">
      <Navbar />
      <LandingClient tokens={tokens} />

      {/* Bottom ticker */}
      <div className="bg-chad-dark border-t border-chad-border py-2">
        <Suspense fallback={<div className="h-8" />}>
          <TickerBanner tokens={tokens} direction="right" />
        </Suspense>
      </div>

      <Footer />
    </div>
  );
}
