import { useEffect } from "react"

export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? title + " | Pokédex Field Guide" : "Pokédex Field Guide"
  }, [title])
}
