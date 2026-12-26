// all 18 types
export const TYPES = [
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
]

// attack type -> defending type -> multiplier, only non 1x listed
const chart = {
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
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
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
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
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
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, ghost: 0.5, dark: 0, steel: 0.5 },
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
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
}

export function getMultiplier(attackType, defendType) {
  const row = chart[attackType]
  if (!row) return 1
  return row[defendType] ?? 1
}

// multipliers for each attacking type against this pokemon
export function getDefenseProfile(defendTypes) {
  const weak = []
  const resist = []
  const immune = []

  for (const attackType of TYPES) {
    let total = 1
    for (const defType of defendTypes) {
      total = total * getMultiplier(attackType, defType)
    }

    const entry = { type: attackType, multiplier: total }
    if (total === 0) immune.push(entry)
    else if (total > 1) weak.push(entry)
    else if (total < 1) resist.push(entry)
  }

  // 4x first then 2x
  const order = { 4: 0, 2: 1, 0.25: 2, 0.5: 3 }
  weak.sort((a, b) => order[a.multiplier] - order[b.multiplier])
  resist.sort((a, b) => order[a.multiplier] - order[b.multiplier])

  return { weak, resist, immune }
}

// what our types hit for 2x or more
export function getCoverage(team) {
  const ownTypes = [...new Set(team.flatMap((p) => p.types))]
  const covered = []
  const missing = []

  for (const defendType of TYPES) {
    const best = Math.max(...ownTypes.map((t) => getMultiplier(t, defendType)), 1)
    if (best > 1) covered.push(defendType)
    else missing.push(defendType)
  }

  return { covered, missing, count: covered.length }
}

// attack types that hit 2+ team members hard
export function getSharedWeaknesses(team) {
  const counts = new Map(TYPES.map((t) => [t, 0]))

  for (const pokemon of team) {
    const profile = getDefenseProfile(pokemon.types)
    for (const { type } of profile.weak) {
      counts.set(type, counts.get(type) + 1)
    }
  }

  return [...counts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count || TYPES.indexOf(a.type) - TYPES.indexOf(b.type))
}
