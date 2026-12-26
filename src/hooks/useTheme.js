import { useEffect, useState } from "react"

const STORAGE_KEY = "pokedex.theme"

// no saved choice means light mode
function getStartTheme() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === "dark" || saved === "light") return saved
  return "light"
}

export default function useTheme() {
  const [theme, setTheme] = useState(getStartTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(STORAGE_KEY, theme)
  }, [theme])

  function toggleTheme() {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return { theme, toggleTheme }
}
