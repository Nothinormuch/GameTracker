"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Flame, Swords, Skull, ShieldCheck, Plus, Check, Trash2 } from "lucide-react";
import type { ShadowFight2Entry } from "@/types/hub";
import { TactileButton } from "@/components/ui/TactileButton";
import { generateId } from "@/lib/storage";
import { SPRING_SNAPPY } from "@/lib/motion";

type FilterType = "all" | "combo" | "boss" | "gear";

interface ShadowFight2ModuleProps {
  entries: ShadowFight2Entry[];
  onAdd: (entry: ShadowFight2Entry) => void;
  onUpdate: (id: string, patch: Partial<ShadowFight2Entry>) => void;
  onDelete: (id: string) => void;
}

export function ShadowFight2Module({
  entries,
  onAdd,
  onUpdate,
  onDelete,
}: ShadowFight2ModuleProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [entryType, setEntryType] = useState<ShadowFight2Entry["entryType"]>("combo");
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    if (filter === "all") return entries;
    return entries.filter((e) => e.entryType === filter);
  }, [entries, filter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: generateId(),
      entryType,
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      completed: false,
      eclipse: false,
      notes: notes.trim() || null,
    });
    setTitle("");
    setSubtitle("");
    setNotes("");
  };

  return (
    <div className="space-y-5">
      {/* Header + Segmented Filter */}
      <div className="rounded-2xl bg-[#0e1525] border border-purple-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Shadow Fight 2 · Technical Skills Log
            </h3>
            <p className="text-xs text-slate-400">
              Combo notation, Demon boss strategies, and weapon/enchant setups
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-[#070b14] p-1 rounded-xl border border-slate-800">
          {(
            [
              { id: "all", label: "All" },
              { id: "combo", label: "Combos" },
              { id: "boss", label: "Bosses" },
              { id: "gear", label: "Gear" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`relative px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active ? "text-slate-100" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sf2-tab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-purple-500/20 border border-purple-400/35"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 space-y-2.5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <select
            value={entryType}
            onChange={(e) =>
              setEntryType(e.target.value as ShadowFight2Entry["entryType"])
            }
            className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 focus:outline-none focus:border-purple-400/70"
          >
            <option value="combo">Combo</option>
            <option value="boss">Boss</option>
            <option value="gear">Weapon / Gear</option>
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              entryType === "combo"
                ? "Combo name (e.g., Sai Triple Poke)"
                : entryType === "boss"
                ? "Boss name (e.g., Wasp, Shogun)"
                : "Weapon / Gear name"
            }
            className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/70"
          />
          <input
            type="text"
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            placeholder={
              entryType === "combo"
                ? "Inputs (e.g. → + 👊 👊)"
                : entryType === "boss"
                ? "Act / Title (optional)"
                : "Enchantment / Level"
            }
            className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/70"
          />
        </div>
        <div className="flex gap-2.5">
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Technique notes, frame traps, or boss counterplay..."
            className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/70"
          />
          <TactileButton type="submit" variant="primary" disabled={!title.trim()}>
            <Plus className="w-4 h-4" />
            <span>Add Entry</span>
          </TactileButton>
        </div>
      </form>

      {/* Entries List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <AnimatePresence mode="popLayout">
          {filtered.map((entry) => {
            const Icon =
              entry.entryType === "combo"
                ? Swords
                : entry.entryType === "boss"
                ? Skull
                : ShieldCheck;
            const typeBadge =
              entry.entryType === "combo"
                ? "bg-purple-500/15 text-purple-300 border-purple-400/30"
                : entry.entryType === "boss"
                ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                : "bg-sky-500/15 text-sky-300 border-sky-400/30";

            return (
              <motion.div
                key={entry.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={SPRING_SNAPPY}
                className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="p-2 rounded-xl bg-[#070b14] border border-slate-800 text-slate-300 shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-mono border ${typeBadge}`}
                        >
                          {entry.entryType}
                        </span>
                        <h4 className="font-semibold text-slate-100 truncate">
                          {entry.title}
                        </h4>
                      </div>
                      {entry.subtitle && (
                        <p className="text-xs font-mono text-purple-300/90 mt-1">
                          {entry.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label="Delete entry"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {entry.notes && (
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {entry.notes}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdate(entry.id, { completed: !entry.completed })
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      entry.completed
                        ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                        : "bg-[#070b14] text-slate-400 border-slate-700/60 hover:text-slate-200"
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>
                      {entry.entryType === "boss"
                        ? entry.completed
                          ? "Defeated"
                          : "Mark Defeated"
                        : entry.entryType === "combo"
                        ? entry.completed
                          ? "Mastered"
                          : "Practicing"
                        : entry.completed
                        ? "Maxed / Equipped"
                        : "In Progress"}
                    </span>
                  </button>

                  {entry.entryType === "boss" && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate(entry.id, { eclipse: !entry.eclipse })
                      }
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        entry.eclipse
                          ? "bg-purple-500/20 text-purple-200 border-purple-400/40"
                          : "bg-[#070b14] text-slate-500 border-slate-800 hover:text-slate-300"
                      }`}
                    >
                      Eclipse {entry.eclipse ? "✓" : "○"}
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
