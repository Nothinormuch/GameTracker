import { NextResponse } from "next/server";

export interface NewsItem {
  id: string;
  game: string;
  category: "minecraft" | "fps" | "simulator" | "roblox";
  title: string;
  summary: string;
  url: string;
  publishedAt: string;
  source: string;
}

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]*>/g, " ")
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 180);
}

async function fetchSteamNews(
  appid: number,
  gameName: string,
  category: NewsItem["category"]
): Promise<NewsItem[]> {
  const res = await fetch(
    `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=${appid}&count=3&maxlength=240&format=json`,
    { next: { revalidate: 600 }, signal: AbortSignal.timeout(5000) }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    appnews?: {
      newsitems?: Array<{
        gid: string;
        title: string;
        url: string;
        contents: string;
        date: number;
        feedlabel?: string;
      }>;
    };
  };
  return (data.appnews?.newsitems ?? []).map((item) => ({
    id: `steam-${appid}-${item.gid}`,
    game: gameName,
    category,
    title: item.title,
    summary: stripHtml(item.contents || "View full patch notes on Steam."),
    url: item.url,
    publishedAt: new Date(item.date * 1000).toISOString(),
    source: item.feedlabel || "Steam News",
  }));
}

async function fetchMinecraftPatchNotes(): Promise<NewsItem[]> {
  const res = await fetch(
    "https://launchercontent.mojang.com/v2/javaPatchNotes.json",
    { next: { revalidate: 600 }, signal: AbortSignal.timeout(5000) }
  );
  if (!res.ok) return [];
  const data = (await res.json()) as {
    entries?: Array<{
      id: string;
      title: string;
      version: string;
      type: string;
      shortText?: string;
      date?: string;
    }>;
  };
  return (data.entries ?? []).slice(0, 4).map((entry) => ({
    id: `mc-${entry.id}`,
    game: "Minecraft Java",
    category: "minecraft",
    title: entry.title,
    summary: entry.shortText || `Minecraft ${entry.version} (${entry.type})`,
    url: "https://www.minecraft.net/en-us/article",
    publishedAt: entry.date ? new Date(entry.date).toISOString() : new Date().toISOString(),
    source: "Mojang Patch Notes",
  }));
}

export async function GET() {
  const results = await Promise.allSettled([
    fetchMinecraftPatchNotes(),
    fetchSteamNews(730, "Counter-Strike 2", "fps"),
    fetchSteamNews(1468260, "Leaf Blower Revolution", "simulator"),
  ]);

  const items: NewsItem[] = [];
  for (const res of results) {
    if (res.status === "fulfilled") {
      items.push(...res.value);
    }
  }

  items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

  return NextResponse.json({
    items,
    fetchedAt: new Date().toISOString(),
  });
}
