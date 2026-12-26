import type { GameEntry, GameHubData, StreakData } from "@/types/hub";

export const STORAGE_KEY = "adarsh_game_hub_v1";

export function getSeedPokemonGames(now: string): GameEntry[] {
  const titles: Array<{ title: string; platform: string }> = [
    { title: "Pokémon Red / Blue", platform: "Game Boy" },
    { title: "Pokémon Gold / Silver / Crystal", platform: "Game Boy Color" },
    { title: "Pokémon Emerald", platform: "GBA" },
    { title: "Pokémon Platinum", platform: "Nintendo DS" },
    { title: "Pokémon HeartGold / SoulSilver", platform: "Nintendo DS" },
    { title: "Pokémon Black / White", platform: "Nintendo DS" },
    { title: "Pokémon Black 2 / White 2", platform: "Nintendo DS" },
    { title: "Pokémon X / Y", platform: "Nintendo 3DS" },
    { title: "Pokémon Sun / Moon", platform: "Nintendo 3DS" },
    { title: "Pokémon Sword / Shield", platform: "Nintendo Switch" },
    { title: "Pokémon Legends: Arceus", platform: "Nintendo Switch" },
    { title: "Pokémon Scarlet / Violet", platform: "Nintendo Switch" },
  ];
  return titles.map((item, idx) => ({
    id: `seed-pkmn-${idx + 1}`,
    title: item.title,
    coverUrl: null,
    platform: item.platform,
    category: "pokemon",
    status: null,
    playtimeHours: null,
    lastPlayed: null,
    rating: null,
    notes: null,
    updatedAt: now,
  }));
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getDefaultHubData(): GameHubData {
  const now = new Date().toISOString();
  return {
    version: 1,
    exportedAt: now,
    games: [...getSeedPokemonGames(now)],
    minecraftPvp: {
      username: null,
      lastSynced: null,
      cachedStats: null,
    },
    fpsMatchLogs: [],
    simulatorProgress: [],
    robloxExperiences: [],
    shadowFight2Log: [],
    pokemonRuns: [],
    pokemonLivingDex: [],
    pokemonReferenceCache: {
      species: {},
    },
    streak: {
      currentStreak: 0,
      longestStreak: 0,
      lastLoggedDate: null,
      totalSessionsLogged: 0,
    },
    settings: {
      lastExportAt: null,
      lastExportPromptAt: null,
      changesSinceExport: 0,
      onboardingSeen: false,
      preferredFpsGame: "valorant",
      preferredFpsDpi: 800,
      preferredFpsSens: 0.35,
    },
  };
}

export function loadHubData(): GameHubData {
  if (typeof window === "undefined") return getDefaultHubData();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getDefaultHubData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<GameHubData>;
    const defaults = getDefaultHubData();
    const existingGames = Array.isArray(parsed.games) ? parsed.games : defaults.games;
    const hasPokemonGames = existingGames.some((g) => g.category === "pokemon");
    const mergedGames = hasPokemonGames
      ? existingGames
      : [...existingGames, ...getSeedPokemonGames(new Date().toISOString())];

    return {
      ...defaults,
      ...parsed,
      version: 1,
      games: mergedGames,
      minecraftPvp: { ...defaults.minecraftPvp, ...(parsed.minecraftPvp ?? {}) },
      fpsMatchLogs: Array.isArray(parsed.fpsMatchLogs)
        ? parsed.fpsMatchLogs
        : defaults.fpsMatchLogs,
      simulatorProgress: Array.isArray(parsed.simulatorProgress)
        ? parsed.simulatorProgress
        : defaults.simulatorProgress,
      robloxExperiences: Array.isArray(parsed.robloxExperiences)
        ? parsed.robloxExperiences
        : defaults.robloxExperiences,
      shadowFight2Log: Array.isArray(parsed.shadowFight2Log)
        ? parsed.shadowFight2Log
        : defaults.shadowFight2Log,
      pokemonRuns: Array.isArray(parsed.pokemonRuns)
        ? parsed.pokemonRuns
        : defaults.pokemonRuns,
      pokemonLivingDex: Array.isArray(parsed.pokemonLivingDex)
        ? parsed.pokemonLivingDex
        : defaults.pokemonLivingDex,
      pokemonReferenceCache: {
        species: {
          ...(parsed.pokemonReferenceCache?.species ?? {}),
        },
      },
      streak: { ...defaults.streak, ...(parsed.streak ?? {}) },
      settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return getDefaultHubData();
  }
}

export function saveHubData(data: GameHubData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function exportHubDataToFile(data: GameHubData): GameHubData {
  const now = new Date().toISOString();
  const updated: GameHubData = {
    ...data,
    exportedAt: now,
    settings: {
      ...data.settings,
      lastExportAt: now,
      changesSinceExport: 0,
    },
  };
  const blob = new Blob([JSON.stringify(updated, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `game-hub-backup-${todayIsoDate()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return updated;
}

export function validateAndParseImport(rawText: string): GameHubData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Invalid JSON file. Please select a valid Game Hub backup.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Backup file has an unexpected format.");
  }
  const obj = parsed as Partial<GameHubData>;
  if (obj.version !== 1 || !Array.isArray(obj.games)) {
    throw new Error("This file doesn't look like a Game Hub v1 backup.");
  }
  const defaults = getDefaultHubData();
  return {
    ...defaults,
    ...obj,
    version: 1,
    minecraftPvp: { ...defaults.minecraftPvp, ...(obj.minecraftPvp ?? {}) },
    fpsMatchLogs: Array.isArray(obj.fpsMatchLogs) ? obj.fpsMatchLogs : [],
    simulatorProgress: Array.isArray(obj.simulatorProgress)
      ? obj.simulatorProgress
      : [],
    robloxExperiences: Array.isArray(obj.robloxExperiences)
      ? obj.robloxExperiences
      : [],
    shadowFight2Log: Array.isArray(obj.shadowFight2Log)
      ? obj.shadowFight2Log
      : [],
    pokemonRuns: Array.isArray(obj.pokemonRuns) ? obj.pokemonRuns : [],
    pokemonLivingDex: Array.isArray(obj.pokemonLivingDex)
      ? obj.pokemonLivingDex
      : [],
    pokemonReferenceCache: {
      species: {
        ...(obj.pokemonReferenceCache?.species ?? {}),
      },
    },
    streak: { ...defaults.streak, ...(obj.streak ?? {}) },
    settings: {
      ...defaults.settings,
      ...(obj.settings ?? {}),
      changesSinceExport: 0,
    },
  };
}

export function recordActivityStreak(streak: StreakData): StreakData {
  const today = todayIsoDate();
  if (streak.lastLoggedDate === today) {
    return {
      ...streak,
      totalSessionsLogged: streak.totalSessionsLogged + 1,
    };
  }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const nextStreak =
    streak.lastLoggedDate === yesterday ? streak.currentStreak + 1 : 1;
  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(streak.longestStreak, nextStreak),
    lastLoggedDate: today,
    totalSessionsLogged: streak.totalSessionsLogged + 1,
  };
}

export function shouldShowExportReminder(data: GameHubData): boolean {
  const { changesSinceExport, lastExportPromptAt, lastExportAt } = data.settings;
  if (changesSinceExport < 6) return false;

  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;

  if (lastExportPromptAt) {
    const sincePrompt = now - new Date(lastExportPromptAt).getTime();
    if (sincePrompt < sevenDaysMs) return false;
  }

  if (lastExportAt) {
    const sinceExport = now - new Date(lastExportAt).getTime();
    if (sinceExport < threeDaysMs) return false;
  }

  return true;
}

export interface AchievementBadge {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
}

export function computeAchievements(data: GameHubData): AchievementBadge[] {
  const totalHours = data.games.reduce(
    (sum, g) => sum + (g.playtimeHours ?? 0),
    0
  );
  const completedCount = data.games.filter((g) => g.status === "completed").length;
  const comboCount = data.shadowFight2Log.filter(
    (e) => e.entryType === "combo"
  ).length;
  const totalPrestige = data.simulatorProgress.reduce(
    (sum, s) => sum + s.prestige,
    0
  );

  return [
    {
      id: "ach-streak-3",
      title: "Locked In",
      description: "Maintain a 3-day activity streak",
      unlocked: data.streak.longestStreak >= 3,
      progressText: `${Math.min(data.streak.longestStreak, 3)}/3 days`,
    },
    {
      id: "ach-streak-7",
      title: "Weekly Grinder",
      description: "Reach a 7-day activity streak",
      unlocked: data.streak.longestStreak >= 7,
      progressText: `${Math.min(data.streak.longestStreak, 7)}/7 days`,
    },
    {
      id: "ach-hours-100",
      title: "Century Club",
      description: "Log 100+ total hours across your library",
      unlocked: totalHours >= 100,
      progressText: `${Math.round(totalHours)}/100 hrs`,
    },
    {
      id: "ach-completed-3",
      title: "Backlog Slayer",
      description: "Mark 3 games as Completed",
      unlocked: completedCount >= 3,
      progressText: `${Math.min(completedCount, 3)}/3 games`,
    },
    {
      id: "ach-prestige",
      title: "Rebirth Ready",
      description: "Reach 5+ total Prestiges in Simulators",
      unlocked: totalPrestige >= 5,
      progressText: `${Math.min(totalPrestige, 5)}/5 prestiges`,
    },
    {
      id: "ach-sf2-combos",
      title: "Shadow Technician",
      description: "Log 3+ Shadow Fight 2 combos",
      unlocked: comboCount >= 3,
      progressText: `${Math.min(comboCount, 3)}/3 combos`,
    },
  ];
}
