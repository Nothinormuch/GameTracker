"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  RefreshCw,
  Swords,
  Shield,
  BedDouble,
  AlertTriangle,
  Sparkles,
  User,
} from "lucide-react";
import type { HypixelCachedStats, MinecraftPvpData } from "@/types/hub";
import { TactileButton } from "@/components/ui/TactileButton";
import { SPRING_SNAPPY } from "@/lib/motion";

const DEMO_STATS: HypixelCachedStats = {
  uuid: "demo-uuid",
  displayName: "AdarshPvP",
  rank: "MVP+",
  networkLevel: 94,
  karma: 1842500,
  lastLogin: Date.now() - 3600 * 1000 * 5,
  lastLogout: Date.now() - 3600 * 1000 * 3,
  bedwars: {
    level: 168,
    wins: 842,
    losses: 410,
    finalKills: 2910,
    finalDeaths: 645,
    bedsBroken: 1420,
    winstreak: 7,
  },
  duels: {
    wins: 1290,
    losses: 540,
    kills: 1340,
    deaths: 550,
    bestWinstreak: 24,
    currentWinstreak: 5,
  },
  isDemo: true,
};

function ratio(a: number, b: number): string {
  if (b <= 0) return a > 0 ? a.toFixed(2) : "0.00";
  return (a / b).toFixed(2);
}

const RANK_BADGE_COLORS: Record<string, string> = {
  "MVP++": "bg-amber-500/20 text-amber-300 border-amber-400/40",
  "MVP+": "bg-sky-500/20 text-sky-300 border-sky-400/40",
  MVP: "bg-cyan-500/20 text-cyan-300 border-cyan-400/40",
  "VIP+": "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  VIP: "bg-green-500/20 text-green-300 border-green-400/40",
  DEFAULT: "bg-slate-700/40 text-slate-300 border-slate-600/50",
};

interface MinecraftPvpModuleProps {
  data: MinecraftPvpData;
  onUpdate: (next: MinecraftPvpData) => void;
}

export function MinecraftPvpModule({ data, onUpdate }: MinecraftPvpModuleProps) {
  const [usernameInput, setUsernameInput] = useState(data.username ?? "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const syncStats = async (targetName?: string) => {
    const name = (targetName ?? usernameInput).trim();
    if (!name) {
      setErrorMsg("Enter a Minecraft username to sync.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    setErrorCode(null);
    try {
      const res = await fetch(
        `/api/hypixel?username=${encodeURIComponent(name)}`
      );
      const json = (await res.json()) as {
        stats?: HypixelCachedStats;
        code?: string;
        message?: string;
      };
      if (!res.ok || !json.stats) {
        setErrorCode(json.code ?? "ERROR");
        setErrorMsg(json.message ?? "Could not fetch Hypixel stats.");
        return;
      }
      onUpdate({
        username: json.stats.displayName,
        lastSynced: new Date().toISOString(),
        cachedStats: json.stats,
      });
      setUsernameInput(json.stats.displayName);
    } catch {
      setErrorMsg("Network error reaching Hypixel proxy.");
    } finally {
      setLoading(false);
    }
  };

  const loadDemo = () => {
    setErrorMsg(null);
    setErrorCode(null);
    onUpdate({
      username: DEMO_STATS.displayName,
      lastSynced: new Date().toISOString(),
      cachedStats: DEMO_STATS,
    });
  };

  const stats = data.cachedStats;

  return (
    <div className="space-y-5">
      {/* Header / Username Sync Bar */}
      <div className="rounded-2xl bg-[#0e1525] border border-emerald-500/25 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
            <Swords className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Minecraft PvP · Hypixel Stats
            </h3>
            <p className="text-xs text-slate-400">
              {data.lastSynced
                ? `Last synced ${new Date(data.lastSynced).toLocaleString()}`
                : "Enter your Minecraft IGN to pull Bedwars & Duels stats"}
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            syncStats();
          }}
          className="flex items-center gap-2 flex-wrap"
        >
          <div className="relative">
            <User className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="Minecraft IGN..."
              className="pl-8 pr-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70 w-44"
            />
          </div>
          <TactileButton
            type="submit"
            variant="emerald"
            size="md"
            disabled={loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>{loading ? "Syncing..." : "Sync"}</span>
          </TactileButton>
        </form>
      </div>

      {/* Graceful Error / Missing Key Banner */}
      {errorMsg && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-100/90 space-y-1">
              <p className="font-medium">{errorMsg}</p>
              {errorCode === "MISSING_KEY" && (
                <p className="text-amber-200/70">
                  Tip: You can still preview how the stats panel looks using Demo
                  Stats below.
                </p>
              )}
            </div>
          </div>
          <TactileButton
            variant="secondary"
            size="sm"
            onClick={loadDemo}
            className="shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Preview Demo Stats</span>
          </TactileButton>
        </motion.div>
      )}

      {/* Stats Display */}
      {stats ? (
        <div className="space-y-4">
          {/* Player Banner */}
          <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500/30 to-sky-500/20 border border-emerald-400/30 flex items-center justify-center font-mono font-bold text-emerald-200">
                {stats.displayName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold border ${
                      RANK_BADGE_COLORS[stats.rank] ?? RANK_BADGE_COLORS.DEFAULT
                    }`}
                  >
                    {stats.rank}
                  </span>
                  <span className="font-semibold text-lg text-slate-100">
                    {stats.displayName}
                  </span>
                  {stats.isDemo && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">
                      Demo Preview
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Hypixel Level {stats.networkLevel} · {stats.karma.toLocaleString()} Karma
                </p>
              </div>
            </div>

            {stats.lastLogout && (
              <div className="text-xs text-slate-400 font-mono">
                Recent session:{" "}
                <span className="text-slate-200">
                  {new Date(stats.lastLogout).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>

          {/* Bedwars & Duels Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Bedwars Card */}
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BedDouble className="w-4 h-4 text-rose-400" />
                  <h4 className="font-semibold text-slate-100">Bedwars</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-mono font-semibold">
                  {stats.bedwars.level}★
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <StatBox label="Wins" value={stats.bedwars.wins.toLocaleString()} />
                <StatBox
                  label="W/L Ratio"
                  value={ratio(stats.bedwars.wins, stats.bedwars.losses)}
                  accent="text-emerald-300"
                />
                <StatBox
                  label="FKDR"
                  value={ratio(
                    stats.bedwars.finalKills,
                    stats.bedwars.finalDeaths
                  )}
                  accent="text-sky-300"
                />
                <StatBox
                  label="Final Kills"
                  value={stats.bedwars.finalKills.toLocaleString()}
                />
                <StatBox
                  label="Beds Broken"
                  value={stats.bedwars.bedsBroken.toLocaleString()}
                />
                <StatBox
                  label="Winstreak"
                  value={stats.bedwars.winstreak.toString()}
                  accent="text-amber-300"
                />
              </div>
            </motion.div>

            {/* Duels Card */}
            <motion.div
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-sky-400" />
                  <h4 className="font-semibold text-slate-100">Duels</h4>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Best WS:{" "}
                  <span className="text-amber-300 font-semibold">
                    {stats.duels.bestWinstreak}
                  </span>
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <StatBox label="Wins" value={stats.duels.wins.toLocaleString()} />
                <StatBox
                  label="Losses"
                  value={stats.duels.losses.toLocaleString()}
                />
                <StatBox
                  label="W/L Ratio"
                  value={ratio(stats.duels.wins, stats.duels.losses)}
                  accent="text-emerald-300"
                />
                <StatBox
                  label="Kills"
                  value={stats.duels.kills.toLocaleString()}
                />
                <StatBox
                  label="K/D Ratio"
                  value={ratio(stats.duels.kills, stats.duels.deaths)}
                  accent="text-sky-300"
                />
                <StatBox
                  label="Current WS"
                  value={stats.duels.currentWinstreak.toString()}
                  accent="text-amber-300"
                />
              </div>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-700/70 bg-[#0e1525]/50 p-8 text-center space-y-3">
          <p className="text-sm text-slate-400">
            No Hypixel profile synced yet. Enter your Minecraft IGN above or
            preview with demo stats.
          </p>
          <TactileButton variant="secondary" size="sm" onClick={loadDemo}>
            <Sparkles className="w-3.5 h-3.5 text-sky-400" />
            <span>Load Demo Preview</span>
          </TactileButton>
        </div>
      )}
    </div>
  );
}

function StatBox({
  label,
  value,
  accent = "text-slate-100",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="rounded-xl bg-[#070b14] border border-slate-800/80 p-3">
      <div className="text-[11px] text-slate-400">{label}</div>
      <div className={`text-base font-mono font-bold mt-0.5 ${accent}`}>
        {value}
      </div>
    </div>
  );
}
