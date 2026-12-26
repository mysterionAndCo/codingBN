import { Link } from "react-router-dom"
import Artwork from "./Artwork.jsx"
import TypeList from "./TypeList.jsx"
import { useTeam } from "../hooks/useTeam.jsx"
import { baseStatTotal, padNumber, displayName, TEAM_SIZE } from "../lib/pokemon.js"

export default function PokemonCard({ pokemon, view = "grid" }) {
  const { team, toggleTeam } = useTeam()
  const inTeam = team.some((p) => p.id === pokemon.id)
  const full = team.length >= TEAM_SIZE
  const total = baseStatTotal(pokemon)

  return (
    <article className={"pokemon-card view-" + view}>
      <div className="card-art">
        <span className="card-number">{padNumber(pokemon.id)}</span>
        <Artwork src={pokemon.image} id={pokemon.id} />
      </div>
      <div className="card-body">
        <h3>
          <Link to={"/pokemon/" + pokemon.id}>{displayName(pokemon.name)}</Link>
        </h3>
        <TypeList types={pokemon.types} />
        <p className="card-meta" title="Base stat total">
          Base Stat Total {total}
        </p>
        <div className="card-actions">
          <button
            type="button"
            className={inTeam ? "btn secondary" : "btn"}
            disabled={full && !inTeam}
            title={full && !inTeam ? "Your team already has six Pokémon" : undefined}
            onClick={() => toggleTeam(pokemon)}
          >
            {inTeam ? "Remove from team" : full ? "Team is full" : "Add to team"}
          </button>
          <Link className="card-link" to={"/pokemon/" + pokemon.id}>
            Details
          </Link>
        </div>
      </div>
    </article>
  )
}
