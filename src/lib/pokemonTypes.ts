export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

export type PokemonType = (typeof POKEMON_TYPES)[number];

/** Dark-theme-tuned type badge styles */
export const TYPE_BADGE_CLASSES: Record<PokemonType, string> = {
  normal: "bg-slate-500/20 text-slate-300 border-slate-400/35",
  fire: "bg-orange-500/20 text-orange-300 border-orange-400/35",
  water: "bg-sky-500/20 text-sky-300 border-sky-400/35",
  electric: "bg-amber-400/20 text-amber-200 border-amber-300/35",
  grass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/35",
  ice: "bg-cyan-400/20 text-cyan-200 border-cyan-300/35",
  fighting: "bg-rose-600/20 text-rose-300 border-rose-500/35",
  poison: "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/35",
  ground: "bg-yellow-600/20 text-amber-300 border-yellow-500/35",
  flying: "bg-indigo-400/20 text-indigo-200 border-indigo-300/35",
  psychic: "bg-pink-500/20 text-pink-300 border-pink-400/35",
  bug: "bg-lime-500/20 text-lime-300 border-lime-400/35",
  rock: "bg-stone-500/25 text-stone-300 border-stone-400/35",
  ghost: "bg-violet-600/20 text-violet-300 border-violet-500/35",
  dragon: "bg-indigo-600/25 text-indigo-200 border-indigo-400/40",
  dark: "bg-zinc-700/40 text-zinc-200 border-zinc-500/40",
  steel: "bg-slate-400/20 text-slate-200 border-slate-300/35",
  fairy: "bg-rose-400/20 text-rose-200 border-rose-300/35",
};

/** Attacking type -> Defending type multiplier (only non-1x entries listed) */
const TYPE_CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 2,
    bug: 2,
    rock: 0.5,
    dragon: 0.5,
    steel: 2,
  },
  water: {
    fire: 2,
    water: 0.5,
    grass: 0.5,
    ground: 2,
    rock: 2,
    dragon: 0.5,
  },
  electric: {
    water: 2,
    electric: 0.5,
    grass: 0.5,
    ground: 0,
    flying: 2,
    dragon: 0.5,
  },
  grass: {
    fire: 0.5,
    water: 2,
    grass: 0.5,
    poison: 0.5,
    ground: 2,
    flying: 0.5,
    bug: 0.5,
    rock: 2,
    dragon: 0.5,
    steel: 0.5,
  },
  ice: {
    fire: 0.5,
    water: 0.5,
    grass: 2,
    ice: 0.5,
    ground: 2,
    flying: 2,
    dragon: 2,
    steel: 0.5,
  },
  fighting: {
    normal: 2,
    ice: 2,
    poison: 0.5,
    flying: 0.5,
    psychic: 0.5,
    bug: 0.5,
    rock: 2,
    ghost: 0,
    dark: 2,
    steel: 2,
    fairy: 0.5,
  },
  poison: {
    grass: 2,
    poison: 0.5,
    ground: 0.5,
    rock: 0.5,
    ghost: 0.5,
    steel: 0,
    fairy: 2,
  },
  ground: {
    fire: 2,
    electric: 2,
    grass: 0.5,
    poison: 2,
    flying: 0,
    bug: 0.5,
    rock: 2,
    steel: 2,
  },
  flying: {
    electric: 0.5,
    grass: 2,
    fighting: 2,
    bug: 2,
    rock: 0.5,
    steel: 0.5,
  },
  psychic: {
    fighting: 2,
    poison: 2,
    psychic: 0.5,
    dark: 0,
    steel: 0.5,
  },
  bug: {
    fire: 0.5,
    grass: 2,
    fighting: 0.5,
    poison: 0.5,
    flying: 0.5,
    psychic: 2,
    ghost: 0.5,
    dark: 2,
    steel: 0.5,
    fairy: 0.5,
  },
  rock: {
    fire: 2,
    ice: 2,
    fighting: 0.5,
    ground: 0.5,
    flying: 2,
    bug: 2,
    steel: 0.5,
  },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: {
    fire: 0.5,
    water: 0.5,
    electric: 0.5,
    ice: 2,
    rock: 2,
    steel: 0.5,
    fairy: 2,
  },
  fairy: {
    fire: 0.5,
    fighting: 2,
    poison: 0.5,
    dragon: 2,
    dark: 2,
    steel: 0.5,
  },
};

export function getTypeMultiplier(
  attacking: PokemonType,
  defending: PokemonType[]
): number {
  let mult = 1;
  for (const def of defending) {
    const val = TYPE_CHART[attacking]?.[def];
    if (val !== undefined) mult *= val;
  }
  return mult;
}

export function getTypeBadgeClass(type: string): string {
  const key = type.toLowerCase() as PokemonType;
  return (
    TYPE_BADGE_CLASSES[key] ??
    "bg-slate-700/40 text-slate-200 border-slate-600/40"
  );
}

export const LIVING_DEX_GAMES = [
  { id: "kanto", label: "Kanto (Red/Blue/FRLG)", pokedexId: "kanto" },
  { id: "johto", label: "Johto (GSC/HGSS)", pokedexId: "original-johto" },
  { id: "hoenn", label: "Hoenn (RSE)", pokedexId: "hoenn" },
  { id: "sinnoh", label: "Sinnoh (DPPt)", pokedexId: "original-sinnoh" },
  { id: "unova", label: "Unova (BW)", pokedexId: "original-unova" },
  { id: "kalos", label: "Kalos Central (XY)", pokedexId: "kalos-central" },
  { id: "alola", label: "Alola (SM/USUM)", pokedexId: "original-alola" },
  { id: "galar", label: "Galar (SwSh)", pokedexId: "galar" },
  { id: "paldea", label: "Paldea (SV)", pokedexId: "paldea" },
] as const;
