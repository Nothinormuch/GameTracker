"use client";

import React, { useEffect, useState } from "react";
import { Newspaper, RefreshCw, ExternalLink } from "lucide-react";
import type { NewsItem } from "@/app/api/news/route";
import { TactileButton } from "@/components/ui/TactileButton";

export function NewsFeed() {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const fetchNewsItems = async () => {
    const res = await fetch("/api/news");
    if (!res.ok) throw new Error("Failed to fetch");
    const json = (await res.json()) as { items?: NewsItem[] };
    return json.items ?? [];
  };

  const loadNews = async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await fetchNewsItems());
    } catch {
      setError("Could not load patch notes right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetchNewsItems()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => {
        if (active) setError("Could not load patch notes right now.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible =
    filter === "all" ? items : items.filter((i) => i.category === filter);

  return (
    <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300">
            <Newspaper className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Patch Notes &amp; Game News
            </h3>
            <p className="text-xs text-slate-400">
              Live updates from Minecraft, CS2 &amp; Leaf Blower Revolution
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter news by category"
            className="px-2.5 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-200"
          >
            <option value="all">All Sources</option>
            <option value="minecraft">Minecraft</option>
            <option value="fps">FPS (CS2)</option>
            <option value="simulator">Simulator</option>
          </select>
          <TactileButton
            size="sm"
            variant="secondary"
            onClick={loadNews}
            disabled={loading}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </TactileButton>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-16 rounded-xl bg-[#070b14] border border-slate-800/80 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl bg-[#070b14] border border-slate-800 p-4 text-xs text-slate-400">
          {error}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl bg-[#070b14] border border-slate-800 p-4 text-xs text-slate-400">
          No patch notes found for this filter.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {visible.map((item) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl bg-[#070b14] border border-slate-800/80 hover:border-sky-400/40 p-3.5 transition-colors group"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
                    <span className="text-sky-300 font-semibold">
                      {item.game}
                    </span>
                    <span>·</span>
                    <span>{item.source}</span>
                    <span>·</span>
                    <span>{new Date(item.publishedAt).toLocaleDateString()}</span>
                  </div>
                  <h4 className="text-sm font-medium text-slate-100 group-hover:text-sky-200 transition-colors mt-0.5 truncate">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {item.summary}
                  </p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-sky-300 shrink-0 mt-1" />
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
