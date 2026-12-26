"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  Clock,
  Star,
  Gamepad2,
  Trash2,
  Play,
  Image as ImageIcon,
  Loader2,
  Sparkles,
} from "lucide-react";
import type { GameCategory, GameEntry, GameStatus } from "@/types/hub";
import type { GameSearchResult } from "@/app/api/games-search/route";
import { StatusPill, STATUS_ORDER, STATUS_META } from "@/components/ui/StatusPill";
import { TactileButton } from "@/components/ui/TactileButton";
import { Modal } from "@/components/ui/Modal";
import { SPRING_SNAPPY, cardItemVariants } from "@/lib/motion";

const CATEGORY_LABELS: Record<GameCategory, string> = {
  "minecraft-pvp": "Minecraft PvP",
  fps: "FPS",
  simulator: "Simulator",
  roblox: "Roblox",
  shadowfight2: "Shadow Fight 2",
  pokemon: "Pokémon",
  other: "Other",
};

const CATEGORY_COLORS: Record<GameCategory, string> = {
  "minecraft-pvp": "from-emerald-600/30 to-teal-950/80 border-emerald-500/20",
  fps: "from-rose-600/30 to-orange-950/80 border-rose-500/20",
  simulator: "from-amber-600/30 to-yellow-950/80 border-amber-500/20",
  roblox: "from-indigo-600/30 to-sky-950/80 border-indigo-500/20",
  shadowfight2: "from-purple-600/30 to-fuchsia-950/80 border-purple-500/20",
  pokemon: "from-amber-500/30 to-rose-950/80 border-amber-400/25",
  other: "from-sky-600/30 to-slate-900/90 border-slate-700/40",
};

interface GameLibraryProps {
  games: GameEntry[];
  onAddGame: (input: {
    title: string;
    category: GameCategory;
    coverUrl: string | null;
    platform?: string | null;
    status: GameStatus;
  }) => void;
  onUpdateGame: (id: string, patch: Partial<GameEntry>) => void;
  onDeleteGame: (id: string) => void;
  onStartTimer: (id: string) => void;
  selectedGameId?: string | null;
  onClearSelectedGame?: () => void;
}

export function GameLibrary({
  games,
  onAddGame,
  onUpdateGame,
  onDeleteGame,
  onStartTimer,
  selectedGameId,
  onClearSelectedGame,
}: GameLibraryProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<GameStatus | "all">("all");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickCategory, setQuickCategory] = useState<GameCategory>("other");
  const [quickStatus, setQuickStatus] = useState<GameStatus>("backlog");
  const [quickCoverUrl, setQuickCoverUrl] = useState("");
  const [quickPlatform, setQuickPlatform] = useState("");
  const [showCoverInput, setShowCoverInput] = useState(false);

  // Smart Autocomplete state
  const [suggestions, setSuggestions] = useState<GameSearchResult[]>([]);
  const [searchingDb, setSearchingDb] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const skipNextLookupRef = useRef(false);
  const addBoxRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (addBoxRef.current && !addBoxRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    const q = quickTitle.trim();
    if (skipNextLookupRef.current) {
      skipNextLookupRef.current = false;
      return;
    }
    if (q.length < 2) {
      return;
    }

    const timer = window.setTimeout(async () => {
      setSearchingDb(true);
      setDropdownOpen(true);
      try {
        const res = await fetch(`/api/games-search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const json = (await res.json()) as { results?: GameSearchResult[] };
          setSuggestions(json.results ?? []);
        } else {
          setSuggestions([]);
        }
      } catch {
        setSuggestions([]);
      } finally {
        setSearchingDb(false);
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [quickTitle]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const activeModalId = selectedGameId ?? editingId;
  const activeGame = useMemo(
    () => games.find((g) => g.id === activeModalId) ?? null,
    [games, activeModalId]
  );

  const trackedGames = useMemo(
    () => games.filter((g) => g.status !== null),
    [games]
  );

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trackedGames.filter((g) => {
      if (statusFilter !== "all" && g.status !== statusFilter) return false;
      if (q && !g.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [trackedGames, search, statusFilter]);

  const counts = useMemo(() => {
    const map: Record<GameStatus | "all", number> = {
      all: trackedGames.length,
      playing: 0,
      completed: 0,
      backlog: 0,
      dropped: 0,
    };
    for (const g of trackedGames) {
      if (g.status) map[g.status]++;
    }
    return map;
  }, [trackedGames]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onAddGame({
      title: trimmed,
      category: quickCategory,
      coverUrl: quickCoverUrl.trim() || null,
      platform: quickPlatform.trim() || null,
      status: quickStatus,
    });
    setQuickTitle("");
    setQuickCoverUrl("");
    setQuickPlatform("");
    setQuickStatus("backlog");
    setShowCoverInput(false);
    setDropdownOpen(false);
    setSuggestions([]);
  };

  const handleSelectSuggestion = (item: GameSearchResult) => {
    skipNextLookupRef.current = true;
    setQuickTitle(item.title);
    setQuickCoverUrl(item.coverUrl ?? "");
    setQuickPlatform(item.platform ?? "");
    setDropdownOpen(false);
    setShowCoverInput(true);
  };

  const closeModal = () => {
    setEditingId(null);
    setConfirmDelete(false);
    onClearSelectedGame?.();
  };

  return (
    <div className="space-y-5">
      {/* Quick Add Bar with Smart Autocomplete */}
      <form
        ref={addBoxRef}
        onSubmit={handleQuickAdd}
        className="relative z-30 rounded-2xl bg-[#0e1525] border border-slate-700/50 p-3.5 shadow-lg shadow-black/20 space-y-2.5"
      >
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Plus className="w-4 h-4 text-sky-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={quickTitle}
              onFocus={() => {
                if (quickTitle.trim().length >= 2) setDropdownOpen(true);
              }}
              onChange={(e) => {
                const val = e.target.value;
                setQuickTitle(val);
                if (val.trim().length < 2) {
                  setSuggestions([]);
                  setDropdownOpen(false);
                }
              }}
              placeholder="Search to add a game (or type any custom title)..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70 transition-colors"
            />
            {searchingDb && (
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
            )}

            {/* Autocomplete Dropdown */}
            <AnimatePresence>
              {dropdownOpen && quickTitle.trim().length >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-0 right-0 top-full mt-1.5 rounded-2xl bg-[#0b1120] border border-slate-700/80 shadow-2xl shadow-black/80 overflow-hidden z-50"
                >
                  {searchingDb && suggestions.length === 0 ? (
                    <div className="px-4 py-3 text-xs text-slate-400 flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-400" />
                      <span>Searching game database...</span>
                    </div>
                  ) : suggestions.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/70">
                      {suggestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelectSuggestion(item)}
                          className="w-full px-3.5 py-2.5 flex items-center gap-3 text-left hover:bg-slate-800/60 transition-colors cursor-pointer"
                        >
                          {item.coverUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.coverUrl}
                              alt={item.title}
                              className="w-10 h-10 rounded-lg object-cover shrink-0 bg-slate-900"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center text-slate-500 shrink-0">
                              <Gamepad2 className="w-4 h-4" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-slate-100 truncate">
                              {item.title}
                            </div>
                            <div className="text-[11px] text-slate-400 truncate">
                              {[item.releaseYear, item.platform]
                                .filter(Boolean)
                                .join(" · ") || "Game"}
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-sky-400 shrink-0">
                            Select
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 text-xs text-slate-400">
                      No database matches for &quot;{quickTitle.trim()}&quot;.
                    </div>
                  )}

                  {/* Always-available Custom Game Fallback */}
                  <button
                    type="button"
                    onClick={() => {
                      setDropdownOpen(false);
                      setShowCoverInput(true);
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-900/90 border-t border-slate-800 text-xs text-sky-300 hover:bg-slate-800/80 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      Add &quot;{quickTitle.trim()}&quot; as custom game instead
                    </span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <select
            value={quickStatus}
            onChange={(e) => setQuickStatus(e.target.value as GameStatus)}
            aria-label="Initial status"
            className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-200 focus:outline-none focus:border-sky-400/70"
          >
            {STATUS_ORDER.map((st) => (
              <option key={st} value={st}>
                {STATUS_META[st].label}
              </option>
            ))}
          </select>
          <select
            value={quickCategory}
            onChange={(e) => setQuickCategory(e.target.value as GameCategory)}
            aria-label="Game category"
            className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-200 focus:outline-none focus:border-sky-400/70"
          >
            {(Object.keys(CATEGORY_LABELS) as GameCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
          <TactileButton
            type="button"
            variant="ghost"
            size="md"
            onClick={() => setShowCoverInput((v) => !v)}
            title="Optional cover image & platform"
          >
            <ImageIcon className="w-4 h-4" />
            <span className="hidden md:inline">Details</span>
          </TactileButton>
          <TactileButton
            type="submit"
            variant="primary"
            size="md"
            disabled={!quickTitle.trim()}
          >
            <Plus className="w-4 h-4" />
            <span>Add Game</span>
          </TactileButton>
        </div>

        <AnimatePresence>
          {showCoverInput && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden grid grid-cols-1 sm:grid-cols-2 gap-2"
            >
              <input
                type="url"
                value={quickCoverUrl}
                onChange={(e) => setQuickCoverUrl(e.target.value)}
                placeholder="Optional cover image URL (https://...)"
                className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
              />
              <input
                type="text"
                value={quickPlatform}
                onChange={(e) => setQuickPlatform(e.target.value)}
                placeholder="Optional platform (e.g., PC, Switch, GBA)"
                className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </form>

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(["all", ...STATUS_ORDER] as const).map((status) => {
            const isActive = statusFilter === status;
            const label = status === "all" ? "All" : STATUS_META[status].label;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`relative px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? "text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="library-status-filter"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-slate-800/90 border border-slate-600/50"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  <span>{label}</span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {counts[status]}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library..."
            className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0e1525] border border-slate-700/60 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
          />
        </div>
      </div>

      {/* Cards Grid */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700/70 bg-[#0e1525]/50 p-10 text-center">
          <Gamepad2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-400">
            No games match your current filter.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredGames.map((game) => (
              <motion.div
                layout
                key={game.id}
                variants={cardItemVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                whileHover={{ y: -3 }}
                transition={SPRING_SNAPPY}
                onClick={() => {
                  setEditingId(game.id);
                  setConfirmDelete(false);
                }}
                className="group rounded-2xl bg-[#0e1525] border border-slate-700/50 hover:border-sky-400/40 overflow-hidden flex flex-col cursor-pointer shadow-lg shadow-black/25 transition-colors"
              >
                {/* Cover Art */}
                <div
                  className={`relative h-28 bg-gradient-to-br ${CATEGORY_COLORS[game.category]} overflow-hidden flex items-end p-3`}
                >
                  {game.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={game.coverUrl}
                      alt={game.title}
                      className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <Gamepad2 className="w-12 h-12 text-white/10 absolute right-3 top-3 group-hover:scale-110 transition-transform duration-300" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0e1525] via-[#0e1525]/35 to-transparent" />
                  <div className="relative z-10 flex items-center justify-between w-full gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-slate-950/75 border border-slate-700/60 text-[10px] font-medium text-slate-300">
                      {CATEGORY_LABELS[game.category]}
                    </span>
                    <StatusPill
                      status={game.status}
                      onCycle={(next) =>
                        onUpdateGame(game.id, { status: next })
                      }
                    />
                  </div>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-100 group-hover:text-sky-200 transition-colors truncate">
                      {game.title}
                    </h3>
                    {game.notes && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                        {game.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                    <div className="flex items-center gap-3 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {game.playtimeHours !== null
                          ? `${game.playtimeHours}h`
                          : "—"}
                      </span>
                      {game.rating !== null && (
                        <span className="inline-flex items-center gap-0.5 text-amber-300">
                          <Star className="w-3 h-3 fill-amber-300" />
                          {game.rating}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartTimer(game.id);
                      }}
                      title="Start session timer for this game"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/70 hover:bg-sky-500/20 text-slate-300 hover:text-sky-200 transition-colors cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      <span>Track</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Optional Detail Drawer / Modal */}
      <Modal
        open={Boolean(activeGame)}
        onClose={closeModal}
        title={activeGame?.title ?? "Game Details"}
        subtitle="All fields below are optional — edit anytime"
      >
        {activeGame && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">Status (1-tap cycle)</span>
              <StatusPill
                status={activeGame.status}
                onCycle={(next) => onUpdateGame(activeGame.id, { status: next })}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Title</span>
                <input
                  type="text"
                  value={activeGame.title}
                  onChange={(e) =>
                    onUpdateGame(activeGame.id, { title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Category</span>
                <select
                  value={activeGame.category}
                  onChange={(e) =>
                    onUpdateGame(activeGame.id, {
                      category: e.target.value as GameCategory,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70"
                >
                  {(Object.keys(CATEGORY_LABELS) as GameCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_LABELS[cat]}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Playtime (hours)</span>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={activeGame.playtimeHours ?? ""}
                  placeholder="Optional"
                  onChange={(e) =>
                    onUpdateGame(activeGame.id, {
                      playtimeHours:
                        e.target.value === "" ? null : Number(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100 focus:outline-none focus:border-sky-400/70"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs text-slate-400">Last Played</span>
                <input
                  type="date"
                  value={activeGame.lastPlayed ?? ""}
                  onChange={(e) =>
                    onUpdateGame(activeGame.id, {
                      lastPlayed: e.target.value || null,
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100 focus:outline-none focus:border-sky-400/70"
                />
              </label>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-slate-400 block">
                Personal Rating (optional)
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => {
                  const filled = (activeGame.rating ?? 0) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        onUpdateGame(activeGame.id, {
                          rating: activeGame.rating === star ? null : star,
                        })
                      }
                      className="p-1.5 rounded-lg hover:bg-slate-800/80 transition-colors cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          filled
                            ? "text-amber-300 fill-amber-300"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs text-slate-400">Cover Image URL</span>
              <input
                type="url"
                value={activeGame.coverUrl ?? ""}
                placeholder="https://... (optional)"
                onChange={(e) =>
                  onUpdateGame(activeGame.id, {
                    coverUrl: e.target.value || null,
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 focus:outline-none focus:border-sky-400/70"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs text-slate-400">Notes</span>
              <textarea
                rows={3}
                value={activeGame.notes ?? ""}
                placeholder="Thoughts, goals, loadouts..."
                onChange={(e) =>
                  onUpdateGame(activeGame.id, {
                    notes: e.target.value || null,
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70 resize-none"
              />
            </label>

            <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
              {!confirmDelete ? (
                <TactileButton
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Game</span>
                </TactileButton>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-300">Confirm delete?</span>
                  <TactileButton
                    variant="danger"
                    size="sm"
                    onClick={() => {
                      onDeleteGame(activeGame.id);
                      closeModal();
                    }}
                  >
                    Yes, Delete
                  </TactileButton>
                  <TactileButton
                    variant="ghost"
                    size="sm"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </TactileButton>
                </div>
              )}

              <TactileButton variant="primary" size="sm" onClick={closeModal}>
                Done
              </TactileButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
