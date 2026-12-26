"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Plus,
  Skull,
  Shield,
  Package,
  Search,
  BookOpen,
  CheckCircle2,
  Trash2,
  Swords,
} from "lucide-react";
import type {
  GameEntry,
  GameStatus,
  PokemonCachedSpecies,
  PokemonEncounter,
  PokemonEncounterState,
  PokemonLivingDexEntry,
  PokemonRun,
} from "@/types/hub";
import {
  POKEMON_TYPES,
  LIVING_DEX_GAMES,
  getTypeBadgeClass,
  getTypeMultiplier,
  type PokemonType,
} from "@/lib/pokemonTypes";
import { StatusPill } from "@/components/ui/StatusPill";
import { TactileButton } from "@/components/ui/TactileButton";
import { generateId } from "@/lib/storage";
import { SPRING_SNAPPY } from "@/lib/motion";

type PokemonSubTab = "runs" | "games" | "reference" | "dex";

const ENCOUNTER_STATE_ORDER: PokemonEncounterState[] = [
  "active",
  "boxed",
  "dead",
];

const ENCOUNTER_STATE_META: Record<
  PokemonEncounterState,
  { label: string; classes: string }
> = {
  active: {
    label: "Active",
    classes:
      "bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/25",
  },
  boxed: {
    label: "Boxed",
    classes:
      "bg-sky-500/15 text-sky-300 border-sky-400/35 hover:bg-sky-500/25",
  },
  dead: {
    label: "Dead",
    classes:
      "bg-rose-500/15 text-rose-300 border-rose-400/35 hover:bg-rose-500/25",
  },
};

function EncounterStatePill({
  state,
  onCycle,
}: {
  state: PokemonEncounterState;
  onCycle: (next: PokemonEncounterState) => void;
}) {
  const meta = ENCOUNTER_STATE_META[state];
  return (
    <motion.button
      type="button"
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.92 }}
      transition={SPRING_SNAPPY}
      onClick={() => {
        const idx = ENCOUNTER_STATE_ORDER.indexOf(state);
        onCycle(ENCOUNTER_STATE_ORDER[(idx + 1) % ENCOUNTER_STATE_ORDER.length]);
      }}
      title="Click to cycle: Active → Boxed → Dead"
      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer select-none transition-colors ${meta.classes}`}
    >
      {meta.label}
    </motion.button>
  );
}

interface PokemonModuleProps {
  runs: PokemonRun[];
  pokemonGames: GameEntry[];
  livingDex: PokemonLivingDexEntry[];
  speciesCache: Record<string, PokemonCachedSpecies>;
  onUpdateRuns: (runs: PokemonRun[]) => void;
  onUpdateGameStatus: (gameId: string, status: GameStatus) => void;
  onAddPokemonGame: (title: string, platform: string) => void;
  onUpdateLivingDex: (next: PokemonLivingDexEntry[]) => void;
  onCacheSpecies: (species: PokemonCachedSpecies) => void;
}

export function PokemonModule({
  runs,
  pokemonGames,
  livingDex,
  speciesCache,
  onUpdateRuns,
  onUpdateGameStatus,
  onAddPokemonGame,
  onUpdateLivingDex,
  onCacheSpecies,
}: PokemonModuleProps) {
  const [subTab, setSubTab] = useState<PokemonSubTab>("runs");
  const [selectedRunId, setSelectedRunId] = useState<string>(runs[0]?.id ?? "");

  // New Run state
  const [showNewRun, setShowNewRun] = useState(false);
  const [newRunName, setNewRunName] = useState("");
  const [newRunGame, setNewRunGame] = useState("Pokémon Emerald");

  // New Encounter state
  const [routeInput, setRouteInput] = useState("");
  const [speciesInput, setSpeciesInput] = useState("");
  const [nicknameInput, setNicknameInput] = useState("");
  const [caughtInput, setCaughtInput] = useState(true);

  // Mainline game quick add
  const [newGameTitle, setNewGameTitle] = useState("");
  const [newGamePlatform, setNewGamePlatform] = useState("Nintendo Switch");

  // Reference: PokeAPI Search
  const [pokeQuery, setPokeQuery] = useState("");
  const [pokeLoading, setPokeLoading] = useState(false);
  const [pokeError, setPokeError] = useState<string | null>(null);
  const [pokeResult, setPokeResult] = useState<PokemonCachedSpecies | null>(
    null
  );

  // Reference: Type Effectiveness
  const [atkType, setAtkType] = useState<PokemonType>("fire");
  const [defType1, setDefType1] = useState<PokemonType>("grass");
  const [defType2, setDefType2] = useState<PokemonType | "none">("steel");

  // Living Dex state
  const [selectedDexId, setSelectedDexId] = useState<string>("kanto");
  const [dexSpeciesList, setDexSpeciesList] = useState<
    Record<string, string[]>
  >({});
  const [dexLoading, setDexLoading] = useState(false);
  const [dexSearch, setDexSearch] = useState("");

  const activeRun = useMemo(
    () => runs.find((r) => r.id === selectedRunId) ?? runs[0] ?? null,
    [runs, selectedRunId]
  );

  const handleCreateRun = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRunName.trim()) return;
    const created: PokemonRun = {
      id: generateId(),
      name: newRunName.trim(),
      gameVersion: newRunGame.trim() || "Pokémon",
      createdAt: new Date().toISOString(),
      encounters: [],
    };
    onUpdateRuns([created, ...runs]);
    setSelectedRunId(created.id);
    setNewRunName("");
    setShowNewRun(false);
  };

  const handleDeleteRun = (runId: string) => {
    const remaining = runs.filter((r) => r.id !== runId);
    onUpdateRuns(remaining);
    setSelectedRunId(remaining[0]?.id ?? "");
  };

  const handleAddEncounter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRun || !routeInput.trim() || !speciesInput.trim()) return;
    const newEnc: PokemonEncounter = {
      id: generateId(),
      route: routeInput.trim(),
      species: speciesInput.trim(),
      nickname: nicknameInput.trim() || null,
      caught: caughtInput,
      state: caughtInput ? "active" : "dead",
      notes: caughtInput ? null : "Missed / fled encounter",
    };
    onUpdateRuns(
      runs.map((r) =>
        r.id === activeRun.id
          ? { ...r, encounters: [newEnc, ...r.encounters] }
          : r
      )
    );
    setRouteInput("");
    setSpeciesInput("");
    setNicknameInput("");
    setCaughtInput(true);
  };

  const updateEncounter = (
    encId: string,
    patch: Partial<PokemonEncounter>
  ) => {
    if (!activeRun) return;
    onUpdateRuns(
      runs.map((r) =>
        r.id === activeRun.id
          ? {
              ...r,
              encounters: r.encounters.map((e) =>
                e.id === encId ? { ...e, ...patch } : e
              ),
            }
          : r
      )
    );
  };

  const deleteEncounter = (encId: string) => {
    if (!activeRun) return;
    onUpdateRuns(
      runs.map((r) =>
        r.id === activeRun.id
          ? {
              ...r,
              encounters: r.encounters.filter((e) => e.id !== encId),
            }
          : r
      )
    );
  };

  const handlePokeSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = pokeQuery.trim().toLowerCase();
    if (!q) return;
    setPokeError(null);

    if (speciesCache[q]) {
      setPokeResult(speciesCache[q]);
      return;
    }

    setPokeLoading(true);
    try {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokemon/${encodeURIComponent(q)}`
      );
      if (!res.ok) {
        setPokeResult(null);
        setPokeError(`No Pokémon found matching "${pokeQuery.trim()}".`);
        return;
      }
      const json = (await res.json()) as {
        id: number;
        name: string;
        sprites?: {
          other?: { "official-artwork"?: { front_default?: string } };
          front_default?: string;
        };
        types: Array<{ type: { name: string } }>;
        abilities: Array<{ ability: { name: string } }>;
        stats: Array<{ base_stat: number; stat: { name: string } }>;
      };

      const parsed: PokemonCachedSpecies = {
        id: json.id,
        name: json.name,
        spriteUrl:
          json.sprites?.other?.["official-artwork"]?.front_default ??
          json.sprites?.front_default ??
          null,
        types: json.types.map((t) => t.type.name),
        abilities: json.abilities.map((a) =>
          a.ability.name.replace(/-/g, " ")
        ),
        stats: json.stats.map((s) => ({
          name: s.stat.name
            .replace("special-attack", "SpA")
            .replace("special-defense", "SpD")
            .replace("attack", "Atk")
            .replace("defense", "Def")
            .replace("speed", "Spe")
            .replace("hp", "HP"),
          value: s.base_stat,
        })),
      };
      onCacheSpecies(parsed);
      setPokeResult(parsed);
    } catch {
      setPokeError("Failed to reach PokeAPI. Please try again.");
    } finally {
      setPokeLoading(false);
    }
  };

  const loadPokedexRegion = async (regionId: string) => {
    setSelectedDexId(regionId);
    if (dexSpeciesList[regionId]) return;
    const region = LIVING_DEX_GAMES.find((g) => g.id === regionId);
    if (!region) return;
    setDexLoading(true);
    try {
      const res = await fetch(
        `https://pokeapi.co/api/v2/pokedex/${region.pokedexId}`
      );
      if (res.ok) {
        const json = (await res.json()) as {
          pokemon_entries?: Array<{ pokemon_species: { name: string } }>;
        };
        const list = (json.pokemon_entries ?? []).map(
          (e) => e.pokemon_species.name
        );
        setDexSpeciesList((prev) => ({ ...prev, [regionId]: list }));
      }
    } catch {
      // Ignore network errors cleanly
    } finally {
      setDexLoading(false);
    }
  };

  const toggleDexCaught = (regionId: string, speciesName: string) => {
    const existing = livingDex.find((d) => d.gameId === regionId);
    if (!existing) {
      onUpdateLivingDex([
        ...livingDex,
        { gameId: regionId, caughtSpecies: [speciesName] },
      ]);
      return;
    }
    const has = existing.caughtSpecies.includes(speciesName);
    const nextSpecies = has
      ? existing.caughtSpecies.filter((s) => s !== speciesName)
      : [...existing.caughtSpecies, speciesName];
    onUpdateLivingDex(
      livingDex.map((d) =>
        d.gameId === regionId ? { ...d, caughtSpecies: nextSpecies } : d
      )
    );
  };

  // Run derived views
  const activeTeam =
    activeRun?.encounters.filter((e) => e.state === "active") ?? [];
  const boxedTeam =
    activeRun?.encounters.filter((e) => e.state === "boxed") ?? [];
  const graveyard =
    activeRun?.encounters.filter((e) => e.state === "dead") ?? [];

  const matchupMultiplier = getTypeMultiplier(
    atkType,
    defType2 === "none" ? [defType1] : [defType1, defType2]
  );

  const currentDexSpecies = dexSpeciesList[selectedDexId] ?? [];
  const currentDexCaught =
    livingDex.find((d) => d.gameId === selectedDexId)?.caughtSpecies ?? [];
  const filteredDexSpecies = currentDexSpecies.filter((s) =>
    s.toLowerCase().includes(dexSearch.trim().toLowerCase())
  );

  return (
    <div className="space-y-5">
      {/* Module Header + Sub-tabs */}
      <div className="rounded-2xl bg-[#0e1525] border border-amber-500/25 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">
              Pokémon Command Center
            </h3>
            <p className="text-xs text-slate-400">
              Nuzlocke runs, mainline completion log, type chart &amp; PokeAPI lookup
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 flex-wrap bg-[#070b14] p-1 rounded-xl border border-slate-800">
          {(
            [
              { id: "runs", label: "Challenge Runs" },
              { id: "games", label: "Mainline Log" },
              { id: "reference", label: "Type & PokeAPI" },
              { id: "dex", label: "Living Dex" },
            ] as const
          ).map((t) => {
            const active = subTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSubTab(t.id);
                  if (t.id === "dex") loadPokedexRegion(selectedDexId);
                }}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "text-slate-100"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pokemon-subtab"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-lg bg-amber-500/20 border border-amber-400/35"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. NUZLOCKE / CHALLENGE RUN TRACKER */}
      {subTab === "runs" && (
        <div className="space-y-4">
          {/* Run Selector & Create Bar */}
          <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-wrap">
                <select
                  value={activeRun?.id ?? ""}
                  onChange={(e) => setSelectedRunId(e.target.value)}
                  aria-label="Select Nuzlocke run"
                  className="px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm font-medium text-slate-100 focus:outline-none focus:border-amber-400/70"
                >
                  {runs.length === 0 && <option value="">No runs yet</option>}
                  {runs.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.gameVersion})
                    </option>
                  ))}
                </select>

                <TactileButton
                  size="sm"
                  variant="primary"
                  onClick={() => setShowNewRun((v) => !v)}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Run</span>
                </TactileButton>

                {activeRun && (
                  <button
                    type="button"
                    onClick={() => handleDeleteRun(activeRun.id)}
                    title="Delete current run"
                    className="p-2 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {activeRun && (
                <div className="flex items-center gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded-lg bg-[#070b14] border border-slate-800 text-slate-300">
                    Encounters: {activeRun.encounters.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-400/25 text-emerald-300">
                    Alive: {activeTeam.length + boxedTeam.length}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-400/25 text-rose-300">
                    Dead: {graveyard.length}
                  </span>
                </div>
              )}
            </div>

            <AnimatePresence>
              {showNewRun && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleCreateRun}
                  className="overflow-hidden pt-2 border-t border-slate-800 flex flex-col sm:flex-row gap-2"
                >
                  <input
                    type="text"
                    value={newRunName}
                    onChange={(e) => setNewRunName(e.target.value)}
                    placeholder="Run name (e.g., Hardcore Nuzlocke – Platinum)"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newRunGame}
                    onChange={(e) => setNewRunGame(e.target.value)}
                    placeholder="Game version"
                    className="sm:w-48 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100"
                  />
                  <TactileButton
                    type="submit"
                    variant="emerald"
                    size="md"
                    disabled={!newRunName.trim()}
                  >
                    Create Run
                  </TactileButton>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {activeRun && (
            <>
              {/* Fast Encounter Logger */}
              <form
                onSubmit={handleAddEncounter}
                className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
              >
                <input
                  type="text"
                  value={routeInput}
                  onChange={(e) => setRouteInput(e.target.value)}
                  placeholder="Route (e.g., Route 102)"
                  className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                />
                <input
                  type="text"
                  value={speciesInput}
                  onChange={(e) => setSpeciesInput(e.target.value)}
                  placeholder="Species (e.g., Ralts)"
                  className="sm:col-span-3 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                />
                <input
                  type="text"
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Nickname (optional)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
                />
                <button
                  type="button"
                  onClick={() => setCaughtInput((c) => !c)}
                  className={`sm:col-span-2 px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                    caughtInput
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/35"
                      : "bg-rose-500/15 text-rose-300 border-rose-400/35"
                  }`}
                >
                  {caughtInput ? "✓ Caught" : "✕ Missed"}
                </button>
                <TactileButton
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={!routeInput.trim() || !speciesInput.trim()}
                  className="sm:col-span-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Log</span>
                </TactileButton>
              </form>

              {/* Active Team + Boxed + Graveyard */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                {/* Active Team */}
                <div className="lg:col-span-7 rounded-2xl bg-[#0e1525] border border-emerald-500/25 p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-emerald-400" />
                      <h4 className="font-semibold text-sm text-slate-100">
                        Active Team ({Math.min(6, activeTeam.length)}/6)
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      Tap pill to move: Active → Boxed → Dead
                    </span>
                  </div>

                  {activeTeam.length === 0 ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      No active team members yet. Log a route encounter above!
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeTeam.map((enc, idx) => (
                        <EncounterCard
                          key={enc.id}
                          encounter={enc}
                          slotNumber={idx < 6 ? idx + 1 : undefined}
                          onCycleState={(next) =>
                            updateEncounter(enc.id, { state: next })
                          }
                          onUpdateNotes={(notes) =>
                            updateEncounter(enc.id, { notes })
                          }
                          onDelete={() => deleteEncounter(enc.id)}
                        />
                      ))}
                    </div>
                  )}

                  {/* Boxed */}
                  {boxedTeam.length > 0 && (
                    <div className="pt-3 border-t border-slate-800 space-y-2.5">
                      <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                        <Package className="w-3.5 h-3.5" />
                        <span>PC Box ({boxedTeam.length})</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {boxedTeam.map((enc) => (
                          <EncounterCard
                            key={enc.id}
                            encounter={enc}
                            onCycleState={(next) =>
                              updateEncounter(enc.id, { state: next })
                            }
                            onUpdateNotes={(notes) =>
                              updateEncounter(enc.id, { notes })
                            }
                            onDelete={() => deleteEncounter(enc.id)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Graveyard */}
                <div className="lg:col-span-5 rounded-2xl bg-[#0e1525] border border-rose-500/25 p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <Skull className="w-4 h-4 text-rose-400" />
                    <h4 className="font-semibold text-sm text-slate-100">
                      Graveyard ({graveyard.length})
                    </h4>
                  </div>

                  {graveyard.length === 0 ? (
                    <p className="text-xs text-slate-500 py-6 text-center">
                      Zero deaths so far. Stay sharp!
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {graveyard.map((enc) => (
                        <EncounterCard
                          key={enc.id}
                          encounter={enc}
                          onCycleState={(next) =>
                            updateEncounter(enc.id, { state: next })
                          }
                          onUpdateNotes={(notes) =>
                            updateEncounter(enc.id, { notes })
                          }
                          onDelete={() => deleteEncounter(enc.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* 2. MAINLINE GAME COMPLETION LOG (Reuses Core Tracker games[]) */}
      {subTab === "games" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newGameTitle.trim()) return;
              onAddPokemonGame(newGameTitle.trim(), newGamePlatform.trim());
              setNewGameTitle("");
            }}
            className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 flex flex-col sm:flex-row gap-2.5"
          >
            <input
              type="text"
              value={newGameTitle}
              onChange={(e) => setNewGameTitle(e.target.value)}
              placeholder="Add another Pokémon title or ROM hack (e.g., Radical Red)..."
              className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500"
            />
            <input
              type="text"
              value={newGamePlatform}
              onChange={(e) => setNewGamePlatform(e.target.value)}
              placeholder="Platform"
              className="sm:w-40 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100"
            />
            <TactileButton
              type="submit"
              variant="primary"
              disabled={!newGameTitle.trim()}
            >
              <Plus className="w-4 h-4" />
              <span>Add Title</span>
            </TactileButton>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pokemonGames.map((game) => (
              <div
                key={game.id}
                className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-medium text-sm text-slate-100 truncate">
                    {game.title}
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                    {game.platform ?? "Pokémon"}
                  </div>
                </div>
                <StatusPill
                  status={game.status}
                  onCycle={(next) => onUpdateGameStatus(game.id, next)}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. QUICK-REFERENCE TOOLS (PokeAPI Search + Type Effectiveness Chart) */}
      {subTab === "reference" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* PokeAPI Species Search */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-sky-400" />
              <h4 className="font-semibold text-slate-100">
                Pokémon Reference Lookup
              </h4>
            </div>

            <form onSubmit={handlePokeSearch} className="flex gap-2">
              <input
                type="text"
                value={pokeQuery}
                onChange={(e) => setPokeQuery(e.target.value)}
                placeholder="Search species (e.g., garchomp, swampert, 445)..."
                className="flex-1 px-3 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sky-400/70"
              />
              <TactileButton
                type="submit"
                variant="primary"
                disabled={pokeLoading || !pokeQuery.trim()}
              >
                {pokeLoading ? "Searching..." : "Lookup"}
              </TactileButton>
            </form>

            {pokeError && (
              <div className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 text-xs text-rose-200">
                {pokeError}
              </div>
            )}

            {pokeResult && (
              <div className="rounded-xl bg-[#070b14] border border-slate-800 p-4 space-y-4">
                <div className="flex items-center gap-4">
                  {pokeResult.spriteUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={pokeResult.spriteUrl}
                      alt={pokeResult.name}
                      className="w-20 h-20 object-contain"
                    />
                  )}
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-500">
                        #{pokeResult.id}
                      </span>
                      <h5 className="text-lg font-bold capitalize text-slate-100">
                        {pokeResult.name}
                      </h5>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {pokeResult.types.map((t) => (
                        <span
                          key={t}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-mono uppercase border ${getTypeBadgeClass(
                            t
                          )}`}
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="text-xs text-slate-400 capitalize">
                      Abilities: {pokeResult.abilities.join(", ")}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {pokeResult.stats.map((st) => {
                    const pct = Math.min(100, Math.round((st.value / 180) * 100));
                    return (
                      <div
                        key={st.name}
                        className="grid grid-cols-[44px_36px_1fr] items-center gap-2 text-xs font-mono"
                      >
                        <span className="text-slate-400">{st.name}</span>
                        <span className="text-slate-200 font-semibold">
                          {st.value}
                        </span>
                        <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={SPRING_SNAPPY}
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-emerald-400"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Type Effectiveness Calculator */}
          <div className="lg:col-span-6 rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-amber-400" />
              <h4 className="font-semibold text-slate-100">
                Type Effectiveness Lookup
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Attacking Move</span>
                <select
                  value={atkType}
                  onChange={(e) => setAtkType(e.target.value as PokemonType)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs capitalize text-slate-100"
                >
                  {POKEMON_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Defender Type 1</span>
                <select
                  value={defType1}
                  onChange={(e) => setDefType1(e.target.value as PokemonType)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs capitalize text-slate-100"
                >
                  {POKEMON_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-[11px] text-slate-400">Defender Type 2</span>
                <select
                  value={defType2}
                  onChange={(e) =>
                    setDefType2(e.target.value as PokemonType | "none")
                  }
                  className="w-full px-2.5 py-2 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs capitalize text-slate-100"
                >
                  <option value="none">None</option>
                  {POKEMON_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="rounded-xl bg-[#070b14] border border-slate-800 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-mono uppercase border ${getTypeBadgeClass(
                    atkType
                  )}`}
                >
                  {atkType}
                </span>
                <span className="text-xs text-slate-500">→</span>
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-mono uppercase border ${getTypeBadgeClass(
                    defType1
                  )}`}
                >
                  {defType1}
                </span>
                {defType2 !== "none" && (
                  <span
                    className={`px-2 py-0.5 rounded-md text-xs font-mono uppercase border ${getTypeBadgeClass(
                      defType2
                    )}`}
                  >
                    {defType2}
                  </span>
                )}
              </div>

              <div
                className={`text-xl font-mono font-bold ${
                  matchupMultiplier >= 2
                    ? "text-emerald-300"
                    : matchupMultiplier === 0
                    ? "text-slate-500"
                    : matchupMultiplier < 1
                    ? "text-rose-300"
                    : "text-slate-200"
                }`}
              >
                {matchupMultiplier}×
              </div>
            </div>

            {/* Quick Offensive Summary for selected Attacking Type */}
            <div className="space-y-2 pt-1">
              <div className="text-xs text-slate-400">
                <span className="capitalize font-medium text-slate-200">
                  {atkType}
                </span>{" "}
                is Super Effective (2×) against:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POKEMON_TYPES.filter(
                  (def) => getTypeMultiplier(atkType, [def]) === 2
                ).map((def) => (
                  <span
                    key={def}
                    className={`px-2 py-0.5 rounded-md text-[11px] font-mono uppercase border ${getTypeBadgeClass(
                      def
                    )}`}
                  >
                    {def}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. LIVING DEX CHECKLIST */}
      {subTab === "dex" && (
        <div className="rounded-2xl bg-[#0e1525] border border-slate-700/50 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              <h4 className="font-semibold text-slate-100">
                Living Dex Checklist
              </h4>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={selectedDexId}
                onChange={(e) => loadPokedexRegion(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100"
              >
                {LIVING_DEX_GAMES.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={dexSearch}
                onChange={(e) => setDexSearch(e.target.value)}
                placeholder="Filter species..."
                className="px-3 py-1.5 rounded-xl bg-[#070b14] border border-slate-700/60 text-xs text-slate-100"
              />
            </div>
          </div>

          {currentDexSpecies.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300">
                  {currentDexCaught.length} / {currentDexSpecies.length} caught
                </span>
                <span className="text-emerald-300">
                  {Math.round(
                    (currentDexCaught.length / currentDexSpecies.length) * 100
                  )}
                  %
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#070b14] border border-slate-800 overflow-hidden">
                <div
                  style={{
                    width: `${Math.round(
                      (currentDexCaught.length / currentDexSpecies.length) * 100
                    )}%`,
                  }}
                  className="h-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-300"
                />
              </div>
            </div>
          )}

          {dexLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Loading Pokédex from PokeAPI...
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 max-h-96 overflow-y-auto pr-1">
              {filteredDexSpecies.map((sp) => {
                const caught = currentDexCaught.includes(sp);
                return (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => toggleDexCaught(selectedDexId, sp)}
                    className={`px-3 py-2 rounded-xl border text-left text-xs capitalize flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      caught
                        ? "bg-emerald-500/15 border-emerald-400/35 text-emerald-200"
                        : "bg-[#070b14] border-slate-800 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    <span className="truncate">{sp}</span>
                    {caught && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EncounterCard({
  encounter,
  slotNumber,
  onCycleState,
  onUpdateNotes,
  onDelete,
}: {
  encounter: PokemonEncounter;
  slotNumber?: number;
  onCycleState: (next: PokemonEncounterState) => void;
  onUpdateNotes: (notes: string | null) => void;
  onDelete: () => void;
}) {
  return (
    <div className="rounded-xl bg-[#070b14] border border-slate-800 p-3 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            {slotNumber !== undefined && (
              <span className="w-4 h-4 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-mono flex items-center justify-center shrink-0">
                {slotNumber}
              </span>
            )}
            <span className="font-semibold text-sm text-slate-100 truncate">
              {encounter.nickname || encounter.species}
            </span>
            {encounter.nickname && (
              <span className="text-xs text-slate-400 truncate">
                ({encounter.species})
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-500 truncate mt-0.5">
            {encounter.route}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <EncounterStatePill state={encounter.state} onCycle={onCycleState} />
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete encounter"
            className="p-1 rounded text-slate-600 hover:text-rose-300 cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      <input
        type="text"
        value={encounter.notes ?? ""}
        onChange={(e) => onUpdateNotes(e.target.value || null)}
        placeholder={
          encounter.state === "dead"
            ? "Cause of death / notes..."
            : "Role / moveset notes..."
        }
        className="w-full px-2 py-1 rounded-lg bg-[#0e1525] border border-slate-800/80 text-[11px] text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-slate-600"
      />
    </div>
  );
}
