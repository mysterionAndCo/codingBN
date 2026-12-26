import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Artwork from "../components/Artwork.jsx";
import Matchups from "../components/Matchups.jsx";
import StatBars from "../components/StatBars.jsx";
import TypeList from "../components/TypeList.jsx";
import useTitle from "../hooks/useTitle.js";
import { useTeam } from "../hooks/useTeam.jsx";
import { fetchPokemonDetail } from "../lib/pokemonApi.js";
import {
  TEAM_SIZE,
  baseStatTotal,
  displayName,
  findSample,
  padNumber,
  typeName,
} from "../lib/pokemon.js";

export default function PokemonDetailPage() {
  const { id } = useParams();
  const [pokemon, setPokemon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  const { team, toggleTeam } = useTeam();
  const name = pokemon ? displayName(pokemon.name) : "";
  useTitle(pokemon ? name : "Pokémon");

  useEffect(() => {
    let ignore = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    setLoading(true);
    setError("");
    setNotFound(false);
    setNotice("");

    fetchPokemonDetail(id, controller.signal)
      .then((result) => {
        if (ignore) return;
        if (!result) {
          setNotFound(true);
        } else {
          setPokemon(result);
        }
      })
      .catch(() => {
        if (ignore) return;
        // offline? try the sample copy
        const sample = findSample(id);
        if (sample) {
          setPokemon(sample);
          setNotice(
            "Couldn't reach PokéAPI, showing the classroom sample entry.",
          );
        } else {
          setError(
            "Couldn't reach PokéAPI. Check your connection and try again.",
          );
        }
      })
      .finally(() => {
        clearTimeout(timer);
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, [id, attempt]);

  if (loading) {
    return (
      <div className="container">
        <p className="loading-text">Loading Pokémon...</p>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Pokémon not found</h1>
          <p>We couldn't find a Pokémon with the number "{id}".</p>
          <Link to="/">Back to the field guide</Link>
        </div>
      </div>
    );
  }

  if (error || !pokemon) {
    return (
      <div className="container">
        <div className="empty-state">
          <h1>Couldn't load this Pokémon</h1>
          <p>{error || "The request timed out."}</p>
          <button
            type="button"
            className="btn"
            onClick={() => setAttempt(attempt + 1)}
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  const inTeam = team.some((p) => p.id === pokemon.id);
  const full = team.length >= TEAM_SIZE;
  const stats = pokemon.stats.map((stat) => ({
    name: stat.name,
    value: stat.value,
  }));

  return (
    <div className="container">
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}

      <Link className="back-link" to="/">
        ← Back to field guide
      </Link>

      <section className="detail-head">
        <div className="detail-art">
          <span className="card-number">{padNumber(pokemon.id)}</span>
          <Artwork
            src={pokemon.image}
            alt={name + " sprite"}
            eager
            className="detail-image"
          />
        </div>
        <div className="detail-info">
          <h1>{name}</h1>
          {pokemon.genus && <p className="muted">{pokemon.genus}</p>}
          <TypeList types={pokemon.types} />
          {pokemon.description && (
            <p className="description">{pokemon.description}</p>
          )}

          <dl className="fact-list">
            <div>
              <dt>Height</dt>
              <dd>{pokemon.height} m</dd>
            </div>
            <div>
              <dt>Weight</dt>
              <dd>{pokemon.weight} kg</dd>
            </div>
            <div>
              <dt>Habitat</dt>
              <dd>
                {pokemon.habitat ? displayName(pokemon.habitat) : "Unknown"}
              </dd>
            </div>
            <div>
              <dt>Abilities</dt>
              <dd>
                {pokemon.abilities.map((ability, index) => (
                  <span key={ability.name}>
                    {index > 0 && ", "}
                    {displayName(ability.name)}
                    {ability.hidden && " (hidden)"}
                  </span>
                ))}
              </dd>
            </div>
          </dl>

          <div className="detail-actions">
            <button
              type="button"
              className={inTeam ? "btn secondary" : "btn"}
              disabled={full && !inTeam}
              onClick={() => toggleTeam(pokemon)}
            >
              {inTeam
                ? "Remove from team"
                : full
                  ? "Team is full"
                  : "Add to team"}
            </button>
            {full && !inTeam && (
              <small className="muted">
                Your team already has six Pokémon.
              </small>
            )}
            <Link className="btn secondary" to={"/compare?left=" + pokemon.id}>
              Compare
            </Link>
          </div>
        </div>
      </section>

      <div className="detail-grid">
        <section className="panel" aria-labelledby="stats-heading">
          <h2 id="stats-heading">Base stats</h2>
          <StatBars stats={stats} total={baseStatTotal(pokemon)} />
        </section>

        <section className="panel" aria-labelledby="matchups-heading">
          <h2 id="matchups-heading">Type matchups</h2>
          <Matchups types={pokemon.types} />
        </section>

        <section className="panel" aria-labelledby="training-heading">
          <h2 id="training-heading">Training</h2>
          <dl className="fact-list">
            <div>
              <dt>Egg groups</dt>
              <dd>
                {pokemon.eggGroups?.length
                  ? pokemon.eggGroups.map(typeName).join(", ")
                  : "Unknown"}
              </dd>
            </div>
            <div>
              <dt>Growth rate</dt>
              <dd>
                {pokemon.growthRate
                  ? displayName(pokemon.growthRate)
                  : "Unknown"}
              </dd>
            </div>
            <div>
              <dt>Capture rate</dt>
              <dd>{pokemon.captureRate ?? "Unknown"}</dd>
            </div>
            <div>
              <dt>Base happiness</dt>
              <dd>{pokemon.baseHappiness ?? "Unknown"}</dd>
            </div>
          </dl>
        </section>

        <section className="panel" aria-labelledby="evolution-heading">
          <h2 id="evolution-heading">Evolution chain</h2>
          {pokemon.evolution?.length ? (
            <ol className="evolution-list">
              {pokemon.evolution.map((stage) => (
                <li
                  key={stage.id}
                  className={stage.id === pokemon.id ? "current" : ""}
                >
                  <Link to={"/pokemon/" + stage.id}>
                    {displayName(stage.name)}
                  </Link>
                  {stage.id === pokemon.id && (
                    <span className="current-tag">(this Pokémon)</span>
                  )}
                  {stage.requirement && (
                    <span className="requirement">{stage.requirement}</span>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">This Pokémon doesn't evolve.</p>
          )}
        </section>
      </div>
    </div>
  );
}
