"use client";

import React from "react";
import { motion } from "framer-motion";
import { Play, Plus, Clock, Sparkles, ArrowRight } from "lucide-react";
import type { GameEntry, GameStatus } from "@/types/hub";
import { StatusPill } from "@/components/ui/StatusPill";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY, staggerContainer, cardItemVariants } from "@/lib/motion";

const CATEGORY_GRADIENTS: Record<GameEntry["category"], string> = {
  "minecraft-pvp": "from-emerald-500/20 via-teal-500/10 to-slate-900",
  fps: "from-rose-500/20 via-orange-500/10 to-slate-900",
  simulator: "from-amber-500/20 via-yellow-500/10 to-slate-900",
  roblox: "from-indigo-500/20 via-sky-500/10 to-slate-900",
  shadowfight2: "from-purple-500/20 via-fuchsia-500/10 to-slate-900",
  pokemon: "from-amber-500/20 via-rose-500/10 to-slate-900",
  other: "from-sky-500/20 via-slate-800/40 to-slate-900",
};

interface ContinueSectionProps {
  games: GameEntry[];
  activeTimerGameId: string | null;
  onStatusChange: (id: string, status: GameStatus) => void;
  onQuickAddTime: (id: string, hours: number) => void;
  onStartTimer: (id: string) => void;
  onOpenLibrary: () => void;
  onSelectGame: (game: GameEntry) => void;
}

export function ContinueSection({
  games,
  activeTimerGameId,
  onStatusChange,
  onQuickAddTime,
  onStartTimer,
  onOpenLibrary,
  onSelectGame,
}: ContinueSectionProps) {
  const trackedCount = games.filter((g) => g.status !== null).length;
  const playingGames = games
    .filter((g) => g.status === "playing")
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
            Continue Playing
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenLibrary}
          className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
        >
          <span>Full Library ({trackedCount})</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {playingGames.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700/70 bg-[#0e1525]/60 p-6 text-center">
          <p className="text-sm text-slate-400">
            No games currently marked as <span className="text-emerald-300 font-medium">Playing</span>.
            Tap any game&apos;s status pill in your library or spin the Backlog Randomizer!
          </p>
        </div>
      ) : (
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {playingGames.map((game) => {
            const isTimerRunningHere = activeTimerGameId === game.id;
            return (
              <motion.div
                key={game.id}
                variants={cardItemVariants}
                whileHover={{ y: -3 }}
                transition={SPRING_SNAPPY}
                onClick={() => onSelectGame(game)}
                className={`group relative rounded-2xl border bg-gradient-to-br ${CATEGORY_GRADIENTS[game.category]} border-slate-700/50 hover:border-sky-400/40 p-4 flex flex-col justify-between gap-3 cursor-pointer shadow-lg shadow-black/25 transition-colors`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-100 truncate group-hover:text-sky-200 transition-colors">
                      {game.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {game.playtimeHours !== null ? `${game.playtimeHours}h` : "0h"}
                      </span>
                      {game.lastPlayed && (
                        <span className="text-slate-500">· {game.lastPlayed}</span>
                      )}
                    </div>
                  </div>
                  <StatusPill
                    status={game.status}
                    onCycle={(next) => onStatusChange(game.id, next)}
                  />
                </div>

                {game.notes && (
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {game.notes}
                  </p>
                )}

                <div
                  className="flex items-center gap-2 pt-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <TactileButton
                    size="sm"
                    variant={isTimerRunningHere ? "emerald" : "primary"}
                    onClick={() => onStartTimer(game.id)}
                    className="flex-1"
                  >
                    <Play className="w-3 h-3" />
                    <span>{isTimerRunningHere ? "Tracking..." : "Play"}</span>
                  </TactileButton>
                  <TactileButton
                    size="sm"
                    variant="secondary"
                    onClick={() => onQuickAddTime(game.id, 0.5)}
                    title="Quick log +0.5 hours"
                  >
                    <Plus className="w-3 h-3" />
                    <span>0.5h</span>
                  </TactileButton>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </section>
  );
}
