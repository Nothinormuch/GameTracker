"use client";

import React from "react";
import { motion } from "framer-motion";
import { Flame, Award, Lock } from "lucide-react";
import type { GameHubData } from "@/types/hub";
import { computeAchievements } from "@/lib/storage";
import { SPRING_SNAPPY } from "@/lib/motion";

interface StreakAchievementsProps {
  data: GameHubData;
}

export function StreakAchievements({ data }: StreakAchievementsProps) {
  const achievements = computeAchievements(data);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Streak &amp; Achievements
            </h3>
            <p className="text-xs text-slate-400">
              {unlockedCount}/{achievements.length} badges unlocked
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200">
            🔥 {data.streak.currentStreak}d Streak
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-[#070b14] border border-slate-800 text-slate-300">
            Best: {data.streak.longestStreak}d
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {achievements.map((ach) => (
          <motion.div
            key={ach.id}
            whileHover={{ y: -2 }}
            transition={SPRING_SNAPPY}
            className={`rounded-xl border p-3 flex items-start gap-2.5 transition-colors ${
              ach.unlocked
                ? "bg-emerald-500/10 border-emerald-400/30"
                : "bg-[#070b14] border-slate-800/80 opacity-75"
            }`}
          >
            <div
              className={`p-1.5 rounded-lg shrink-0 ${
                ach.unlocked
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-slate-800/80 text-slate-500"
              }`}
            >
              {ach.unlocked ? (
                <Award className="w-4 h-4" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-100 truncate">
                  {ach.title}
                </span>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {ach.progressText}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                {ach.description}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
