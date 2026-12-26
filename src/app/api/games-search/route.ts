import { NextRequest, NextResponse } from "next/server";

export interface GameSearchResult {
  id: string;
  title: string;
  coverUrl: string | null;
  releaseYear: string | null;
  platform: string | null;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim();
  if (!query || query.length < 2) {
    return NextResponse.json({ results: [], source: "none" });
  }

  const rawgKey = process.env.RAWG_API_KEY;

  // Primary: RAWG.io API (when RAWG_API_KEY is configured)
  if (rawgKey) {
    try {
      const res = await fetch(
        `https://api.rawg.io/api/games?key=${encodeURIComponent(
          rawgKey
        )}&search=${encodeURIComponent(query)}&page_size=6`,
        { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          results?: Array<{
            id: number;
            name: string;
            background_image?: string | null;
            released?: string | null;
            platforms?: Array<{ platform?: { name?: string } }>;
          }>;
        };
        const results: GameSearchResult[] = (json.results ?? []).map((g) => ({
          id: `rawg-${g.id}`,
          title: g.name,
          coverUrl: g.background_image ?? null,
          releaseYear: g.released ? g.released.slice(0, 4) : null,
          platform:
            g.platforms
              ?.slice(0, 2)
              .map((p) => p.platform?.name)
              .filter(Boolean)
              .join(", ") || null,
        }));
        return NextResponse.json({ results, source: "rawg" });
      }
    } catch {
      // Fall through to Steam Store fallback
    }
  }

  // Fallback: Steam Store public search (no key required)
  try {
    const res = await fetch(
      `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(
        query
      )}&l=english&cc=US`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        items?: Array<{
          id: number;
          name: string;
          tiny_image?: string;
        }>;
      };
      const results: GameSearchResult[] = (json.items ?? [])
        .slice(0, 6)
        .map((item) => ({
          id: `steam-${item.id}`,
          title: item.name,
          coverUrl: item.tiny_image ?? null,
          releaseYear: null,
          platform: "PC (Steam)",
        }));
      return NextResponse.json({ results, source: "steam" });
    }
  } catch {
    // Ignore and return empty
  }

  return NextResponse.json({ results: [], source: "none" });
}
