import { NavLink } from "react-router-dom"
import { useTeam } from "../hooks/useTeam.jsx"

export default function Header({ theme, onToggleTheme }) {
  const { team } = useTeam()

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink to="/" className="brand">
          Pokédex Field Guide
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/">Field guide</NavLink>
          <NavLink to="/team">
            Team builder <span className="team-count">{team.length}</span>
          </NavLink>
          <NavLink to="/compare">Compare</NavLink>
          <NavLink to="/quiz">Quiz</NavLink>
        </nav>
        <button type="button" className="theme-toggle" onClick={onToggleTheme}>
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>
      </div>
    </header>
  )
}
