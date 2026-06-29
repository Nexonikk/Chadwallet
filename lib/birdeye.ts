// BirdEye API - Free tier: https://birdeye.so/data-api
// Set BIRDEYE_API_KEY in .env.local (NOT NEXT_PUBLIC_ — this key must stay server-only)

const BIRDEYE_BASE = "https://public-api.birdeye.so";
// Server-only secret. Used ONLY by getTrendingTokens, which runs inside the
// Server Component (app/trade/page.tsx). Never reaches the browser.
const BIRDEYE_KEY = process.env.BIRDEYE_API_KEY || "";

export interface TokenInfo {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  logoURI?: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  liquidity: number;
  holders?: number;
  mc?: number;
}

export interface Trade {
  txHash: string;
  blockTime: number;
  side: "buy" | "sell";
  price: number;
  priceUsd: number;
  volume: number;
  volumeUsd: number;
  from: { address: string; amount: number; decimals: number; symbol: string; uiAmount: number; icon?: string };
  to: { address: string; amount: number; decimals: number; symbol: string; uiAmount: number; icon?: string };
  source: string;
  maker: string;
}

export interface OHLCVData {
  unixTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const birdeyeHeaders = {
  "X-API-KEY": BIRDEYE_KEY,
  "x-chain": "solana",
};

// ── Client-side helper ──────────────────────────────────────────────────────
// Everything called from "use client" components (TradingPageClient.tsx) goes
// through our own /api/birdeye route instead of hitting BirdEye directly.
// That avoids the browser CORS block and keeps the real key server-side only.
async function proxyFetch(path: string, params: Record<string, string | number> = {}): Promise<any> {
  const qs = new URLSearchParams({ path, ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])) });
  const res = await fetch(`/api/birdeye?${qs.toString()}`, { cache: "no-store" });
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    console.error(`BirdEye proxy ${path} failed [${res.status}]:`, json);
    throw new Error(json?.error || `BirdEye proxy error ${res.status}`);
  }
  return json;
}

// Fetch trending tokens on Solana — runs server-side only (called from the
// Server Component in app/trade/page.tsx), so it can use the secret key directly.
export async function getTrendingTokens(limit = 20): Promise<TokenInfo[]> {
  try {
    const res = await fetch(
      `${BIRDEYE_BASE}/defi/token_trending?sort_by=rank&sort_type=asc&offset=0&limit=${limit}`,
      { headers: birdeyeHeaders, next: { revalidate: 30 } }
    );
    if (!res.ok) {
      const body = await res.text();
      console.error(`BirdEye trending [${res.status}]:`, body.slice(0, 400));
      throw new Error(`BirdEye trending: ${res.status}`);
    }
    const data = await res.json();
    const tokens = (data?.data?.tokens || []).map((t: any) => ({
      address: t.address,
      symbol: t.symbol,
      name: t.name,
      decimals: t.decimals,
      logoURI: t.logoURI,
      price: t.price || 0,
      priceChange24h: t.price24hChangePercent || 0,
      volume24h: t.volume24hUSD || 0,
      marketCap: t.marketCap || 0,
      liquidity: t.liquidity || 0,
      holders: t.holder || 0,
    }));
    return tokens.length ? tokens : FALLBACK_TOKENS;
  } catch (e) {
    console.error("getTrendingTokens error:", e);
    return FALLBACK_TOKENS;
  }
}

// Fetch token details (client-side, via proxy)
export async function getTokenOverview(address: string): Promise<TokenInfo | null> {
  try {
    const data = await proxyFetch("/defi/token_overview", { address });
    const t = data?.data;
    if (!t) return null;
    return {
      address: t.address,
      symbol: t.symbol,
      name: t.name,
      decimals: t.decimals,
      logoURI: t.logoURI,
      price: t.price || 0,
      priceChange24h: t.priceChange24hPercent || 0,
      volume24h: t.v24hUSD || 0,
      marketCap: t.mc || 0,
      liquidity: t.liquidity || 0,
      holders: t.holder || 0,
    };
  } catch (e) {
    console.error("getTokenOverview error:", e);
    return null;
  }
}

// Fetch OHLCV price history (client-side, via proxy)
export async function getOHLCV(
  address: string,
  resolution: "1" | "5" | "15" | "60" | "240" | "1D" = "60",
  limit = 200
): Promise<OHLCVData[]> {
  try {
    const to = Math.floor(Date.now() / 1000);
    const from = to - limit * getResolutionSeconds(resolution);
    const data = await proxyFetch("/defi/ohlcv", {
      address,
      // BirdEye expects interval strings like "1m" / "1H" / "1D", not raw
      // numbers — sending "60" instead of "1H" is an invalid param and the
      // request fails, which is why the chart was falling back to demo data.
      type: getOhlcvType(resolution),
      time_from: from,
      time_to: to,
    });
    return (data?.data?.items || []).map((item: any) => ({
      unixTime: item.unixTime,
      open: item.o,
      high: item.h,
      low: item.l,
      close: item.c,
      volume: item.v,
    }));
  } catch (e) {
    console.error("getOHLCV error:", e);
    return [];
  }
}

// Fetch recent trades for a token (client-side, via proxy)
export async function getTokenTrades(address: string, limit = 40): Promise<Trade[]> {
  try {
    const data = await proxyFetch("/defi/txs/token", {
      address,
      tx_type: "swap",
      offset: 0,
      limit,
    });
    const items = data?.data?.items || [];
    // BirdEye doesn't guarantee the queried token sits in "base" — it can be
    // either base or quote depending on the pool. Matching by address (not
    // just assuming "base") is what fixes prices showing as the OTHER
    // token's price (e.g. SOL's $73 instead of the actual token's $0.01).
    return items.map((item: any) => {
      const isBase = item.base?.address === address;
      const tokenSide = isBase ? item.base : item.quote;
      const tokenPrice = tokenSide?.price ?? 0;
      return {
        txHash: item.txHash,
        blockTime: item.blockUnixTime,
        side: item.side,
        price: tokenPrice,
        priceUsd: tokenPrice,
        volume: Math.abs(tokenSide?.uiAmount ?? 0),
        volumeUsd: Math.abs((tokenSide?.uiAmount ?? 0) * tokenPrice),
        from: item.from,
        to: item.to,
        source: item.source,
        maker: item.owner,
      };
    });
  } catch (e) {
    console.error("getTokenTrades error:", e);
    return [];
  }
}

// Fetch top holders (client-side, via proxy)
export async function getTopHolders(address: string, limit = 20) {
  try {
    const data = await proxyFetch("/defi/token_holder", { address, offset: 0, limit });
    return data?.data?.items || [];
  } catch (e) {
    console.error("getTopHolders error:", e);
    return [];
  }
}

// Search tokens (client-side, via proxy)
export async function searchTokens(query: string, limit = 10): Promise<TokenInfo[]> {
  try {
    const data = await proxyFetch("/defi/v3/search", {
      chain: "solana",
      keyword: query,
      target: "token",
      sort_by: "volume_24h_usd",
      sort_type: "desc",
      offset: 0,
      limit,
    });
    return (data?.data?.items?.[0]?.result || []).map((t: any) => ({
      address: t.address,
      symbol: t.symbol,
      name: t.name,
      decimals: t.decimals,
      logoURI: t.logo_uri || t.logoURI,
      price: t.price_usd || 0,
      priceChange24h: t.price_change_24h_percent || 0,
      volume24h: t.volume_24h_usd || 0,
      marketCap: t.market_cap || 0,
      liquidity: t.liquidity || 0,
      holders: t.holder || 0,
    }));
  } catch (e) {
    console.error("searchTokens error:", e);
    return [];
  }
}

function getResolutionSeconds(r: string): number {
  const map: Record<string, number> = {
    "1": 60, "5": 300, "15": 900, "60": 3600, "240": 14400, "1D": 86400,
  };
  return map[r] || 3600;
}

// Maps our internal resolution codes to BirdEye's actual OHLCV "type" values
// (1m, 3m, 5m, 15m, 30m, 1H, 2H, 4H, 6H, 8H, 12H, 1D, 3D, 1W, 1M).
function getOhlcvType(r: string): string {
  const map: Record<string, string> = {
    "1": "1m", "5": "5m", "15": "15m", "60": "1H", "240": "4H", "1D": "1D",
  };
  return map[r] || "1H";
}

// Format helpers
export function formatPrice(price: number): string {
  if (price === 0) return "$0";
  if (price < 0.000001) return `$${price.toExponential(2)}`;
  if (price < 0.001) return `$${price.toFixed(7)}`;
  if (price < 1) return `$${price.toFixed(4)}`;
  if (price < 1000) return `$${price.toFixed(2)}`;
  return `$${(price / 1000).toFixed(2)}K`;
}

export function formatMarketCap(mc: number): string {
  if (mc >= 1_000_000_000) return `$${(mc / 1_000_000_000).toFixed(2)}B`;
  if (mc >= 1_000_000) return `$${(mc / 1_000_000).toFixed(2)}M`;
  if (mc >= 1_000) return `$${(mc / 1_000).toFixed(2)}K`;
  return `$${mc.toFixed(2)}`;
}

export function formatVolume(v: number): string {
  return formatMarketCap(v);
}

export function formatChange(c: number): string {
  return `${c >= 0 ? "+" : ""}${c.toFixed(2)}%`;
}

export function shortAddress(addr: string): string {
  if (!addr) return "";
  return `${addr.slice(0, 4)}...${addr.slice(-4)}`;
}

// Fallback tokens when API key isn't set or BirdEye is unreachable
export const FALLBACK_TOKENS: TokenInfo[] = [
  { address: "So11111111111111111111111111111111111111112", symbol: "SOL", name: "Solana", decimals: 9, price: 145.32, priceChange24h: 3.21, volume24h: 1200000000, marketCap: 67000000000, liquidity: 50000000, holders: 2500000 },
  { address: "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", symbol: "USDC", name: "USD Coin", decimals: 6, price: 1.00, priceChange24h: 0.01, volume24h: 800000000, marketCap: 40000000000, liquidity: 100000000, holders: 1800000 },
  { address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK", name: "Bonk", decimals: 5, price: 0.0000248, priceChange24h: 12.5, volume24h: 45000000, marketCap: 1600000000, liquidity: 25000000, holders: 650000 },
  { address: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", symbol: "POPCAT", name: "Popcat", decimals: 9, price: 0.542, priceChange24h: 8.3, volume24h: 32000000, marketCap: 542000000, liquidity: 8000000, holders: 85000 },
  { address: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", symbol: "WIF", name: "dogwifhat", decimals: 6, price: 1.24, priceChange24h: -4.5, volume24h: 120000000, marketCap: 1240000000, liquidity: 15000000, holders: 120000 },
  { address: "A8C3xuqscfmyLrte3VmTqrAq8kgMASius9AFNANwpump", symbol: "FWOG", name: "FWOG", decimals: 6, price: 0.0421, priceChange24h: 22.1, volume24h: 18000000, marketCap: 42100000, liquidity: 3500000, holders: 32000 },
  { address: "ukHH6c7mMyiWCf1b9pnWe25TSpkDDt3H5pQZgZ74J82", symbol: "BOME", name: "Book of Meme", decimals: 6, price: 0.00762, priceChange24h: -2.1, volume24h: 25000000, marketCap: 76200000, liquidity: 4200000, holders: 45000 },
  { address: "MEW1gQWJ3nEXg2qgERiKu7FAFj79PHvQVREQUzScPP5", symbol: "MEW", name: "cat in a dogs world", decimals: 5, price: 0.00412, priceChange24h: 5.8, volume24h: 14000000, marketCap: 41200000, liquidity: 2800000, holders: 28000 },
  { address: "HZ1JovNiVvGrGNiiYvEozEVgZ58xaU3RKwX8eACQBCt3", symbol: "PYTH", name: "Pyth Network", decimals: 6, price: 0.312, priceChange24h: 1.4, volume24h: 42000000, marketCap: 312000000, liquidity: 12000000, holders: 95000 },
  { address: "orcaEKTdK7LKz57vaAYr9QeNsVEPfiu6QeMU1kektZE", symbol: "ORCA", name: "Orca", decimals: 6, price: 2.85, priceChange24h: -1.2, volume24h: 8000000, marketCap: 228000000, liquidity: 6000000, holders: 42000 },
];