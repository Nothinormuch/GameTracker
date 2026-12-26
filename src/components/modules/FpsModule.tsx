"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Crosshair, ArrowLeftRight, Plus, Trash2, Trophy } from "lucide-react";
import type { FpsMatchLog } from "@/types/hub";
import { FPS_GAME_PROFILES, convertSensitivity } from "@/lib/fpsMath";
import { TactileButton } from "@/components/ui/TactileButton";
import { generateId, todayIsoDate } from "@/lib/storage";
import { SPRING_SNAPPY } from "@/lib/motion";

interface FpsModuleProps {
  logs: FpsMatchLog[];
  defaultGame: string;
  defaultDpi: number;
  defaultSens: number;
  onSaveCalculatorPrefs: (game: string, dpi: number, sens: number) => void;
  onAddMatch: (log: FpsMatchLog) => void;
  onDeleteMatch: (id: string) => void;
}

export function FpsModule({
  logs,
  defaultGame,
  defaultDpi,
  defaultSens,
  onSaveCalculatorPrefs,
  onAddMatch,
  onDeleteMatch,
}: FpsModuleProps) {
  const [fromGame, setFromGame] = useState(defaultGame || "valorant");
  const [toGame, setToGame] = useState("cs2");
  const [dpi, setDpi] = useState(defaultDpi || 800);
  const [sens, setSens] = useState(defaultSens || 0.35);

  // Match Log form
  const [gameTitle, setGameTitle] = useState("Valorant");
  const [mapOrMode, setMapOrMode] = useState("");
  const [kills, setKills] = useState("18");
  const [deaths, setDeaths] = useState("12");
  const [assists, setAssists] = useState("4");
  const [result, setResult] = useState<"win" | "loss" | "draw">("win");
  const [notes, setNotes] = useState("");

  const conversion = useMemo(
    () => convertSensitivity(fromGame, toGame, dpi, sens),
    [fromGame, toGame, dpi, sens]
  );

  const summary = useMemo(() => {
    if (logs.length === 0) return { avgKd: "0.00", winRate: "0%" };
    const totalKills = logs.reduce((s, l) => s + l.kills, 0);
    const totalDeaths = logs.reduce((s, l) => s + l.deaths, 0);
    const wins = logs.filter((l) => l.result === "win").length;
    return {
      avgKd: (totalKills / Math.max(1, totalDeaths)).toFixed(2),
      winRate: `${Math.round((wins / logs.length) * 100)}%`,
    };
  }, [logs]);

  const handleSwapGames = () => {
    setFromGame(toGame);
    setToGame(fromGame);
    setSens(conversion.targetSens);
    onSaveCalculatorPrefs(toGame, dpi, conversion.targetSens);
  };

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gameTitle.trim()) return;
    onAddMatch({
      id: generateId(),
      gameTitle: gameTitle.trim(),
      mapOrMode: mapOrMode.trim() || "Standard",
      kills: Math.max(0, Number(kills) || 0),
      deaths: Math.max(0, Number(deaths) || 0),
      assists: Math.max(0, Number(assists) || 0),
      result,
      date: todayIsoDate(),
      notes: notes.trim() || null,
    });
    setMapOrMode("");
    setNotes("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Sensitivity / DPI Reference Calculator */}
      <div className="lg:col-span-5 rounded-2xl bg-[#0e1525] border border-rose-500/25 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/30 flex items-center justify-center text-rose-300">
            <Crosshair className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Sensitivity &amp; DPI Converter
            </h3>
            <p className="text-xs text-slate-400">
              True 360° distance matching across FPS titles
            </p>
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <label className="space-y-1">
            <span className="text-xs text-slate-400">From Game</span>
            <select
              value={fromGame}
              onChange={(e) => {
                setFromGame(e.target.value);
                onSaveCalculatorPrefs(e.target.value, dpi, sens);
              }}
              className="w-full px-2.5 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 focus:outline-none focus:border-rose-400/70"
            >
              {FPS_GAME_PROFILES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>

          <TactileButton
            variant="secondary"
            size="sm"
            onClick={handleSwapGames}
            title="Swap games"
            className="mb-0.5"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </TactileButton>

          <label className="space-y-1">
            <span className="text-xs text-slate-400">To Game</span>
            <select
              value={toGame}
              onChange={(e) => setToGame(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 focus:outline-none focus:border-rose-400/70"
            >
              {FPS_GAME_PROFILES.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-xs text-slate-400">Mouse DPI</span>
            <input
              type="number"
              min={100}
              step={50}
              value={dpi}
              onChange={(e) => {
                const v = Number(e.target.value);
                setDpi(v);
                onSaveCalculatorPrefs(fromGame, v, sens);
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100 focus:outline-none focus:border-rose-400/70"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs text-slate-400">In-Game Sens</span>
            <input
              type="number"
              min={0.01}
              step={0.01}
              value={sens}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSens(v);
                onSaveCalculatorPrefs(fromGame, dpi, v);
              }}
              className="w-full px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100 focus:outline-none focus:border-rose-400/70"
            />
          </label>
        </div>

        <div className="rounded-xl bg-[#070b14] border border-slate-800/80 p-4 space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-slate-400">Converted Sensitivity</span>
            <span className="text-2xl font-mono font-bold text-rose-300">
              {conversion.targetSens}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/80 text-center">
            <div>
              <div className="text-[10px] text-slate-500">Source eDPI</div>
              <div className="text-xs font-mono font-semibold text-slate-200">
                {conversion.sourceEdpi}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">cm / 360°</div>
              <div className="text-xs font-mono font-semibold text-sky-300">
                {conversion.cmPer360} cm
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500">in / 360°</div>
              <div className="text-xs font-mono font-semibold text-slate-200">
                {conversion.inPer360}&quot;
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Match Log Entry & History */}
      <div className="lg:col-span-7 rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="font-semibold text-slate-100">Match Log</h3>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 rounded-lg bg-[#070b14] border border-slate-800 text-slate-300">
              Avg K/D: <strong className="text-sky-300">{summary.avgKd}</strong>
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#070b14] border border-slate-800 text-slate-300">
              Win Rate:{" "}
              <strong className="text-emerald-300">{summary.winRate}</strong>
            </span>
          </div>
        </div>

        <form onSubmit={handleAddMatch} className="space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="text"
              value={gameTitle}
              onChange={(e) => setGameTitle(e.target.value)}
              placeholder="Game (e.g., Valorant, CS2)"
              className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70"
            />
            <input
              type="text"
              value={mapOrMode}
              onChange={(e) => setMapOrMode(e.target.value)}
              placeholder="Map / Mode (optional)"
              className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-sky-400/70"
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Kills</span>
              <input
                type="number"
                min={0}
                value={kills}
                onChange={(e) => setKills(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Deaths</span>
              <input
                type="number"
                min={0}
                value={deaths}
                onChange={(e) => setDeaths(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Assists</span>
              <input
                type="number"
                min={0}
                value={assists}
                onChange={(e) => setAssists(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-mono text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[10px] text-slate-400">Result</span>
              <select
                value={result}
                onChange={(e) =>
                  setResult(e.target.value as "win" | "loss" | "draw")
                }
                className="w-full px-2 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100"
              >
                <option value="win">Win</option>
                <option value="loss">Loss</option>
                <option value="draw">Draw</option>
              </select>
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional note (e.g. crosshair felt crispy)"
              className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 focus:outline-none focus:border-sky-400/70"
            />
            <TactileButton type="submit" variant="primary" size="md">
              <Plus className="w-4 h-4" />
              <span>Log Match</span>
            </TactileButton>
          </div>
        </form>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {logs.map((log) => {
              const kd = (log.kills / Math.max(1, log.deaths)).toFixed(2);
              const badgeColor =
                log.result === "win"
                  ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                  : log.result === "loss"
                  ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                  : "bg-slate-700/40 text-slate-300 border-slate-600/40";
              return (
                <motion.div
                  key={log.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={SPRING_SNAPPY}
                  className="rounded-xl bg-[#070b14] border border-slate-800/80 px-3.5 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-mono uppercase border ${badgeColor}`}
                      >
                        {log.result}
                      </span>
                      <span className="text-sm font-medium text-slate-100 truncate">
                        {log.gameTitle}
                      </span>
                      <span className="text-xs text-slate-500 truncate">
                        {log.mapOrMode}
                      </span>
                    </div>
                    {log.notes && (
                      <p className="text-xs text-slate-400 mt-0.5 truncate">
                        {log.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right font-mono">
                      <div className="text-xs text-slate-200">
                        {log.kills}/{log.deaths}/{log.assists}
                      </div>
                      <div className="text-[10px] text-sky-300">{kd} K/D</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteMatch(log.id)}
                      aria-label="Delete match"
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
