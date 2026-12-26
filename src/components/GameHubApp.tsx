"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Swords,
  Crosshair,
  Wind,
  Blocks,
  Flame,
  Download,
  X,
  Sparkles,
  Plus,
} from "lucide-react";
import type {
  GameCategory,
  GameEntry,
  GameHubData,
  GameStatus,
} from "@/types/hub";
import {
  loadHubData,
  saveHubData,
  getDefaultHubData,
  exportHubDataToFile,
  generateId,
  todayIsoDate,
  recordActivityStreak,
  shouldShowExportReminder,
} from "@/lib/storage";
import { HeaderBar, type HubTab } from "@/components/HeaderBar";
import { ContinueSection } from "@/components/ContinueSection";
import { GameLibrary } from "@/components/GameLibrary";
import { MinecraftPvpModule } from "@/components/modules/MinecraftPvpModule";
import { FpsModule } from "@/components/modules/FpsModule";
import { SimulatorModule } from "@/components/modules/SimulatorModule";
import { RobloxModule } from "@/components/modules/RobloxModule";
import { ShadowFight2Module } from "@/components/modules/ShadowFight2Module";
import { PokemonModule } from "@/components/modules/PokemonModule";
import { SessionTimer } from "@/components/utilities/SessionTimer";
import { BacklogRandomizer } from "@/components/utilities/BacklogRandomizer";
import { StreakAchievements } from "@/components/utilities/StreakAchievements";
import { NewsFeed } from "@/components/utilities/NewsFeed";
import { ScreenshotShelf } from "@/components/utilities/ScreenshotShelf";
import { DataSafetyModal } from "@/components/DataSafetyModal";
import { AboutGiftModal } from "@/components/AboutGiftModal";
import { OnboardingWalkthrough } from "@/components/OnboardingWalkthrough";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY, fadeSlideUp } from "@/lib/motion";

type UtilityToolKey = "minecraft" | "fps" | "simulator" | "roblox" | "sf2";

const UTILITY_TOOLS: Array<{
  id: UtilityToolKey;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  accent: string;
}> = [
  { id: "minecraft", label: "Minecraft PvP", Icon: Swords, accent: "text-emerald-300" },
  { id: "fps", label: "FPS Tools & Logs", Icon: Crosshair, accent: "text-rose-300" },
  { id: "simulator", label: "Simulators", Icon: Wind, accent: "text-amber-300" },
  { id: "roblox", label: "Roblox Shelf", Icon: Blocks, accent: "text-indigo-300" },
  { id: "sf2", label: "Shadow Fight 2", Icon: Flame, accent: "text-purple-300" },
];

export function GameHubApp() {
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState<GameHubData | null>(null);
  const [activeTab, setActiveTab] = useState<HubTab>("home");
  const [activeTool, setActiveTool] = useState<UtilityToolKey>("minecraft");
  const [selectedLibraryGameId, setSelectedLibraryGameId] = useState<string | null>(
    null
  );

  // Onboarding, Modals & Toasts
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [showExportToast, setShowExportToast] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Persistent Session Timer state
  const [timerGameId, setTimerGameId] = useState<string>("");
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Load from localStorage on client mount
  useEffect(() => {
    let cancelled = false;
    let toastTimer: number | undefined;

    Promise.resolve().then(() => {
      if (cancelled) return;
      const loaded = loadHubData();
      setData(loaded);
      const firstTracked = loaded.games.find((g) => g.status !== null);
      setTimerGameId(firstTracked?.id ?? loaded.games[0]?.id ?? "");
      setOnboardingOpen(!loaded.settings.onboardingSeen);
      setMounted(true);

      if (loaded.settings.onboardingSeen && shouldShowExportReminder(loaded)) {
        toastTimer = window.setTimeout(() => {
          setShowExportToast(true);
        }, 2500);
      }
    });

    return () => {
      cancelled = true;
      if (toastTimer) window.clearTimeout(toastTimer);
    };
  }, []);

  // Save to localStorage whenever data changes after mount
  useEffect(() => {
    if (!mounted || !data) return;
    saveHubData(data);
  }, [data, mounted]);

  // Session timer tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  // Best-effort beforeunload reminder when timer is active or many unsaved exports
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (timerRunning || (data?.settings.changesSinceExport ?? 0) >= 8) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [timerRunning, data?.settings.changesSinceExport]);

  const notify = useCallback((msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => {
      setStatusToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const updateData = useCallback(
    (updater: (prev: GameHubData) => GameHubData) => {
      setData((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        return {
          ...next,
          settings: {
            ...next.settings,
            changesSinceExport: next.settings.changesSinceExport + 1,
          },
        };
      });
    },
    []
  );

  const markOnboardingSeen = useCallback(() => {
    setOnboardingOpen(false);
    setData((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              onboardingSeen: true,
            },
          }
        : prev
    );
  }, []);

  // Core Game Tracker actions
  const handleAddGame = (input: {
    title: string;
    category: GameCategory;
    coverUrl: string | null;
    platform?: string | null;
    status: GameStatus;
  }) => {
    const now = new Date().toISOString();
    const newGame: GameEntry = {
      id: generateId(),
      title: input.title,
      category: input.category,
      coverUrl: input.coverUrl,
      platform: input.platform ?? null,
      status: input.status,
      playtimeHours: null,
      lastPlayed: null,
      rating: null,
      notes: null,
      updatedAt: now,
    };
    updateData((prev) => ({
      ...prev,
      games: [newGame, ...prev.games],
    }));
    notify(`Added "${newGame.title}"`);
  };

  const handleUpdateGame = (id: string, patch: Partial<GameEntry>) => {
    const now = new Date().toISOString();
    updateData((prev) => ({
      ...prev,
      games: prev.games.map((g) =>
        g.id === id ? { ...g, ...patch, updatedAt: now } : g
      ),
    }));
  };

  const handleDeleteGame = (id: string) => {
    updateData((prev) => ({
      ...prev,
      games: prev.games.filter((g) => g.id !== id),
    }));
    notify("Removed game from library");
  };

  const handleQuickAddTime = (id: string, hours: number) => {
    const now = new Date().toISOString();
    updateData((prev) => ({
      ...prev,
      games: prev.games.map((g) =>
        g.id === id
          ? {
              ...g,
              playtimeHours: Number(((g.playtimeHours ?? 0) + hours).toFixed(2)),
              lastPlayed: todayIsoDate(),
              updatedAt: now,
            }
          : g
      ),
      streak: recordActivityStreak(prev.streak),
    }));
    notify(`Logged +${hours}h`);
  };

  const handleStartTimerForGame = (gameId: string) => {
    setTimerGameId(gameId);
    setTimerRunning(true);
    const g = data?.games.find((x) => x.id === gameId);
    if (g) notify(`Timer started for ${g.title}`);
  };

  const handleStopAndSaveTimer = () => {
    if (!data) return;
    setTimerRunning(false);
    const targetId = timerGameId || data.games[0]?.id;
    if (!targetId) {
      setTimerSeconds(0);
      return;
    }
    const addedHours = Math.max(0.05, Number((timerSeconds / 3600).toFixed(2)));
    const now = new Date().toISOString();
    const targetGame = data.games.find((g) => g.id === targetId);
    updateData((prev) => ({
      ...prev,
      games: prev.games.map((g) =>
        g.id === targetId
          ? {
              ...g,
              playtimeHours: Number(
                ((g.playtimeHours ?? 0) + addedHours).toFixed(2)
              ),
              lastPlayed: todayIsoDate(),
              updatedAt: now,
            }
          : g
      ),
      streak: recordActivityStreak(prev.streak),
    }));
    setTimerSeconds(0);
    notify(`Saved +${addedHours}h to ${targetGame?.title ?? "game"}`);
  };

  const handleExportNow = () => {
    if (!data) return;
    const updated = exportHubDataToFile(data);
    setData(updated);
    setShowExportToast(false);
    notify("Exported backup JSON");
  };

  const dismissExportReminder = () => {
    setShowExportToast(false);
    setData((prev) =>
      prev
        ? {
            ...prev,
            settings: {
              ...prev.settings,
              lastExportPromptAt: new Date().toISOString(),
            },
          }
        : prev
    );
  };

  if (!mounted || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#070b14]">
        <div className="flex items-center gap-2 text-sm font-mono text-slate-400">
          <Sparkles className="w-4 h-4 text-sky-400 animate-pulse" />
          <span>Loading Game Hub...</span>
        </div>
      </div>
    );
  }

  const trackedGames = data.games.filter((g) => g.status !== null);

  return (
    <div className="min-h-screen flex flex-col">
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        timerRunning={timerRunning}
        timerSeconds={timerSeconds}
        onOpenTimer={() => setActiveTab("utilities")}
        onExportNow={handleExportNow}
        onOpenDataSafety={() => setDataModalOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <AnimatePresence mode="wait">
          {/* 1. HOME / DASHBOARD: Lightweight Landing Only */}
          {activeTab === "home" && (
            <motion.div
              key="home"
              variants={fadeSlideUp}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              {/* Single-Purpose Header + Primary Add Game CTA */}
              <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl font-bold text-slate-100">
                    Welcome to your Game Hub
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Pick up where you left off, add a new title, or spin your
                    backlog.
                  </p>
                </div>
                <TactileButton
                  data-tour="add-game"
                  variant="primary"
                  size="lg"
                  onClick={() => setActiveTab("library")}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Game</span>
                </TactileButton>
              </div>

              {/* Continue Playing */}
              <ContinueSection
                games={trackedGames}
                activeTimerGameId={timerRunning ? timerGameId : null}
                onStatusChange={(id, status) =>
                  handleUpdateGame(id, { status })
                }
                onQuickAddTime={handleQuickAddTime}
                onStartTimer={handleStartTimerForGame}
                onOpenLibrary={() => setActiveTab("library")}
                onSelectGame={(game) => {
                  setSelectedLibraryGameId(game.id);
                  setActiveTab("library");
                }}
              />

              {/* Backlog Randomizer */}
              <BacklogRandomizer
                games={trackedGames}
                onStartPlaying={(id) => {
                  handleUpdateGame(id, { status: "playing" });
                  handleStartTimerForGame(id);
                }}
              />
            </motion.div>
          )}

          {/* 2. LIBRARY: Complete Core Game Tracker */}
          {activeTab === "library" && (
            <motion.div
              key="library"
              variants={fadeSlideUp}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-5"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-100">
                  Game Library
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Search, add, filter, and manage every game in your collection.
                </p>
              </div>

              <GameLibrary
                games={data.games}
                onAddGame={handleAddGame}
                onUpdateGame={handleUpdateGame}
                onDeleteGame={handleDeleteGame}
                onStartTimer={handleStartTimerForGame}
                selectedGameId={selectedLibraryGameId}
                onClearSelectedGame={() => setSelectedLibraryGameId(null)}
              />
            </motion.div>
          )}

          {/* 3. POKÉMON: Complete Dedicated Module */}
          {activeTab === "pokemon" && (
            <motion.div
              key="pokemon"
              variants={fadeSlideUp}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-5"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-100">Pokémon</h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Nuzlocke challenge runs, mainline game log, Living Dex &amp;
                  mid-run reference tools.
                </p>
              </div>

              <PokemonModule
                runs={data.pokemonRuns}
                pokemonGames={data.games.filter(
                  (g) => g.category === "pokemon"
                )}
                livingDex={data.pokemonLivingDex}
                speciesCache={data.pokemonReferenceCache.species}
                onUpdateRuns={(runs) =>
                  updateData((prev) => ({ ...prev, pokemonRuns: runs }))
                }
                onUpdateGameStatus={(gameId, status) =>
                  handleUpdateGame(gameId, { status })
                }
                onAddPokemonGame={(title, platform) =>
                  handleAddGame({
                    title,
                    category: "pokemon",
                    coverUrl: null,
                    platform,
                    status: "backlog",
                  })
                }
                onUpdateLivingDex={(next) =>
                  updateData((prev) => ({ ...prev, pokemonLivingDex: next }))
                }
                onCacheSpecies={(sp) =>
                  setData((prev) =>
                    prev
                      ? {
                          ...prev,
                          pokemonReferenceCache: {
                            species: {
                              ...prev.pokemonReferenceCache.species,
                              [sp.name.toLowerCase()]: sp,
                              [String(sp.id)]: sp,
                            },
                          },
                        }
                      : prev
                  )
                }
              />
            </motion.div>
          )}

          {/* 4. STATS & UTILITIES */}
          {activeTab === "utilities" && (
            <motion.div
              key="utilities"
              variants={fadeSlideUp}
              initial="initial"
              animate="animate"
              exit="exit"
              className="space-y-6"
            >
              <div>
                <h1 className="text-xl font-bold text-slate-100">
                  Stats &amp; Utilities
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Session timer, streaks, game-specific tools, screenshots &amp;
                  patch notes.
                </p>
              </div>

              <SessionTimer
                games={trackedGames.length > 0 ? trackedGames : data.games}
                selectedGameId={timerGameId || data.games[0]?.id || ""}
                elapsedSeconds={timerSeconds}
                isRunning={timerRunning}
                onSelectGame={setTimerGameId}
                onToggleRun={() => setTimerRunning((r) => !r)}
                onStopAndSave={handleStopAndSaveTimer}
                onDiscard={() => {
                  setTimerRunning(false);
                  setTimerSeconds(0);
                }}
              />

              <StreakAchievements data={data} />

              {/* Game-Specific Tools Switcher */}
              <section className="space-y-4">
                <div className="flex items-center gap-1.5 flex-wrap bg-[#0e1525] p-1.5 rounded-2xl border border-slate-800/90">
                  {UTILITY_TOOLS.map((m) => {
                    const Icon = m.Icon;
                    const active = activeTool === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveTool(m.id)}
                        className={`relative px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer ${
                          active
                            ? "text-slate-100"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="utility-tool-pill"
                            transition={SPRING_SNAPPY}
                            className="absolute inset-0 rounded-xl bg-slate-800/90 border border-slate-600/50"
                          />
                        )}
                        <Icon
                          className={`w-3.5 h-3.5 relative z-10 ${m.accent}`}
                        />
                        <span className="relative z-10">{m.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTool === "minecraft" && (
                  <MinecraftPvpModule
                    data={data.minecraftPvp}
                    onUpdate={(next) =>
                      updateData((prev) => ({ ...prev, minecraftPvp: next }))
                    }
                  />
                )}

                {activeTool === "fps" && (
                  <FpsModule
                    logs={data.fpsMatchLogs}
                    defaultGame={data.settings.preferredFpsGame}
                    defaultDpi={data.settings.preferredFpsDpi}
                    defaultSens={data.settings.preferredFpsSens}
                    onSaveCalculatorPrefs={(game, dpi, sens) =>
                      setData((prev) =>
                        prev
                          ? {
                              ...prev,
                              settings: {
                                ...prev.settings,
                                preferredFpsGame: game,
                                preferredFpsDpi: dpi,
                                preferredFpsSens: sens,
                              },
                            }
                          : prev
                      )
                    }
                    onAddMatch={(log) =>
                      updateData((prev) => ({
                        ...prev,
                        fpsMatchLogs: [log, ...prev.fpsMatchLogs],
                        streak: recordActivityStreak(prev.streak),
                      }))
                    }
                    onDeleteMatch={(id) =>
                      updateData((prev) => ({
                        ...prev,
                        fpsMatchLogs: prev.fpsMatchLogs.filter(
                          (l) => l.id !== id
                        ),
                      }))
                    }
                  />
                )}

                {activeTool === "simulator" && (
                  <SimulatorModule
                    items={data.simulatorProgress}
                    onAdd={(item) =>
                      updateData((prev) => ({
                        ...prev,
                        simulatorProgress: [item, ...prev.simulatorProgress],
                      }))
                    }
                    onUpdate={(id, patch) =>
                      updateData((prev) => ({
                        ...prev,
                        simulatorProgress: prev.simulatorProgress.map((s) =>
                          s.id === id ? { ...s, ...patch } : s
                        ),
                      }))
                    }
                    onDelete={(id) =>
                      updateData((prev) => ({
                        ...prev,
                        simulatorProgress: prev.simulatorProgress.filter(
                          (s) => s.id !== id
                        ),
                      }))
                    }
                  />
                )}

                {activeTool === "roblox" && (
                  <RobloxModule
                    experiences={data.robloxExperiences}
                    onAdd={(exp) =>
                      updateData((prev) => ({
                        ...prev,
                        robloxExperiences: [exp, ...prev.robloxExperiences],
                      }))
                    }
                    onUpdate={(id, patch) =>
                      updateData((prev) => ({
                        ...prev,
                        robloxExperiences: prev.robloxExperiences.map((r) =>
                          r.id === id ? { ...r, ...patch } : r
                        ),
                      }))
                    }
                    onDelete={(id) =>
                      updateData((prev) => ({
                        ...prev,
                        robloxExperiences: prev.robloxExperiences.filter(
                          (r) => r.id !== id
                        ),
                      }))
                    }
                  />
                )}

                {activeTool === "sf2" && (
                  <ShadowFight2Module
                    entries={data.shadowFight2Log}
                    onAdd={(entry) =>
                      updateData((prev) => ({
                        ...prev,
                        shadowFight2Log: [entry, ...prev.shadowFight2Log],
                      }))
                    }
                    onUpdate={(id, patch) =>
                      updateData((prev) => ({
                        ...prev,
                        shadowFight2Log: prev.shadowFight2Log.map((e) =>
                          e.id === id ? { ...e, ...patch } : e
                        ),
                      }))
                    }
                    onDelete={(id) =>
                      updateData((prev) => ({
                        ...prev,
                        shadowFight2Log: prev.shadowFight2Log.filter(
                          (e) => e.id !== id
                        ),
                      }))
                    }
                  />
                )}
              </section>

              <NewsFeed />
              <ScreenshotShelf games={trackedGames} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Subtle Footer with Understated Personal Note Trigger */}
      <footer className="border-t border-slate-800/70 py-5 px-4 sm:px-6 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Adarsh&apos;s Game Hub · Stored locally in your browser</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setDataModalOpen(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Backup &amp; Restore
            </button>
            <button
              type="button"
              onClick={() => setAboutModalOpen(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              About this gift
            </button>
          </div>
        </div>
      </footer>

      {/* First-Time Onboarding Walkthrough */}
      <OnboardingWalkthrough
        open={onboardingOpen}
        onComplete={markOnboardingSeen}
        onSkip={markOnboardingSeen}
      />

      {/* Occasional, Tasteful Export Reminder Toast */}
      <AnimatePresence>
        {showExportToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={SPRING_SNAPPY}
            className="fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl bg-[#11192b] border border-sky-400/35 p-4 shadow-2xl shadow-black/60 flex items-start gap-3"
          >
            <Download className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div className="space-y-2 flex-1">
              <p className="text-xs text-slate-200 leading-relaxed">
                You&apos;ve logged new updates since your last backup. Save a
                quick <code className="text-sky-300">.json</code> copy so your
                progress is safe from browser resets.
              </p>
              <div className="flex items-center gap-2">
                <TactileButton
                  size="sm"
                  variant="primary"
                  onClick={handleExportNow}
                >
                  Export Now
                </TactileButton>
                <TactileButton
                  size="sm"
                  variant="ghost"
                  onClick={dismissExportReminder}
                >
                  Later
                </TactileButton>
              </div>
            </div>
            <button
              type="button"
              onClick={dismissExportReminder}
              aria-label="Dismiss reminder"
              className="text-slate-500 hover:text-slate-300 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightweight Action Feedback Toast */}
      <AnimatePresence>
        {statusToast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-[#151f33] border border-slate-600/60 text-xs font-medium text-slate-100 shadow-xl"
          >
            {statusToast}
          </motion.div>
        )}
      </AnimatePresence>

      <DataSafetyModal
        open={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        data={data}
        onExport={handleExportNow}
        onImportConfirm={(imported) => {
          setData(imported);
          setOnboardingOpen(!imported.settings.onboardingSeen);
          notify("Backup restored successfully");
        }}
        onResetToDefaults={() => {
          const fresh = getDefaultHubData();
          setData(fresh);
          setActiveTab("home");
          setOnboardingOpen(true);
          notify("All data reset");
        }}
      />

      <AboutGiftModal
        open={aboutModalOpen}
        onClose={() => setAboutModalOpen(false)}
      />
    </div>
  );
}
