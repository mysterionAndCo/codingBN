import { useRef, useState } from "react";
import { Link } from "react-router";
import Artwork from "../components/Artwork.jsx";
import StatBars from "../components/StatBars.jsx";
import TypeList from "../components/TypeList.jsx";
import useTitle from "../hooks/useTitle.js";
import { useTeam } from "../hooks/useTeam.jsx";
import {
  STAT_ORDER,
  TEAM_SIZE,
  baseStatTotal,
  displayName,
  getSampleList,
  getStat,
  padNumber,
  typeName,
  typeOptions,
} from "../lib/pokemon.js";
import { getCoverage, getSharedWeaknesses } from "../lib/typeChart.js";

const TYPES = typeOptions();

function getAverageStats(team) {
  if (team.length === 0) return null;
  return STAT_ORDER.map((name) => {
    const sum = team.reduce((total, p) => total + getStat(p, name), 0);
    return { name, value: Math.round(sum / team.length) };
  });
}

function getAverageTotal(team) {
  if (team.length === 0) return 0;
  const sum = team.reduce((total, p) => total + baseStatTotal(p), 0);
  return Math.round(sum / team.length);
}

export default function TeamBuilderPage() {
  useTitle("Team builder");
  const { team, addToTeam, removeFromTeam, clearTeam } = useTeam();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const searchRef = useRef(null);
  const pickerRef = useRef(null);

  function jumpToPicker() {
    pickerRef.current?.scrollIntoView({ block: "start" });
    searchRef.current?.focus();
  }

  function handleClear() {
    if (window.confirm("Remove all six Pokémon from your team?")) clearTeam();
  }

  const query = search.trim().toLowerCase();
  const allChoices = [...getSampleList()];
  for (const member of team) {
    if (!allChoices.some((p) => p.id === member.id)) allChoices.push(member);
  }
  const choices = allChoices
    .filter((p) => filterType === "all" || p.types.includes(filterType))
    .filter((p) => !query || p.name.includes(query) || String(p.id) === query)
    .sort((a, b) => a.id - b.id);

  const coverage = getCoverage(team);
  const shared = getSharedWeaknesses(team);
  const avgStats = getAverageStats(team);

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Team builder</h1>
          <p className="muted">
            Pick up to six Pokémon and watch the analysis update as you go.
          </p>
        </div>
        {team.length > 0 && (
          <button type="button" className="btn danger" onClick={handleClear}>
            Clear team
          </button>
        )}
      </div>

      <section aria-labelledby="slots-heading">
        <h2 id="slots-heading">Your team ({team.length}/6)</h2>
        <div className="team-slots">
          {Array.from({ length: TEAM_SIZE }).map((_, index) => {
            const member = team[index];
            if (!member) {
              return (
                <button
                  type="button"
                  className="team-slot empty"
                  key={index}
                  onClick={jumpToPicker}
                >
                  <span className="slot-plus">+</span>
                  <span>Empty slot</span>
                  <small>Pick a Pokémon below</small>
                </button>
              );
            }
            return (
              <div className="team-slot filled" key={member.id}>
                <span className="card-number">{padNumber(member.id)}</span>
                <Artwork src={member.image} />
                <h3>
                  <Link to={"/pokemon/" + member.id}>
                    {displayName(member.name)}
                  </Link>
                </h3>
                <TypeList types={member.types} />
                <button
                  type="button"
                  className="btn small secondary"
                  onClick={() => removeFromTeam(member.id)}
                >
                  Remove {displayName(member.name)}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="summary-heading">
        <h2 id="summary-heading">Team summary</h2>
        <div className="summary-cards">
          <div className="panel summary-card">
            <p className="summary-label">Members</p>
            <p className="summary-value">
              {team.length} / {TEAM_SIZE}
            </p>
          </div>
          <div className="panel summary-card">
            <p className="summary-label">Average Base Stat Total</p>
            <p className="summary-value">
              {team.length ? getAverageTotal(team) : "None"}
            </p>
          </div>
          <div className="panel summary-card">
            <p className="summary-label">Super effective coverage</p>
            <p className="summary-value">{coverage.count} / 18</p>
            <p className="summary-note">
              {team.length
                ? coverage.missing.length
                  ? "Not covered: " + coverage.missing.map(typeName).join(", ")
                  : "Every type is covered!"
                : "Add a Pokémon to see coverage."}
            </p>
          </div>
          <div className="panel summary-card">
            <p className="summary-label">Shared weaknesses</p>
            <p className="summary-value">
              {team.length ? shared.length : "None"}
            </p>
            <p className="summary-note">
              {team.length
                ? shared.length
                  ? shared
                      .map(
                        (entry) =>
                          typeName(entry.type) + " (" + entry.count + ")",
                      )
                      .join(", ")
                  : "No type hits two or more members."
                : "Add a Pokémon to see shared weaknesses."}
            </p>
          </div>
        </div>

        <div className="panel">
          <h3>Average base stats</h3>
          {avgStats ? (
            <StatBars
              stats={STAT_ORDER.map((name) => ({
                name,
                value: avgStats.find((s) => s.name === name).value,
              }))}
            />
          ) : (
            <p className="muted">Your team is empty right now.</p>
          )}
        </div>
      </section>

      <section
        aria-labelledby="picker-heading"
        ref={pickerRef}
        className="picker-section"
      >
        <h2 id="picker-heading">Add a Pokémon</h2>
        <div className="filters">
          <label className="field">
            <span>Search</span>
            <input
              type="search"
              ref={searchRef}
              value={search}
              placeholder="Name or number"
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <label className="field">
            <span>Type</span>
            <select
              value={filterType}
              onChange={(event) => setFilterType(event.target.value)}
            >
              {TYPES.map((option) => (
                <option value={option} key={option}>
                  {option === "all" ? "All types" : displayName(option)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {choices.length === 0 ? (
          <p className="muted">No classroom Pokémon match that search.</p>
        ) : (
          <div className="picker-grid">
            {choices.map((pokemon) => {
              const inTeam = team.some((p) => p.id === pokemon.id);
              const full = team.length >= TEAM_SIZE;
              return (
                <div className="picker-card" key={pokemon.id}>
                  <Artwork src={pokemon.image} />
                  <div>
                    <strong>{displayName(pokemon.name)}</strong>
                    <span className="muted">
                      {" "}
                      {padNumber(pokemon.id)}, Base Stat Total{" "}
                      {baseStatTotal(pokemon)}
                    </span>
                  </div>
                  <button
                    type="button"
                    className={inTeam ? "btn small secondary" : "btn small"}
                    disabled={full && !inTeam}
                    onClick={() =>
                      inTeam ? removeFromTeam(pokemon.id) : addToTeam(pokemon)
                    }
                  >
                    {inTeam ? "Remove" : full ? "Team full" : "Add"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
