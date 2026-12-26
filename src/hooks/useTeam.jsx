import { createContext, useContext, useEffect, useState } from "react"
import { TEAM_SIZE } from "../lib/pokemon.js"

const STORAGE_KEY = "pokedex.team.v1"
const TeamContext = createContext(null)

function isPokemon(value) {
  return (
    value &&
    typeof value.id === "number" &&
    typeof value.name === "string" &&
    Array.isArray(value.types) &&
    Array.isArray(value.stats)
  )
}

function readStoredTeam() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
    if (!Array.isArray(parsed)) return []
    // old storage might have junk or dupes in it, clean that out
    const clean = parsed.filter(isPokemon)
    const unique = clean.filter((p, index) => clean.findIndex((x) => x.id === p.id) === index)
    return unique.slice(0, TEAM_SIZE)
  } catch {
    return []
  }
}

function slimPokemon(pokemon) {
  return {
    id: pokemon.id,
    name: pokemon.name,
    image: pokemon.image,
    types: pokemon.types,
    height: pokemon.height,
    weight: pokemon.weight,
    abilities: pokemon.abilities ?? [],
    stats: pokemon.stats,
    genus: pokemon.genus,
    description: pokemon.description,
    habitat: pokemon.habitat,
    eggGroups: pokemon.eggGroups,
    growthRate: pokemon.growthRate,
    captureRate: pokemon.captureRate,
    baseHappiness: pokemon.baseHappiness,
    evolution: pokemon.evolution,
    source: pokemon.source ?? "live",
  }
}

export function TeamProvider({ children }) {
  const [team, setTeam] = useState(readStoredTeam)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(team))
  }, [team])

  function addToTeam(pokemon) {
    setTeam((current) => {
      if (current.some((p) => p.id === pokemon.id)) return current
      if (current.length >= TEAM_SIZE) return current
      return [...current, slimPokemon(pokemon)]
    })
  }

  function removeFromTeam(id) {
    setTeam((current) => current.filter((p) => p.id !== id))
  }

  function toggleTeam(pokemon) {
    setTeam((current) => {
      if (current.some((p) => p.id === pokemon.id)) {
        return current.filter((p) => p.id !== pokemon.id)
      }
      if (current.length >= TEAM_SIZE) return current
      return [...current, slimPokemon(pokemon)]
    })
  }

  function clearTeam() {
    setTeam([])
  }

  const value = { team, addToTeam, removeFromTeam, toggleTeam, clearTeam }
  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>
}

export function useTeam() {
  const context = useContext(TeamContext)
  if (!context) throw new Error("useTeam has to be inside a TeamProvider")
  return context
}
