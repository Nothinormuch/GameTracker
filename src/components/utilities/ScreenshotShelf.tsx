"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ImagePlus, Trash2, Maximize2 } from "lucide-react";
import type { GameEntry, ScreenshotItem } from "@/types/hub";
import {
  getAllScreenshots,
  saveScreenshot,
  deleteScreenshot,
} from "@/lib/indexedDb";
import { generateId } from "@/lib/storage";
import { TactileButton } from "@/components/ui/TactileButton";
import { Modal } from "@/components/ui/Modal";
import { SPRING_SNAPPY } from "@/lib/motion";

interface ScreenshotShelfProps {
  games: GameEntry[];
}

export function ScreenshotShelf({ games }: ScreenshotShelfProps) {
  const [items, setItems] = useState<ScreenshotItem[]>([]);
  const [gameTitle, setGameTitle] = useState(games[0]?.title ?? "General");
  const [caption, setCaption] = useState("");
  const [previewItem, setPreviewItem] = useState<ScreenshotItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    getAllScreenshots().then(setItems);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      const newItem: ScreenshotItem = {
        id: generateId(),
        gameTitle: gameTitle || "General",
        caption: caption.trim() || file.name.replace(/\.[^.]+$/, ""),
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      await saveScreenshot(newItem);
      setItems((prev) => [newItem, ...prev]);
      setCaption("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    };
    reader.readAsDataURL(file);
  };

  const handleDelete = async (id: string) => {
    await deleteScreenshot(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    if (previewItem?.id === id) setPreviewItem(null);
  };

  return (
    <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-400/30 flex items-center justify-center text-purple-300">
            <ImagePlus className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Screenshot &amp; Clip Shelf
            </h3>
            <p className="text-xs text-slate-400">
              Stored locally in your browser&apos;s IndexedDB (won&apos;t clutter
              JSON backups)
            </p>
          </div>
        </div>
      </div>

      {/* Upload Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <select
          value={gameTitle}
          onChange={(e) => setGameTitle(e.target.value)}
          className="sm:w-48 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100"
        >
          {games.map((g) => (
            <option key={g.id} value={g.title}>
              {g.title}
            </option>
          ))}
          <option value="General">General</option>
        </select>
        <input
          type="text"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Optional caption (e.g. Bedwars 4v4 clutch)..."
          className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-purple-400/70"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <TactileButton
          variant="primary"
          size="md"
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="w-4 h-4" />
          <span>Upload Image</span>
        </TactileButton>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#070b14]/60 p-6 text-center text-xs text-slate-400">
          No screenshots saved yet. Drop in a favorite scoreboard, clutch, or
          base build!
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={SPRING_SNAPPY}
                className="group relative rounded-xl overflow-hidden bg-[#070b14] border border-slate-800 aspect-video cursor-pointer"
                onClick={() => setPreviewItem(item)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.dataUrl}
                  alt={item.caption}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(item.id);
                      }}
                      className="p-1 rounded-md bg-black/60 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <span className="p-1 rounded-md bg-black/60 text-slate-200">
                      <Maximize2 className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-100 truncate font-medium">
                    {item.caption}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewItem?.caption ?? "Screenshot"}
        subtitle={
          previewItem
            ? `${previewItem.gameTitle} · ${new Date(previewItem.createdAt).toLocaleDateString()}`
            : undefined
        }
        maxWidthClass="max-w-3xl"
      >
        {previewItem && (
          <div className="space-y-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewItem.dataUrl}
              alt={previewItem.caption}
              className="w-full rounded-xl border border-slate-800 max-h-[65vh] object-contain bg-black"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
