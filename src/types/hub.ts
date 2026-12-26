export type GameStatus = "playing" | "completed" | "backlog" | "dropped";

export type GameCategory =
  | "minecraft-pvp"
  | "fps"
  | "simulator"
  | "roblox"
  | "shadowfight2"
  | "pokemon"
  | "other";

export interface GameEntry {
  id: string;
  title: string;
  coverUrl: string | null;
  platform?: string | null;
  category: GameCategory;
  status: GameStatus | null;
  playtimeHours: number | null;
  lastPlayed: string | null;
  rating: number | null;
  notes: string | null;
  updatedAt: string;
}

export interface HypixelCachedStats {
  uuid: string;
  displayName: string;
  rank: string;
  networkLevel: number;
  karma: number;
  lastLogin: number | null;
  lastLogout: number | null;
  bedwars: {
    level: number;
    wins: number;
    losses: number;
    finalKills: number;
    finalDeaths: number;
    bedsBroken: number;
    winstreak: number;
  };
  duels: {
    wins: number;
    losses: number;
    kills: number;
    deaths: number;
    bestWinstreak: number;
    currentWinstreak: number;
  };
  isDemo?: boolean;
}

export interface MinecraftPvpData {
  username: string | null;
  lastSynced: string | null;
  cachedStats: HypixelCachedStats | null;
}

export interface FpsMatchLog {
  id: string;
  gameTitle: string;
  mapOrMode: string;
  kills: number;
  deaths: number;
  assists: number;
  result: "win" | "loss" | "draw";
  date: string;
  notes: string | null;
}

export interface SimulatorProgress {
  id: string;
  gameTitle: string;
  level: number;
  nextMilestone: number;
  prestige: number;
  currentZone: string;
  upgrades: string[];
  notes: string | null;
}

export interface RobloxExperience {
  id: string;
  title: string;
  genre: string;
  status: GameStatus;
  favorite: boolean;
  notes: string | null;
  updatedAt: string;
}

export interface ShadowFight2Entry {
  id: string;
  entryType: "combo" | "boss" | "gear";
  title: string;
  subtitle: string | null;
  completed?: boolean;
  eclipse?: boolean;
  notes: string | null;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastLoggedDate: string | null; // YYYY-MM-DD
  totalSessionsLogged: number;
}

export interface HubSettings {
  lastExportAt: string | null;
  lastExportPromptAt: string | null;
  changesSinceExport: number;
  onboardingSeen: boolean;
  preferredFpsGame: string;
  preferredFpsDpi: number;
  preferredFpsSens: number;
}

export type PokemonEncounterState = "active" | "boxed" | "dead";

export interface PokemonEncounter {
  id: string;
  route: string;
  species: string;
  nickname: string | null;
  caught: boolean;
  state: PokemonEncounterState;
  notes: string | null;
}

export interface PokemonRun {
  id: string;
  name: string;
  gameVersion: string;
  createdAt: string;
  encounters: PokemonEncounter[];
}

export interface PokemonLivingDexEntry {
  gameId: string;
  caughtSpecies: string[];
}

export interface PokemonCachedSpecies {
  name: string;
  id: number;
  spriteUrl: string | null;
  types: string[];
  abilities: string[];
  stats: Array<{ name: string; value: number }>;
}

export interface GameHubData {
  version: 1;
  exportedAt: string;
  games: GameEntry[];
  minecraftPvp: MinecraftPvpData;
  fpsMatchLogs: FpsMatchLog[];
  simulatorProgress: SimulatorProgress[];
  robloxExperiences: RobloxExperience[];
  shadowFight2Log: ShadowFight2Entry[];
  pokemonRuns: PokemonRun[];
  pokemonLivingDex: PokemonLivingDexEntry[];
  pokemonReferenceCache: {
    species: Record<string, PokemonCachedSpecies>;
  };
  streak: StreakData;
  settings: HubSettings;
}

export interface ScreenshotItem {
  id: string;
  gameTitle: string;
  caption: string;
  dataUrl: string;
  createdAt: string;
}
