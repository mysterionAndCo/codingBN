import classroomData from "../data/classroomPokemon.json"
import { TYPES } from "./typeChart.js"

export const PAGE_SIZE = 12
export const TEAM_SIZE = 6

export const STAT_LABELS = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
}

export const STAT_ORDER = Object.keys(STAT_LABELS)

export function padNumber(id) {
  return "#" + String(id).padStart(3, "0")
}

export function displayName(text) {
  return String(text)
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
}

// "water" -> "Water"
export function typeName(type) {
  return type.charAt(0).toUpperCase() + type.slice(1)
}

// same sprite links as session 52
export function spriteUrl(id) {
  return "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/" + id + ".png"
}

function withSampleImage(p) {
  return { ...p, image: spriteUrl(p.id), source: "sample" }
}

export function getSampleList() {
  return classroomData.map(withSampleImage)
}

export function findSample(idOrName) {
  const key = String(idOrName).trim().toLowerCase().replace(/^#/, "")
  const found = classroomData.find((p) => String(p.id) === key || p.name === key)
  return found ? withSampleImage(found) : null
}

export function baseStatTotal(pokemon) {
  return pokemon.stats.reduce((sum, stat) => sum + stat.value, 0)
}

export function getStat(pokemon, statName) {
  const found = pokemon.stats.find((stat) => stat.name === statName)
  return found ? found.value : 0
}

export function cleanSearch(text) {
  return String(text).trim().toLowerCase().replace(/^#/, "").replace(/\s+/g, "-")
}

export function matchesSearch(pokemon, query) {
  if (!query) return true
  if (/^\d+$/.test(query)) return String(pokemon.id) === String(Number(query))
  return pokemon.name.includes(query)
}

export function sortList(list, sort) {
  const copy = [...list]
  if (sort === "name") return copy.sort((a, b) => a.name.localeCompare(b.name))
  return copy.sort((a, b) => a.id - b.id)
}

export function typeOptions() {
  return ["all", ...TYPES]
}

