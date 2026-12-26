import {
  PAGE_SIZE,
  cleanSearch,
  displayName,
  findSample,
  getSampleList,
  matchesSearch,
  spriteUrl,
  sortList,
} from "./pokemon.js"

const API = "https://pokeapi.co/api/v2"
const MAX_ID = 1025

let allNamesPromise = null
const byTypeCache = new Map()

async function getJson(url, signal, allow404 = false) {
  const res = await fetch(url, { signal })
  if (allow404 && res.status === 404) return null
  if (!res.ok) throw new Error("PokéAPI answered " + res.status)
  return res.json()
}

function idFromUrl(url) {
  const match = url.match(/\/(\d+)\/?$/)
  return match ? Number(match[1]) : NaN
}

// map the api response to what we use
function mapLivePokemon(data) {
  return {
    id: data.id,
    name: data.name,
    image: spriteUrl(data.id),
    types: data.types.map((entry) => entry.type.name),
    height: data.height / 10,
    weight: data.weight / 10,
    abilities: data.abilities.map((entry) => ({
      name: entry.ability.name,
      hidden: entry.is_hidden,
    })),
    stats: data.stats.map((entry) => ({
      name: entry.stat.name,
      value: entry.base_stat,
    })),
    source: "live",
  }
}

function addSampleExtras(pokemon) {
  const sample = findSample(pokemon.id)
  if (!sample) return pokemon
  // bundled ones use the saved details and sprite
  return {
    ...pokemon,
    genus: sample.genus,
    description: sample.description,
    habitat: sample.habitat,
    eggGroups: sample.eggGroups,
    growthRate: sample.growthRate,
    captureRate: sample.captureRate,
    baseHappiness: sample.baseHappiness,
    evolution: sample.evolution,
    image: spriteUrl(pokemon.id),
    source: "sample",
  }
}

// cache the full dex, the guide and compare both need it
function fetchAllNames() {
  if (!allNamesPromise) {
    allNamesPromise = getJson(API + "/pokemon?limit=100000&offset=0")
      .then((data) =>
        data.results
          .map((entry) => ({ id: idFromUrl(entry.url), name: entry.name, url: entry.url }))
          .filter((entry) => Number.isFinite(entry.id) && entry.id <= MAX_ID)
      )
      .catch((error) => {
        allNamesPromise = null
        throw error
      })
  }
  return allNamesPromise
}

function fetchTypeList(type) {
  if (!byTypeCache.has(type)) {
    const promise = getJson(API + "/type/" + encodeURIComponent(type))
      .then((data) =>
        data.pokemon
          .map((entry) => ({
            id: idFromUrl(entry.pokemon.url),
            name: entry.pokemon.name,
            url: entry.pokemon.url,
          }))
          .filter((entry) => Number.isFinite(entry.id) && entry.id <= MAX_ID)
      )
      .catch((error) => {
        byTypeCache.delete(type)
        throw error
      })
    byTypeCache.set(type, promise)
  }
  return byTypeCache.get(type)
}

export async function fetchCatalogue({ page = 1, query = "", type = "all", sort = "number", signal }) {
  const search = cleanSearch(query)
  const names = type && type !== "all" ? await fetchTypeList(type) : await fetchAllNames()
  const filtered = sortList(
    names.filter((entry) => matchesSearch(entry, search)),
    sort
  )

  const start = (Math.max(1, page) - 1) * PAGE_SIZE
  const pageEntries = filtered.slice(start, start + PAGE_SIZE)

  const details = await Promise.all(
    pageEntries.map((entry) => getJson(API + "/pokemon/" + entry.id, signal))
  )

  return {
    count: filtered.length,
    entries: details.map((data) => addSampleExtras(mapLivePokemon(data))),
  }
}

function flattenEvolutionChain(node, list = []) {
  const id = idFromUrl(node.species.url)
  list.push({
    id,
    name: node.species.name,
    requirement: requirementText(node.evolution_details),
  })
  for (const next of node.evolves_to) flattenEvolutionChain(next, list)
  return list
}

function requirementText(details) {
  const first = details?.[0]
  if (!first) return null
  if (first.min_level) return "Level " + first.min_level
  if (first.item) return displayName(first.item.name)
  if (first.min_happiness) return "High friendship"
  if (first.trigger?.name === "trade") return "Trade"
  if (first.trigger?.name) return displayName(first.trigger.name)
  return "Special"
}

function tidyText(text) {
  return String(text).replace(/[\n\f\r]+/g, " ").replace(/\s+/g, " ").trim()
}

export async function fetchPokemonDetail(id, signal) {
  const data = await getJson(API + "/pokemon/" + encodeURIComponent(id), signal, true)
  if (!data) return null

  let pokemon = mapLivePokemon(data)
  const extras = {}

  try {
    const species = await getJson(API + "/pokemon-species/" + encodeURIComponent(id), signal, true)
    if (species) {
      const englishFlavor = species.flavor_text_entries?.filter((f) => f.language.name === "en")
      extras.genus = species.genera?.find((g) => g.language.name === "en")?.genus ?? "Pokémon"
      extras.description = tidyText(englishFlavor?.at(-1)?.flavor_text ?? "")
      extras.habitat = species.habitat?.name ?? "unknown"
      extras.eggGroups = species.egg_groups?.map((g) => g.name) ?? []
      extras.growthRate = species.growth_rate?.name ?? "medium"
      extras.captureRate = species.capture_rate ?? null
      extras.baseHappiness = species.base_happiness ?? null
      extras.evolution = []

      if (species.evolution_chain?.url) {
        try {
          const chainData = await getJson(species.evolution_chain.url, signal, true)
          if (chainData?.chain) extras.evolution = flattenEvolutionChain(chainData.chain)
        } catch (error) {
          if (signal?.aborted) throw error
        }
      }
    }
  } catch (error) {
    if (signal?.aborted) throw error
  }

  pokemon = { ...pokemon, ...extras }
  const sample = findSample(id)
  if (sample) {
    pokemon = { ...pokemon, image: spriteUrl(pokemon.id), source: "sample" }
  }
  return pokemon
}

export function sampleCatalogue({ page = 1, query = "", type = "all", sort = "number" } = {}) {
  const search = cleanSearch(query)
  const list = getSampleList().filter((p) => {
    const okType = !type || type === "all" || p.types.includes(type)
    return okType && matchesSearch(p, search)
  })
  const sorted = sortList(list, sort)
  const start = (Math.max(1, page) - 1) * PAGE_SIZE
  return { count: sorted.length, entries: sorted.slice(start, start + PAGE_SIZE) }
}

