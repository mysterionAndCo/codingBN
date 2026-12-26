import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PokemonCard from "../components/PokemonCard.jsx";
import useCatalogue from "../hooks/useCatalogue.js";
import useTitle from "../hooks/useTitle.js";
import { PAGE_SIZE, displayName, typeOptions } from "../lib/pokemon.js";

const TYPES = typeOptions();

export default function FieldGuidePage() {
  useTitle("Field guide");
  const [params, setParams] = useSearchParams();
  const [mode, setMode] = useState("live");
  const [notice, setNotice] = useState("");

  const query = params.get("q") ?? "";
  const type = params.get("type") ?? "all";
  const sort = params.get("sort") ?? "number";
  const page = Math.max(1, Number(params.get("page") ?? 1));
  const view = params.get("view") === "list" ? "list" : "grid";

  const { entries, count, loading } = useCatalogue({
    page,
    query,
    type,
    sort,
    mode,
    onLiveFail: () => {
      setMode("sample");
      setNotice(
        "Couldn't reach PokéAPI, so you're seeing the 25 classroom Pokémon instead.",
      );
    },
  });

  function setParam(name, value) {
    const next = new URLSearchParams(params);
    if (
      value === "" ||
      value === "all" ||
      value === "number" ||
      value === "grid"
    ) {
      next.delete(name);
    } else {
      next.set(name, value);
    }
    // changing anything else resets to page 1
    if (name !== "page") next.delete("page");
    setParams(next);
  }

  function switchData(nextMode) {
    setMode(nextMode);
    setNotice("");
  }

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="container">
      <section className="hero">
        <h1>Browse the Pokédex and build a team of six.</h1>
        <p>
          Search and filter Pokémon from PokéAPI, check type matchups and base
          stats, compare two side by side, and test yourself with the silhouette
          quiz. If PokéAPI doesn't answer you still get the 25 classroom
          Pokémon.
        </p>
      </section>

      <section aria-labelledby="guide-heading">
        <div className="section-head">
          <div>
            <h2 id="guide-heading">Field guide</h2>
            <p className="muted">
              Search by name or number, narrow by type, then add Pokémon to your
              team.
            </p>
          </div>
          <div className="mode-switch" role="group" aria-label="Data source">
            <button
              type="button"
              aria-pressed={mode === "live"}
              onClick={() => switchData("live")}
            >
              Live PokéAPI
            </button>
            <button
              type="button"
              aria-pressed={mode === "sample"}
              onClick={() => switchData("sample")}
            >
              Classroom sample
            </button>
          </div>
        </div>

        {(notice || mode === "sample") && (
          <p className="notice" role="status">
            {notice ||
              "You're viewing the 25 classroom Pokémon from the offline sample."}
          </p>
        )}

        <div className="filters">
          <label className="field">
            <span>Search</span>
            <input
              type="search"
              value={query}
              placeholder="Charizard"
              onChange={(event) => setParam("q", event.target.value)}
            />
          </label>

          <label className="field">
            <span>Type</span>
            <select
              value={type}
              onChange={(event) => setParam("type", event.target.value)}
            >
              {TYPES.map((option) => (
                <option value={option} key={option}>
                  {option === "all" ? "All types" : displayName(option)}
                </option>
              ))}
            </select>
          </label>

          // TODO: maybe sort by stat later, assignment only needs number/name
          <label className="field">
            <span>Sort by</span>
            <select
              value={sort}
              onChange={(event) => setParam("sort", event.target.value)}
            >
              <option value="number">Number</option>
              <option value="name">Name</option>
            </select>
          </label>

          <div className="field">
            <span>Layout</span>
            <div className="view-switch" role="group" aria-label="Layout">
              <button
                type="button"
                aria-pressed={view === "grid"}
                onClick={() => setParam("view", "grid")}
              >
                Grid
              </button>
              <button
                type="button"
                aria-pressed={view === "list"}
                onClick={() => setParam("view", "list")}
              >
                List
              </button>
            </div>
          </div>
        </div>

        <p className="result-count" aria-live="polite">
          {loading ? "Loading Pokémon..." : count + " Pokémon found"}
        </p>

        {loading ? (
          <div className={"pokemon-grid view-" + view}>
            {Array.from({ length: PAGE_SIZE }).map((_, index) => (
              <div className="pokemon-card skeleton" key={index}>
                <div className="skeleton-img" />
                <div className="skeleton-line" />
                <div className="skeleton-line short" />
              </div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="empty-state">
            <h3>No Pokémon matched that search</h3>
            <p>Try another name or number, or clear the type filter.</p>
            <Link to="/">Clear filters</Link>
          </div>
        ) : (
          <div className={"pokemon-grid view-" + view}>
            {entries.map((pokemon) => (
              <PokemonCard pokemon={pokemon} view={view} key={pokemon.id} />
            ))}
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div className="pagination">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setParam("page", String(page - 1))}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setParam("page", String(page + 1))}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
