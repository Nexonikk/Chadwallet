import { Suspense } from "react";
import TradingPageClient from "@/components/TradingPageClient";
import Navbar from "@/components/Navbar";
import TickerBanner from "@/components/TickerBanner";
import { getTrendingTokens } from "@/lib/birdeye";

export default async function TradePage() {
  const tokens = await getTrendingTokens(30);
  return (
    <div className="min-h-screen bg-chad-black flex flex-col">
      <Navbar />
      <div className="h-16" />
      {/* Top ticker */}
      <div className="bg-chad-dark/80 backdrop-blur border-b border-chad-border py-1.5">
        <Suspense fallback={<div className="h-7" />}>
          <TickerBanner tokens={tokens} direction="left" />
        </Suspense>
      </div>
      <div className="flex-1 overflow-hidden">
        <Suspense fallback={<TradingPageSkeleton />}>
          <TradingPageClient initialTokens={tokens} />
        </Suspense>
      </div>
    </div>
  );
}

function TradingPageSkeleton() {
  return (
    <div className="flex h-[calc(100vh-120px)]">
      <div className="w-64 border-r border-chad-border p-3 space-y-2">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="skeleton h-12 rounded-lg" />
        ))}
      </div>
      <div className="flex-1 p-4 space-y-4">
        <div className="skeleton h-12 rounded-xl" />
        <div className="skeleton flex-1 rounded-xl h-80" />
      </div>
      <div className="w-72 border-l border-chad-border p-4 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-10 rounded-lg" />
        ))}
      </div>
    </div>
  );
}
