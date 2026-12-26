"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Gamepad2,
  LayoutDashboard,
  Library,
  Sparkles,
  BarChart3,
  Download,
  Timer,
  Database,
} from "lucide-react";
import { SPRING_SNAPPY } from "@/lib/motion";
import { TactileButton } from "@/components/ui/TactileButton";
import { formatDuration } from "@/components/utilities/SessionTimer";

export type HubTab = "home" | "library" | "pokemon" | "utilities";

const TABS: Array<{
  id: HubTab;
  label: string;
  tourId?: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "home", label: "Home", Icon: LayoutDashboard },
  { id: "library", label: "Library", Icon: Library },
  { id: "pokemon", label: "Pokémon", tourId: "nav-pokemon", Icon: Sparkles },
  { id: "utilities", label: "Stats & Utilities", Icon: BarChart3 },
];

interface HeaderBarProps {
  activeTab: HubTab;
  onSelectTab: (tab: HubTab) => void;
  timerRunning: boolean;
  timerSeconds: number;
  onOpenTimer: () => void;
  onExportNow: () => void;
  onOpenDataSafety: () => void;
}

export function HeaderBar({
  activeTab,
  onSelectTab,
  timerRunning,
  timerSeconds,
  onOpenTimer,
  onExportNow,
  onOpenDataSafety,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#070b14]/80 border-b border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab("home")}
          className="flex items-center gap-2.5 text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500/25 to-indigo-500/25 border border-sky-400/35 flex items-center justify-center text-sky-300 group-hover:scale-105 transition-transform">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div className="hidden sm:block">
            <div className="text-sm font-bold tracking-tight text-slate-100">
              GAME HUB
            </div>
            <div className="text-[10px] font-mono text-slate-400 -mt-0.5">
              PERSONAL COMMAND
            </div>
          </div>
        </button>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1 bg-[#0e1525] p-1 rounded-xl border border-slate-800/90">
          {TABS.map((tab) => {
            const Icon = tab.Icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-tour={tab.tourId}
                onClick={() => onSelectTab(tab.id)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active ? "text-slate-100" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="header-active-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-sky-500/15 border border-sky-400/30"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10 hidden md:inline">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Live Timer Pill + Export + Backup */}
        <div className="flex items-center gap-2">
          {(timerRunning || timerSeconds > 0) && (
            <button
              type="button"
              onClick={onOpenTimer}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono border cursor-pointer transition-colors ${
                timerRunning
                  ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-300"
                  : "bg-slate-800/80 border-slate-700 text-slate-300"
              }`}
              title="Open Session Timer"
            >
              <Timer
                className={`w-3.5 h-3.5 ${timerRunning ? "animate-pulse" : ""}`}
              />
              <span>{formatDuration(timerSeconds)}</span>
            </button>
          )}

          <div data-tour="export-import" className="flex items-center gap-2">
            <TactileButton
              variant="secondary"
              size="sm"
              onClick={onExportNow}
              title="Quick Export JSON Backup"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span className="hidden lg:inline">Export</span>
            </TactileButton>

            <TactileButton
              variant="secondary"
              size="sm"
              onClick={onOpenDataSafety}
              title="Backup, Import & Settings"
            >
              <Database className="w-3.5 h-3.5 text-indigo-300" />
              <span className="hidden lg:inline">Backup</span>
            </TactileButton>
          </div>
        </div>
      </div>
    </header>
  );
}
