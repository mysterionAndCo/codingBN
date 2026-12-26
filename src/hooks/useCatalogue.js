import { useEffect, useState } from "react"
import { fetchCatalogue, sampleCatalogue } from "../lib/pokemonApi.js"

// live first, the field guide switches to the classroom sample if this fails
export default function useCatalogue({ page, query, type, sort, mode, onLiveFail }) {
  const [state, setState] = useState({ entries: [], count: 0, loading: true, error: null })
  const key = [page, query, type, sort].join("|")

  useEffect(() => {
    if (mode === "sample") return

    let ignore = false
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)

    setState((old) => ({ ...old, loading: true, error: null }))

    fetchCatalogue({ page, query, type, sort, signal: controller.signal })
      .then((result) => {
        if (ignore) return
        setState({ entries: result.entries, count: result.count, loading: false, error: null })
      })
      .catch((error) => {
        if (ignore) return
        if (mode === "live") onLiveFail()
        setState({ entries: [], count: 0, loading: false, error: error.message })
      })
      .finally(() => clearTimeout(timer))

    return () => {
      ignore = true
      clearTimeout(timer)
      controller.abort()
    }
  }, [key, mode])

  if (mode === "sample") {
    const result = sampleCatalogue({ page, query, type, sort })
    return { ...result, loading: false, error: null }
  }

  return state
}
