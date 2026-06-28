import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "ChadWallet — Find the next 100x memecoins",
  description:
    "The social-first memecoin trading app. Buy, sell, and launch memecoins in seconds. Follow KOL traders, catch early trends, and never miss out again.",
  keywords: "memecoin, trading, solana, crypto, meme coins, KOL traders, pump.fun",
  openGraph: {
    title: "ChadWallet — Find the next 100x memecoins",
    description: "The social-first memecoin trading app on Solana",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-chad-black text-chad-text antialiased">{children}</body>
    </html>
  );
}
