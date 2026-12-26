"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Blocks, Plus, Star, Trash2 } from "lucide-react";
import type { RobloxExperience } from "@/types/hub";
import { StatusPill } from "@/components/ui/StatusPill";
import { TactileButton } from "@/components/ui/TactileButton";
import { generateId } from "@/lib/storage";
import { SPRING_SNAPPY, cardItemVariants } from "@/lib/motion";

interface RobloxModuleProps {
  experiences: RobloxExperience[];
  onAdd: (exp: RobloxExperience) => void;
  onUpdate: (id: string, patch: Partial<RobloxExperience>) => void;
  onDelete: (id: string) => void;
}

export function RobloxModule({
  experiences,
  onAdd,
  onUpdate,
  onDelete,
}: RobloxModuleProps) {
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd({
      id: generateId(),
      title: title.trim(),
      genre: genre.trim() || "Experience",
      status: "playing",
      favorite: false,
      notes: null,
      updatedAt: new Date().toISOString(),
    });
    setTitle("");
    setGenre("");
  };

  return (
    <div className="space-y-5">
      {/* Shelf Header + Quick Add */}
      <form
        onSubmit={handleAdd}
        className="rounded-2xl bg-[#0e1525] border border-indigo-500/25 p-4 flex flex-col sm:flex-row gap-2.5"
      >
        <div className="flex items-center gap-2.5 sm:mr-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shrink-0">
            <Blocks className="w-4 h-4" />
          </div>
          <span className="text-sm font-semibold text-slate-200 whitespace-nowrap">
            Roblox Shelf
          </span>
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Experience name (e.g., Blox Fruits, Doors)..."
          className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/70"
        />
        <input
          type="text"
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          placeholder="Genre (optional)"
          className="sm:w-40 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/70"
        />
        <TactileButton type="submit" variant="primary" disabled={!title.trim()}>
          <Plus className="w-4 h-4" />
          <span>Add to Shelf</span>
        </TactileButton>
      </form>

      {/* Mini-Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        <AnimatePresence mode="popLayout">
          {experiences.map((exp) => (
            <motion.div
              key={exp.id}
              layout
              variants={cardItemVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              whileHover={{ y: -2 }}
              transition={SPRING_SNAPPY}
              className="rounded-2xl bg-[#0e1525] border border-slate-700/50 hover:border-indigo-400/40 p-4 flex flex-col justify-between gap-3 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate(exp.id, { favorite: !exp.favorite })
                      }
                      aria-label="Toggle favorite"
                      className="cursor-pointer shrink-0"
                    >
                      <Star
                        className={`w-4 h-4 transition-colors ${
                          exp.favorite
                            ? "text-amber-300 fill-amber-300"
                            : "text-slate-600 hover:text-slate-400"
                        }`}
                      />
                    </button>
                    <h4 className="font-semibold text-slate-100 truncate">
                      {exp.title}
                    </h4>
                  </div>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-indigo-500/10 border border-indigo-400/20 text-[10px] text-indigo-300">
                    {exp.genre}
                  </span>
                </div>

                <StatusPill
                  status={exp.status}
                  onCycle={(next) =>
                    onUpdate(exp.id, {
                      status: next,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={exp.notes ?? ""}
                  placeholder="Quick note..."
                  onChange={(e) =>
                    onUpdate(exp.id, { notes: e.target.value || null })
                  }
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#070b14] border border-slate-800 text-xs text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-400/60"
                />
                <button
                  type="button"
                  onClick={() => onDelete(exp.id)}
                  aria-label="Remove experience"
                  className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
