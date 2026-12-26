"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dices, Play, Sparkles } from "lucide-react";
import type { GameEntry } from "@/types/hub";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY } from "@/lib/motion";

interface BacklogRandomizerProps {
  games: GameEntry[];
  onStartPlaying: (gameId: string) => void;
}

export function BacklogRandomizer({
  games,
  onStartPlaying,
}: BacklogRandomizerProps) {
  const backlog = games.filter((g) => g.status === "backlog");
  const pool =
    backlog.length > 0
      ? backlog
      : games.filter((g) => g.status !== "completed");

  const [spinning, setSpinning] = useState(false);
  const [displayGame, setDisplayGame] = useState<GameEntry | null>(
    pool[0] ?? null
  );
  const [revealed, setRevealed] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSpin = () => {
    if (pool.length === 0 || spinning) return;
    setSpinning(true);
    setRevealed(false);

    const target = pool[Math.floor(Math.random() * pool.length)];
    let step = 0;
    const totalSteps = 14;

    const tick = () => {
      step++;
      if (step < totalSteps) {
        const randomPick = pool[Math.floor(Math.random() * pool.length)];
        setDisplayGame(randomPick);
        const delay = 55 + step * 16; // Decelerating roulette feel
        timerRef.current = window.setTimeout(tick, delay);
      } else {
        setDisplayGame(target);
        setSpinning(false);
        setRevealed(true);
      }
    };

    tick();
  };

  return (
    <div className="rounded-2xl bg-[#0e1525] border border-indigo-500/25 p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
            <Dices className={`w-4 h-4 ${spinning ? "animate-spin" : ""}`} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              What to Play Next?
            </h3>
            <p className="text-xs text-slate-400">
              {backlog.length > 0
                ? `Spinning from ${backlog.length} backlog game${backlog.length === 1 ? "" : "s"}`
                : "No backlog games — spinning from active library"}
            </p>
          </div>
        </div>
      </div>

      {/* Roulette Display */}
      <div className="relative rounded-xl bg-[#070b14] border border-slate-800/80 p-5 min-h-[104px] flex flex-col items-center justify-center text-center overflow-hidden">
        {pool.length === 0 ? (
          <p className="text-xs text-slate-400">
            Add a game to your Backlog in the Library tab to spin!
          </p>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${displayGame?.id}-${spinning ? "spin" : "stop"}`}
              initial={{ opacity: 0, y: spinning ? 14 : 6, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.94 }}
              transition={spinning ? { duration: 0.06 } : SPRING_SNAPPY}
              className="space-y-1.5"
            >
              {revealed && (
                <div className="inline-flex items-center gap-1 text-[11px] font-mono text-amber-300">
                  <Sparkles className="w-3 h-3" />
                  <span>NEXT UP</span>
                </div>
              )}
              <div className="text-lg font-bold text-slate-100">
                {displayGame?.title}
              </div>
              {displayGame?.notes && !spinning && (
                <p className="text-xs text-slate-400 max-w-sm line-clamp-1">
                  {displayGame.notes}
                </p>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      <div className="flex items-center gap-2">
        <TactileButton
          variant="primary"
          size="md"
          onClick={handleSpin}
          disabled={pool.length === 0 || spinning}
          className="flex-1"
        >
          <Dices className="w-4 h-4" />
          <span>{spinning ? "Spinning..." : "Spin the Wheel"}</span>
        </TactileButton>

        {revealed && displayGame && (
          <TactileButton
            variant="emerald"
            size="md"
            onClick={() => onStartPlaying(displayGame.id)}
          >
            <Play className="w-4 h-4" />
            <span>Start Playing</span>
          </TactileButton>
        )}
      </div>
    </div>
  );
}
