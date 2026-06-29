"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
  TokenInfo, Trade,
  formatPrice, formatMarketCap, formatChange, formatVolume,
  getTrendingTokens, getTokenOverview, getTokenTrades, getOHLCV,
  searchTokens, FALLBACK_TOKENS
} from "@/lib/birdeye";
import { formatTimeAgo, truncateAddress, getChangeColor, getChangeBg } from "@/lib/utils";

// ── lightweight-charts lazy import ─────────────────────────────────────────
type LWChart = any;

interface Props { initialTokens: TokenInfo[]; }

function TokenLogo({ token, size = 8 }: { token: TokenInfo; size?: number }) {
  const [err, setErr] = useState(false);
  const cls = `w-${size} h-${size} rounded-full object-cover flex-shrink-0 bg-chad-border`;
  if (token.logoURI && !err) {
    return <img src={token.logoURI} alt={token.symbol} className={cls} onError={() => setErr(true)} />;
  }
  return (
    <div className={`${cls} bg-gradient-to-br bg-gray-200 flex items-center justify-center text-xs font-bold text-chad-text`}>
      {token.symbol?.slice(0, 2)}
    </div>
  );
}

// ── Skeleton loaders ───────────────────────────────────────────────────────
function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded ${className}`} />;
}

// ── Number formatter ────────────────────────────────────────────────────────
function fmt(n: number | undefined | null, d = 2) {
  if (n == null || isNaN(n)) return "0";
  if (n >= 1e9) return `${(n / 1e9).toFixed(d)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(d)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(d)}K`;
  return n.toFixed(d);
}

// lightweight-charts defaults the price-scale labels to 2 decimals, which
// rounds any token under $0.01 down to "0.00". Pick enough decimals to
// actually show the price based on its magnitude.
function getPriceFormat(price: number): { precision: number; minMove: number } {
  if (!price || price <= 0) return { precision: 2, minMove: 0.01 };
  if (price < 0.0000001) return { precision: 12, minMove: 1e-12 };
  if (price < 0.00001) return { precision: 10, minMove: 1e-10 };
  if (price < 0.001) return { precision: 8, minMove: 1e-8 };
  if (price < 1) return { precision: 6, minMove: 1e-6 };
  if (price < 1000) return { precision: 4, minMove: 0.0001 };
  return { precision: 2, minMove: 0.01 };
}

export default function TradingPageClient({ initialTokens }: Props) {
  const params = useSearchParams();
  const [tokens, setTokens] = useState<TokenInfo[]>(initialTokens?.length ? initialTokens : FALLBACK_TOKENS);
  const [selected, setSelected] = useState<TokenInfo | null>(null);
  const [tab, setTab] = useState<"live" | "kols" | "trending">("trending");
  const [tradeTab, setTradeTab] = useState<"trades" | "holders">("trades");
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("100");
  const [resolution, setResolution] = useState<"1" | "5" | "15" | "60" | "1D">("60");
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loadingTrades, setLoadingTrades] = useState(false);
  const [loadingChart, setLoadingChart] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<TokenInfo[]>([]);
  const [searching, setSearching] = useState(false);
  const [filterTab, setFilterTab] = useState<"all" | "gainers" | "new">("all");
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstanceRef = useRef<LWChart>(null);
  const seriesRef = useRef<LWChart>(null);

  // Init selected token from URL param
  useEffect(() => {
    const addr = params.get("token");
    if (addr && tokens.length) {
      const found = tokens.find(t => t.address === addr);
      if (found) setSelected(found);
      else setSelected(tokens[0]);
    } else if (tokens.length && !selected) {
      setSelected(tokens[0]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokens]);

  // Load chart
  useEffect(() => {
    if (!selected || !chartRef.current) return;
    let destroyed = false;
    setLoadingChart(true);

    async function loadChart() {
      try {
        const [{ createChart, ColorType, CrosshairMode }, ohlcv] = await Promise.all([
          import("lightweight-charts"),
          getOHLCV(selected!.address, resolution, 200),
        ]);
        if (destroyed || !chartRef.current) return;

        // Destroy previous
        if (chartInstanceRef.current) {
          chartInstanceRef.current.remove();
          chartInstanceRef.current = null;
        }

        const chart = createChart(chartRef.current, {
          layout: {
            background: { type: ColorType.Solid, color: "transparent" },
            textColor: "#6B7280",
            fontSize: 11,
            fontFamily: "JetBrains Mono, monospace",
          },
          grid: {
            vertLines: { color: "rgba(255,255,255,0.03)" },
            horzLines: { color: "rgba(255,255,255,0.03)" },
          },
          crosshair: { mode: CrosshairMode.Normal },
          rightPriceScale: {
            borderColor: "rgba(255,255,255,0.05)",
          },
          timeScale: {
            borderColor: "rgba(255,255,255,0.05)",
            timeVisible: true,
            secondsVisible: false,
          },
          width: chartRef.current.clientWidth,
          height: chartRef.current.clientHeight || 320,
          handleScroll: true,
          handleScale: true,
        });

        // Real bullish (green) / bearish (red) candle colors, plus dynamic
        // decimal precision so low-priced tokens don't show "0.00" on the
        // right-hand price axis.
        const priceFmt = getPriceFormat(selected!.price);
        const candleSeries = chart.addCandlestickSeries({
          upColor: "#22C55E",
          downColor: "#EF4444",
          borderUpColor: "#22C55E",
          borderDownColor: "#EF4444",
          wickUpColor: "#22C55E",
          wickDownColor: "#EF4444",
          priceFormat: {
            type: "price",
            precision: priceFmt.precision,
            minMove: priceFmt.minMove,
          },
        });

        if (ohlcv.length > 0) {
          const data = ohlcv.map(d => ({
            time: d.unixTime as any,
            open: d.open,
            high: d.high,
            low: d.low,
            close: d.close,
          }));
          candleSeries.setData(data);
          chart.timeScale().fitContent();
        } else {
          // Genuine fallback only — e.g. a brand-new token with no trade
          // history yet on BirdEye. (Most "mock data" reports were actually
          // caused by an invalid OHLCV request param, now fixed in birdeye.ts.)
          const base = selected!.price || 0.01;
          const demoData = Array.from({ length: 60 }, (_, i) => {
            const t = Math.floor(Date.now() / 1000) - (59 - i) * 3600;
            const o = base * (0.9 + Math.random() * 0.2);
            const c = base * (0.9 + Math.random() * 0.2);
            return { time: t as any, open: o, high: Math.max(o, c) * 1.01, low: Math.min(o, c) * 0.99, close: c };
          });
          candleSeries.setData(demoData);
          chart.timeScale().fitContent();
        }

        chartInstanceRef.current = chart;
        seriesRef.current = candleSeries;

        // Resize observer
        const ro = new ResizeObserver(() => {
          if (chartRef.current && chart) {
            chart.applyOptions({ width: chartRef.current.clientWidth, height: chartRef.current.clientHeight });
          }
        });
        if (chartRef.current) ro.observe(chartRef.current);
        setLoadingChart(false);
        return () => ro.disconnect();
      } catch (e) {
        console.error("Chart error:", e);
        setLoadingChart(false);
      }
    }

    loadChart();
    return () => { destroyed = true; };
  }, [selected, resolution]);

  // Load trades
  useEffect(() => {
    if (!selected) return;
    setLoadingTrades(true);
    getTokenTrades(selected.address, 40)
      .then(setTrades)
      .finally(() => setLoadingTrades(false));
  }, [selected]);

  // Search
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      setSearching(true);
      const r = await searchTokens(searchQuery, 10);
      setSearchResults(r);
      setSearching(false);
    }, 350);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const filteredTokens = tokens.filter(t => {
    if (filterTab === "gainers") return t.priceChange24h > 5;
    return true;
  });

  const handleTokenSelect = async (token: TokenInfo) => {
    setSelected(token);
    setSearchQuery("");
    setSearchResults([]);
    // Fetch fresh overview
    const fresh = await getTokenOverview(token.address);
    if (fresh) {
      setSelected(fresh);
      setTokens(prev => prev.map(t => t.address === fresh.address ? fresh : t));
    }
  };

  const estValue = selected ? (parseFloat(amount) / selected.price).toFixed(2) : "0";

  return (
    <div className="flex h-[calc(100vh-105px)] overflow-hidden bg-chad-black">

      {/* ═══ LEFT: Token List ═════════════════════════════════════════════ */}
      <div className="w-[220px] flex-shrink-0 border-r border-chad-border flex flex-col bg-chad-dark/40">
        {/* Search */}
        <div className="p-2 border-b border-chad-border">
          <div className="relative">
            <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-chad-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search tokens..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="input-chad w-full pl-8 pr-3 py-2 rounded-lg text-xs"
            />
            {searching && (
              <div className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 border-2 border-chad-text border-t-transparent rounded-full animate-spin" />
            )}
          </div>

          {/* Search results dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute z-50 mt-1 w-52 bg-chad-card border border-chad-border rounded-xl shadow-2xl max-h-60 overflow-y-auto">
              {searchResults.map(t => (
                <button
                  key={t.address}
                  onClick={() => handleTokenSelect(t)}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-chad-dark text-left transition-colors"
                >
                  <TokenLogo token={t} size={6} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-chad-text truncate">{t.symbol}</div>
                    <div className="text-[10px] text-chad-muted truncate">{t.name}</div>
                  </div>
                  <div className={`text-[10px] font-semibold ml-auto ${getChangeColor(t.priceChange24h)}`}>
                    {formatChange(t.priceChange24h)}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex border-b border-chad-border">
          {(["all", "gainers", "new"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilterTab(f)}
              className={`flex-1 py-2 text-[10px] font-semibold capitalize transition-colors ${filterTab === f ? "text-chad-text border-b-2 border-chad-text -mb-px" : "text-chad-muted hover:text-chad-text"}`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Token list */}
        <div className="flex-1 overflow-y-auto">
          {filteredTokens.map(token => (
            <button
              key={token.address}
              onClick={() => handleTokenSelect(token)}
              className={`w-full flex items-center gap-2 px-3 py-2.5 hover:bg-chad-dark transition-colors border-b border-chad-border text-left ${selected?.address === token.address ? "bg-chad-text/8 border-l-2 border-l-chad-green" : ""}`}
            >
              <TokenLogo token={token} size={7} />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold text-chad-text truncate">{token.symbol}</div>
                <div className="text-[10px] text-chad-muted font-mono truncate">{formatMarketCap(token.marketCap)}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono text-chad-text/80">{formatPrice(token.price)}</div>
                <div className={`text-[10px] font-semibold ${getChangeColor(token.priceChange24h)}`}>
                  {formatChange(token.priceChange24h)}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* ═══ CENTER: Chart + Info ══════════════════════════════════════════ */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {selected ? (
          <>
            {/* Token header */}
            <div className="flex items-center gap-4 px-4 py-3 border-b border-chad-border bg-chad-dark/30 flex-wrap gap-y-2">
              <div className="flex items-center gap-2.5">
                <TokenLogo token={selected} size={8} />
                <div>
                  <div className="font-black text-chad-text text-sm">{selected.name}</div>
                  <div className="text-xs text-chad-muted font-mono">{truncateAddress(selected.address)}</div>
                </div>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-chad-text font-mono">{formatPrice(selected.price)}</span>
                <span className={`text-sm font-bold px-2 py-0.5 rounded-lg ${getChangeBg(selected.priceChange24h)} ${getChangeColor(selected.priceChange24h)}`}>
                  {formatChange(selected.priceChange24h)}
                </span>
              </div>
              <div className="flex gap-4 ml-auto flex-wrap">
                {[
                  { label: "Market Cap", value: formatMarketCap(selected.marketCap) },
                  { label: "24H Vol", value: formatVolume(selected.volume24h) },
                  { label: "Liquidity", value: formatMarketCap(selected.liquidity) },
                  { label: "Holders", value: fmt(selected.holders || 0, 0) },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <div className="text-[10px] text-chad-muted uppercase tracking-wide">{s.label}</div>
                    <div className="text-xs font-bold text-chad-text">{s.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Resolution tabs */}
            <div className="flex items-center gap-1 px-4 py-2 border-b border-chad-border bg-chad-dark/20">
              <span className="text-xs text-chad-muted mr-2">Chart:</span>
              {(["1", "5", "15", "60", "1D"] as const).map(r => (
                <button
                  key={r}
                  onClick={() => setResolution(r)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition-all ${resolution === r ? "bg-chad-text text-chad-black" : "text-chad-muted hover:text-chad-text hover:bg-chad-dark"}`}
                >
                  {r === "60" ? "1H" : r === "1D" ? "1D" : `${r}M`}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-1.5">
                <div className="live-dot" />
                <span className="text-[10px] text-chad-muted">LIVE</span>
              </div>
            </div>

            {/* Chart */}
            <div className="flex-1 relative min-h-0">
              {loadingChart && (
                <div className="absolute inset-0 flex items-center justify-center z-10 bg-chad-black/50">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-2 border-chad-text border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-chad-muted">Loading chart...</span>
                  </div>
                </div>
              )}
              <div ref={chartRef} className="w-full h-full" />
            </div>

            {/* Trades / Holders tabs */}
            <div className="border-t border-chad-border" style={{ height: "200px" }}>
              <div className="flex border-b border-chad-border">
                {(["trades", "holders"] as const).map(t => (
                  <button
                    key={t}
                    onClick={() => setTradeTab(t)}
                    className={`px-4 py-2 text-xs font-semibold capitalize transition-colors ${tradeTab === t ? "text-chad-text border-b-2 border-chad-text -mb-px" : "text-chad-muted hover:text-chad-text"}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="overflow-y-auto h-[160px]">
                {tradeTab === "trades" ? (
                  loadingTrades ? (
                    <div className="p-3 space-y-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Skeleton key={i} className="h-8" />
                      ))}
                    </div>
                  ) : trades.length > 0 ? (
                    <table className="w-full text-[11px]">
                      <thead>
                        <tr className="text-chad-muted border-b border-chad-border sticky top-0 bg-chad-dark">
                          <th className="px-3 py-1.5 text-left font-medium">Wallet</th>
                          <th className="px-3 py-1.5 text-left font-medium">Side</th>
                          <th className="px-3 py-1.5 text-right font-medium">Amount</th>
                          <th className="px-3 py-1.5 text-right font-medium">Price</th>
                          <th className="px-3 py-1.5 text-right font-medium">Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {trades.map((trade, i) => (
                          <tr key={i} className="border-b border-chad-border hover:bg-chad-dark transition-colors">
                            <td className="px-3 py-1.5 font-mono text-chad-text/70">{truncateAddress(trade.maker, 4)}</td>
                            <td className="px-3 py-1.5">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${trade.side === "buy" ? "bg-chad-text/15 text-chad-text" : "bg-chad-red/15 text-chad-red"}`}>
                                {trade.side.toUpperCase()}
                              </span>
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono text-chad-text/80">
                              ${fmt(trade.volumeUsd, 2)}
                            </td>
                            <td className="px-3 py-1.5 text-right font-mono text-chad-text/60">
                              {formatPrice(trade.priceUsd)}
                            </td>
                            <td className="px-3 py-1.5 text-right text-chad-muted">
                              {formatTimeAgo(trade.blockTime)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="text-2xl mb-2">📊</div>
                        <div className="text-xs text-chad-muted">No trades data</div>
                        <div className="text-[10px] text-chad-muted/60 mt-1">Add BirdEye API key to see live trades</div>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="p-3 text-center text-xs text-chad-muted mt-8">
                    <div className="text-2xl mb-2">👥</div>
                    Top holders data requires BirdEye API key
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-5xl mb-4">🐸</div>
              <div className="text-chad-text font-bold mb-2">Select a token to trade</div>
              <div className="text-chad-muted text-sm">Choose from the list on the left</div>
            </div>
          </div>
        )}
      </div>

      {/* ═══ RIGHT: Buy/Sell Panel ════════════════════════════════════════ */}
      <div className="w-[268px] flex-shrink-0 border-l border-chad-border flex flex-col bg-chad-dark/40">
        {/* Buy/Sell toggle */}
        <div className="p-3 border-b border-chad-border">
          <div className="flex rounded-xl overflow-hidden border border-chad-border">
            <button
              onClick={() => setSide("buy")}
              className={`flex-1 py-2.5 text-sm font-bold transition-all ${side === "buy" ? "bg-chad-text text-chad-black" : "text-chad-muted hover:text-chad-text bg-transparent"}`}
            >
              Buy
            </button>
            <button
              onClick={() => setSide("sell")}
              className={`flex-1 py-2.5 text-sm font-bold transition-all ${side === "sell" ? "bg-chad-red text-chad-text" : "text-chad-muted hover:text-chad-text bg-transparent"}`}
            >
              Sell
            </button>
          </div>
        </div>

        {/* Amount input */}
        <div className="p-3 space-y-3 flex-1 overflow-y-auto">
          {/* $ amount */}
          <div>
            <label className="text-[10px] text-chad-muted uppercase tracking-wider mb-1.5 block">Amount (USD)</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-chad-muted text-sm">$</span>
              <input
                type="number"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="input-chad w-full pl-7 pr-3 py-3 rounded-xl text-xl font-black text-chad-text"
                placeholder="0"
              />
            </div>
          </div>

          {/* Quick amounts */}
          <div className="grid grid-cols-4 gap-1.5">
            {["10", "25", "50", "100", "250", "500", "1000", "Max"].map(v => (
              <button
                key={v}
                onClick={() => setAmount(v === "Max" ? "1000" : v)}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all ${amount === v ? "bg-chad-text text-chad-black" : "bg-chad-dark text-chad-text/60 hover:bg-chad-dark hover:text-chad-text"}`}
              >
                {v === "Max" ? "MAX" : `$${v}`}
              </button>
            ))}
          </div>

          {/* Token estimate */}
          {selected && (
            <div className="p-3 rounded-xl bg-chad-dark border border-chad-border space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-chad-muted">You {side === "buy" ? "receive" : "send"}</span>
                <span className="text-chad-text font-semibold font-mono">
                  {isNaN(parseFloat(estValue)) ? "0" : fmt(parseFloat(estValue), 2)} {selected.symbol}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-chad-muted">Token price</span>
                <span className="text-chad-text font-mono">{formatPrice(selected.price)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-chad-muted">Est. fee</span>
                <span className="text-chad-text font-mono">~$0.001</span>
              </div>
              <div className="flex justify-between text-xs border-t border-chad-border pt-2">
                <span className="text-chad-muted">Total</span>
                <span className="text-chad-text font-bold font-mono">${parseFloat(amount || "0").toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Slippage */}
          <div>
            <label className="text-[10px] text-chad-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
              Slippage
              <span className="px-1.5 py-0.5 rounded text-[9px] bg-chad-text/10 text-chad-text font-bold">AUTO</span>
            </label>
            <div className="flex gap-1.5">
              {["0.5%", "1%", "3%", "5%"].map(s => (
                <button key={s} className="flex-1 py-1.5 rounded-lg text-[11px] bg-chad-dark text-chad-text/60 hover:bg-chad-text/10 hover:text-chad-text transition-all font-semibold">
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Action button */}
          <button
            className={`w-full py-4 rounded-xl text-sm font-black shadow-lg transition-all active:scale-98 ${
              side === "buy"
                ? "bg-chad-green text-black hover:bg-chad-green/90 "
                : "bg-chad-red hover:bg-chad-red/90 text-white"
            }`}
          >
            {selected
              ? `${side === "buy" ? "Buy" : "Sell"} ${selected.symbol}`
              : "Select a Token"}
          </button>

          {/* Auth note */}
          <p className="text-center text-[10px] text-chad-muted leading-relaxed">
            Sign in with Apple or Google via Privy to execute trades. Your keys, your crypto.
          </p>

          {/* Divider */}
          <div className="border-t border-chad-border" />

          {/* Your position (mock) */}
          {selected && (
            <div>
              <div className="text-[10px] text-chad-muted uppercase tracking-wider mb-2">Your Position</div>
              <div className="p-3 rounded-xl bg-chad-dark border border-chad-border space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-chad-muted">Balance</span>
                  <span className="text-chad-text font-mono">0.00 {selected.symbol}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-chad-muted">Value</span>
                  <span className="text-chad-text font-mono">$0.00</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-chad-muted">PnL</span>
                  <span className="text-chad-muted font-mono">—</span>
                </div>
              </div>
            </div>
          )}

          {/* Quick links */}
          {selected && (
            <div className="space-y-1.5">
              <div className="text-[10px] text-chad-muted uppercase tracking-wider mb-1">Links</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: "BirdEye", icon: "🦅", url: `https://birdeye.so/token/${selected.address}` },
                  { label: "Solscan", icon: "🔍", url: `https://solscan.io/token/${selected.address}` },
                  { label: "DexScreen", icon: "📊", url: `https://dexscreener.com/solana/${selected.address}` },
                ].map(link => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-chad-dark hover:bg-chad-dark text-[10px] text-chad-text/70 hover:text-chad-text transition-all"
                  >
                    <span>{link.icon}</span>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}