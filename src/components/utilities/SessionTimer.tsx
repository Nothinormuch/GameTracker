"use client";

import React from "react";
import { motion } from "framer-motion";
import { Play, Pause, Square, Timer, CheckCircle2 } from "lucide-react";
import type { GameEntry } from "@/types/hub";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY } from "@/lib/motion";

export function formatDuration(seconds: number): string {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

interface SessionTimerProps {
  games: GameEntry[];
  selectedGameId: string;
  elapsedSeconds: number;
  isRunning: boolean;
  onSelectGame: (id: string) => void;
  onToggleRun: () => void;
  onStopAndSave: () => void;
  onDiscard: () => void;
}

export function SessionTimer({
  games,
  selectedGameId,
  elapsedSeconds,
  isRunning,
  onSelectGame,
  onToggleRun,
  onStopAndSave,
  onDiscard,
}: SessionTimerProps) {
  const selectedGame = games.find((g) => g.id === selectedGameId) ?? games[0];

  return (
    <div className="rounded-2xl bg-[#0e1525] border border-sky-500/25 p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
              isRunning
                ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-300"
                : "bg-sky-500/15 border-sky-400/30 text-sky-300"
            }`}
          >
            <Timer className={`w-4 h-4 ${isRunning ? "animate-pulse" : ""}`} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">Session Timer</h3>
            <p className="text-xs text-slate-400">
              Auto-logs playtime &amp; extends your daily streak
            </p>
          </div>
        </div>

        {isRunning && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-mono text-emerald-300"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            LIVE
          </motion.span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#070b14] border border-slate-800/80 p-4">
        <div className="space-y-1.5 flex-1">
          <label className="text-[11px] text-slate-400 block">
            Tracking Game
          </label>
          <select
            value={selectedGame?.id ?? ""}
            onChange={(e) => onSelectGame(e.target.value)}
            disabled={isRunning}
            className="w-full px-3 py-2 rounded-xl bg-[#0e1525] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70 disabled:opacity-60"
          >
            {games.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>

        <motion.div
          key={isRunning ? "running" : "idle"}
          transition={SPRING_SNAPPY}
          className="text-3xl sm:text-4xl font-mono font-bold tracking-wider text-slate-100 tabular-nums text-center sm:text-right"
        >
          {formatDuration(elapsedSeconds)}
        </motion.div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <TactileButton
          variant={isRunning ? "secondary" : "emerald"}
          size="md"
          onClick={onToggleRun}
          disabled={!selectedGame}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{elapsedSeconds > 0 ? "Resume" : "Start Session"}</span>
            </>
          )}
        </TactileButton>

        {elapsedSeconds > 0 && (
          <>
            <TactileButton
              variant="primary"
              size="md"
              onClick={onStopAndSave}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Stop &amp; Save</span>
            </TactileButton>
            <TactileButton variant="ghost" size="md" onClick={onDiscard}>
              <Square className="w-3.5 h-3.5" />
              <span>Reset</span>
            </TactileButton>
          </>
        )}
      </div>
    </div>
  );
}
