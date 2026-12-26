import { Link, useLocation } from "react-router"
import { useTeam } from "../hooks/useTeam.jsx"

export default function Header({ theme, onToggleTheme }) {
  const { team } = useTeam()
  const { pathname } = useLocation()
  const active = (path) => (pathname === path ? "active" : undefined)

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand">
          Pokédex Field Guide
        </Link>
        <nav aria-label="Main">
          <Link to="/" className={active("/")} aria-current={pathname === "/" ? "page" : undefined}>
            Field guide
          </Link>
          <Link to="/team" className={active("/team")} aria-current={pathname === "/team" ? "page" : undefined}>
            Team builder{" "}
            <span className="team-count" aria-live="polite">
              {team.length}
            </span>
          </Link>
          <Link to="/compare" className={active("/compare")} aria-current={pathname === "/compare" ? "page" : undefined}>
            Compare
          </Link>
          <Link to="/quiz" className={active("/quiz")} aria-current={pathname === "/quiz" ? "page" : undefined}>
            Quiz
          </Link>
        </nav>
        <button type="button" className="theme-toggle" onClick={onToggleTheme}>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </header>
  )
}
