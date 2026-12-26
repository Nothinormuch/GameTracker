import { NextRequest, NextResponse } from "next/server";
import type { HypixelCachedStats } from "@/types/hub";

function parseHypixelRank(player: Record<string, unknown>): string {
  const rank = player.rank as string | undefined;
  if (rank && rank !== "NORMAL") {
    if (rank === "YOUTUBER") return "YOUTUBE";
    return rank;
  }
  const monthly = player.monthlyPackageRank as string | undefined;
  if (monthly === "SUPERSTAR") return "MVP++";
  const pkg =
    (player.newPackageRank as string | undefined) ||
    (player.packageRank as string | undefined);
  switch (pkg) {
    case "MVP_PLUS":
      return "MVP+";
    case "MVP":
      return "MVP";
    case "VIP_PLUS":
      return "VIP+";
    case "VIP":
      return "VIP";
    default:
      return "DEFAULT";
  }
}

function calcNetworkLevel(networkExp: number): number {
  if (!networkExp || networkExp <= 0) return 1;
  return Math.max(
    1,
    Math.floor(Math.sqrt(2 * networkExp + 30625) / 50 - 2.5)
  );
}

async function resolveMinecraftUuid(
  username: string
): Promise<{ uuid: string; name: string } | null> {
  // Primary: Mojang official profile API
  try {
    const res = await fetch(
      `https://api.mojang.com/users/profiles/minecraft/${encodeURIComponent(username)}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) }
    );
    if (res.ok) {
      const data = (await res.json()) as { id?: string; name?: string };
      if (data.id && data.name) {
        return { uuid: data.id, name: data.name };
      }
    }
  } catch {
    // Fall through to secondary resolver
  }

  // Secondary: PlayerDB
  try {
    const res = await fetch(
      `https://playerdb.co/api/player/minecraft/${encodeURIComponent(username)}`,
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(5000) }
    );
    if (res.ok) {
      const json = (await res.json()) as {
        success?: boolean;
        data?: { player?: { raw_id?: string; username?: string } };
      };
      const p = json.data?.player;
      if (json.success && p?.raw_id && p?.username) {
        return { uuid: p.raw_id, name: p.username };
      }
    }
  } catch {
    // Ignore
  }

  return null;
}

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username")?.trim();
  if (!username) {
    return NextResponse.json(
      { code: "INVALID_INPUT", message: "Please enter a Minecraft username." },
      { status: 400 }
    );
  }

  const apiKey = process.env.HYPIXEL_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        code: "MISSING_KEY",
        message:
          "HYPIXEL_API_KEY is not configured on the server. Add it in Vercel Project Settings → Environment Variables, or preview with Demo Stats.",
      },
      { status: 503 }
    );
  }

  const profile = await resolveMinecraftUuid(username);
  if (!profile) {
    return NextResponse.json(
      {
        code: "PLAYER_NOT_FOUND",
        message: `No Minecraft account found for "${username}".`,
      },
      { status: 404 }
    );
  }

  try {
    const hypixelRes = await fetch(
      `https://api.hypixel.net/v2/player?uuid=${encodeURIComponent(profile.uuid)}`,
      {
        headers: { "API-Key": apiKey },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (hypixelRes.status === 429) {
      return NextResponse.json(
        {
          code: "RATE_LIMITED",
          message: "Hypixel API rate limit reached. Try again in a minute.",
        },
        { status: 429 }
      );
    }

    if (hypixelRes.status === 403) {
      return NextResponse.json(
        {
          code: "INVALID_KEY",
          message: "The configured HYPIXEL_API_KEY was rejected by Hypixel.",
        },
        { status: 502 }
      );
    }

    if (!hypixelRes.ok) {
      return NextResponse.json(
        {
          code: "UPSTREAM_ERROR",
          message: `Hypixel API returned status ${hypixelRes.status}.`,
        },
        { status: 502 }
      );
    }

    const payload = (await hypixelRes.json()) as {
      success?: boolean;
      player?: Record<string, unknown> | null;
    };

    if (!payload.success || !payload.player) {
      return NextResponse.json(
        {
          code: "NEVER_JOINED",
          message: `${profile.name} has never logged onto Hypixel.`,
        },
        { status: 404 }
      );
    }

    const p = payload.player;
    const stats = (p.stats as Record<string, Record<string, number>> | undefined) ?? {};
    const bw = stats.Bedwars ?? {};
    const duels = stats.Duels ?? {};
    const achievements =
      (p.achievements as Record<string, number> | undefined) ?? {};

    const result: HypixelCachedStats = {
      uuid: profile.uuid,
      displayName: (p.displayname as string) || profile.name,
      rank: parseHypixelRank(p),
      networkLevel: calcNetworkLevel(Number(p.networkExp ?? 0)),
      karma: Number(p.karma ?? 0),
      lastLogin: typeof p.lastLogin === "number" ? p.lastLogin : null,
      lastLogout: typeof p.lastLogout === "number" ? p.lastLogout : null,
      bedwars: {
        level: Number(achievements.bedwars_level ?? 0),
        wins: Number(bw.wins_bedwars ?? 0),
        losses: Number(bw.losses_bedwars ?? 0),
        finalKills: Number(bw.final_kills_bedwars ?? 0),
        finalDeaths: Number(bw.final_deaths_bedwars ?? 0),
        bedsBroken: Number(bw.beds_broken_bedwars ?? 0),
        winstreak: Number(bw.winstreak ?? 0),
      },
      duels: {
        wins: Number(duels.wins ?? 0),
        losses: Number(duels.losses ?? 0),
        kills: Number(duels.kills ?? 0),
        deaths: Number(duels.deaths ?? 0),
        bestWinstreak: Number(duels.best_overall_winstreak ?? 0),
        currentWinstreak: Number(duels.current_winstreak ?? 0),
      },
    };

    return NextResponse.json({ stats: result });
  } catch {
    return NextResponse.json(
      {
        code: "UPSTREAM_ERROR",
        message: "Failed to reach Hypixel API. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
