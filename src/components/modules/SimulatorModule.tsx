"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Wind, Plus, RotateCcw, Sparkles, X, Trash2 } from "lucide-react";
import type { SimulatorProgress } from "@/types/hub";
import { TactileButton } from "@/components/ui/TactileButton";
import { generateId } from "@/lib/storage";
import { SPRING_SNAPPY } from "@/lib/motion";

interface SimulatorModuleProps {
  items: SimulatorProgress[];
  onAdd: (item: SimulatorProgress) => void;
  onUpdate: (id: string, patch: Partial<SimulatorProgress>) => void;
  onDelete: (id: string) => void;
}

export function SimulatorModule({
  items,
  onAdd,
  onUpdate,
  onDelete,
}: SimulatorModuleProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newZone, setNewZone] = useState("");
  const [upgradeInputs, setUpgradeInputs] = useState<Record<string, string>>({});

  const handleAddSim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAdd({
      id: generateId(),
      gameTitle: newTitle.trim(),
      level: 1,
      nextMilestone: 25,
      prestige: 0,
      currentZone: newZone.trim() || "Starter Zone",
      upgrades: [],
      notes: null,
    });
    setNewTitle("");
    setNewZone("");
  };

  const handleAddUpgrade = (sim: SimulatorProgress) => {
    const val = (upgradeInputs[sim.id] ?? "").trim();
    if (!val) return;
    onUpdate(sim.id, { upgrades: [...sim.upgrades, val] });
    setUpgradeInputs((prev) => ({ ...prev, [sim.id]: "" }));
  };

  return (
    <div className="space-y-5">
      {/* Quick Add Simulator */}
      <form
        onSubmit={handleAddSim}
        className="rounded-2xl bg-[#0e1525] border border-amber-500/25 p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add simulator (e.g., Leaf Blower Simulator, Cookie Clicker)..."
          className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
        />
        <input
          type="text"
          value={newZone}
          onChange={(e) => setNewZone(e.target.value)}
          placeholder="Current zone / stage (optional)"
          className="sm:w-52 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
        />
        <TactileButton
          type="submit"
          variant="primary"
          disabled={!newTitle.trim()}
        >
          <Plus className="w-4 h-4" />
          <span>Add Simulator</span>
        </TactileButton>
      </form>

      {/* Simulator Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {items.map((sim) => {
          const milestone = Math.max(1, sim.nextMilestone);
          const pct = Math.min(100, Math.round((sim.level / milestone) * 100));

          return (
            <motion.div
              key={sim.id}
              layout
              transition={SPRING_SNAPPY}
              className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
                    <Wind className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-100">
                      {sim.gameTitle}
                    </h4>
                    <input
                      type="text"
                      value={sim.currentZone}
                      onChange={(e) =>
                        onUpdate(sim.id, { currentZone: e.target.value })
                      }
                      aria-label="Current zone"
                      className="text-xs text-amber-300/90 bg-transparent border-b border-transparent hover:border-slate-700 focus:border-amber-400/60 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-purple-500/15 border border-purple-400/30 text-purple-200 text-xs font-mono font-semibold">
                    Prestige {sim.prestige}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(sim.id)}
                    aria-label="Delete simulator"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Milestone Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">
                    Level <strong className="text-amber-300">{sim.level}</strong>
                  </span>
                  <span className="text-slate-400">
                    Milestone: {sim.nextMilestone} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-[#070b14] border border-slate-800 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={SPRING_SNAPPY}
                  />
                </div>
              </div>

              {/* One-Click Progress Actions */}
              <div className="flex flex-wrap items-center gap-2">
                <TactileButton
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const nextLvl = sim.level + 1;
                    onUpdate(sim.id, {
                      level: nextLvl,
                      nextMilestone:
                        nextLvl >= sim.nextMilestone
                          ? sim.nextMilestone + 25
                          : sim.nextMilestone,
                    });
                  }}
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-300" />
                  <span>+1 Level</span>
                </TactileButton>

                <TactileButton
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    const nextLvl = sim.level + 5;
                    onUpdate(sim.id, {
                      level: nextLvl,
                      nextMilestone:
                        nextLvl >= sim.nextMilestone
                          ? Math.ceil((nextLvl + 1) / 25) * 25
                          : sim.nextMilestone,
                    });
                  }}
                >
                  <Plus className="w-3.5 h-3.5 text-sky-300" />
                  <span>+5 Levels</span>
                </TactileButton>

                <TactileButton
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    onUpdate(sim.id, {
                      prestige: sim.prestige + 1,
                      level: 1,
                      nextMilestone: 25,
                    })
                  }
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Prestige +1</span>
                </TactileButton>
              </div>

              {/* Upgrades Owned */}
              <div className="space-y-2 pt-2 border-t border-slate-800/80">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Upgrades Unlocked ({sim.upgrades.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {sim.upgrades.map((upg, idx) => (
                    <span
                      key={`${upg}-${idx}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070b14] border border-slate-700/60 text-xs text-slate-200"
                    >
                      <span>{upg}</span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdate(sim.id, {
                            upgrades: sim.upgrades.filter((_, i) => i !== idx),
                          })
                        }
                        className="text-slate-500 hover:text-rose-300 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={upgradeInputs[sim.id] ?? ""}
                    onChange={(e) =>
                      setUpgradeInputs((prev) => ({
                        ...prev,
                        [sim.id]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddUpgrade(sim);
                      }
                    }}
                    placeholder="Add upgrade (e.g., BLC Auto-Crunch)..."
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                  />
                  <TactileButton
                    size="sm"
                    variant="secondary"
                    onClick={() => handleAddUpgrade(sim)}
                  >
                    Add
                  </TactileButton>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
