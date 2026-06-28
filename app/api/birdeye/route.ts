import { NextRequest, NextResponse } from "next/server";

const BIRDEYE_BASE = "https://public-api.birdeye.so";
const BIRDEYE_KEY = process.env.BIRDEYE_API_KEY || "";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const path = searchParams.get("path");

  if (!path || !path.startsWith("/defi")) {
    return NextResponse.json({ error: "Missing or invalid 'path' param" }, { status: 400 });
  }

  if (!BIRDEYE_KEY) {
    console.error("BIRDEYE_API_KEY is not set on the server.");
    return NextResponse.json({ error: "Server is missing BIRDEYE_API_KEY" }, { status: 500 });
  }

  const forwarded = new URLSearchParams(searchParams);
  forwarded.delete("path");

  const url = `${BIRDEYE_BASE}${path}${forwarded.toString() ? `?${forwarded.toString()}` : ""}`;

  try {
    const res = await fetch(url, {
      headers: {
        "X-API-KEY": BIRDEYE_KEY,
        "x-chain": "solana",
        accept: "application/json",
      },
      cache: "no-store",
    });

    const text = await res.text();

    if (!res.ok) {
      // Log the real reason (bad key, rate limit, plan restriction, etc.) so it
      // shows up in your server logs instead of being swallowed.
      console.error(`BirdEye proxy [${res.status}] ${path}:`, text.slice(0, 400));
      return NextResponse.json(
        { error: "BirdEye API error", status: res.status, body: text.slice(0, 400) },
        { status: res.status }
      );
    }

    return new NextResponse(text, {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e: any) {
    console.error("BirdEye proxy fetch failed:", e);
    return NextResponse.json({ error: "Fetch failed", message: e?.message }, { status: 500 });
  }
}