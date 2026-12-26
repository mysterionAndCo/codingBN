import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Artwork from "../components/Artwork.jsx";
import Matchups from "../components/Matchups.jsx";
import TypeList from "../components/TypeList.jsx";
import useTitle from "../hooks/useTitle.js";
import { useTeam } from "../hooks/useTeam.jsx";
import {
  STAT_LABELS,
  STAT_ORDER,
  baseStatTotal,
  displayName,
  getSampleList,
  getStat,
  padNumber,
} from "../lib/pokemon.js";

export default function ComparePage() {
  useTitle("Compare");
  const { team } = useTeam();
  const [params, setParams] = useSearchParams();

  const options = [...getSampleList()];
  for (const member of team) {
    if (!options.some((p) => p.id === member.id)) options.push(member);
  }
  options.sort((a, b) => a.id - b.id);

  const leftParam = Number(params.get("left"));
  const rightParam = Number(params.get("right"));
  let left =
    options.find((p) => p.id === leftParam) ??
    options.find((p) => p.id === 25) ??
    options[0];
  let right =
    options.find((p) => p.id === rightParam) ??
    options.find((p) => p.id === 6) ??
    options[1];

  // cant compare the same one twice
  if (right.id === left.id) {
    right = options.find((p) => p.id !== left.id) ?? left;
  }

  const leftName = displayName(left.name);
  const rightName = displayName(right.name);
  const leftTotal = baseStatTotal(left);
  const rightTotal = baseStatTotal(right);
  const maxStat = Math.max(
    180,
    ...left.stats.map((s) => s.value),
    ...right.stats.map((s) => s.value),
  );

  // make sure the pair is in the url from the start
  useEffect(() => {
    if (
      params.get("left") === String(left.id) &&
      params.get("right") === String(right.id)
    )
      return;
    const next = new URLSearchParams(params);
    next.set("left", String(left.id));
    next.set("right", String(right.id));
    setParams(next, { replace: true });
  }, [left.id, right.id]);

  function setSide(side, value) {
    const next = new URLSearchParams(params);
    next.set("left", String(left.id));
    next.set("right", String(right.id));
    next.set(side, value);
    setParams(next, { replace: true });
  }

  function swapSides() {
    const next = new URLSearchParams(params);
    next.set("left", String(right.id));
    next.set("right", String(left.id));
    setParams(next, { replace: true });
  }

  let totalSentence;
  if (leftTotal === rightTotal) {
    totalSentence =
      leftName +
      " and " +
      rightName +
      " share the same base stat total (" +
      leftTotal +
      ").";
  } else {
    const winner = leftTotal > rightTotal ? leftName : rightName;
    const gap = Math.abs(leftTotal - rightTotal);
    totalSentence =
      winner +
      " has the higher base stat total by " +
      gap +
      " points (" +
      Math.max(leftTotal, rightTotal) +
      " to " +
      Math.min(leftTotal, rightTotal) +
      ").";
  }

  return (
    <div className="container">
      <div className="page-head">
        <div>
          <h1>Compare Pokémon</h1>
          <p className="muted">
            Put two Pokémon side by side and see who wins each stat.
          </p>
        </div>
        <button type="button" className="btn secondary" onClick={swapSides}>
          Swap sides
        </button>
      </div>

      <div className="filters">
        <label className="field">
          <span>Left Pokémon</span>
          <select
            value={left.id}
            onChange={(event) => setSide("left", event.target.value)}
          >
            {options.map((p) => (
              <option value={p.id} key={p.id} disabled={p.id === right.id}>
                {padNumber(p.id)} {displayName(p.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Right Pokémon</span>
          <select
            value={right.id}
            onChange={(event) => setSide("right", event.target.value)}
          >
            {options.map((p) => (
              <option value={p.id} key={p.id} disabled={p.id === left.id}>
                {padNumber(p.id)} {displayName(p.name)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="compare-grid">
        {[left, right].map((pokemon, index) => (
          <article className="panel compare-card" key={pokemon.id}>
            <span className="card-number">{padNumber(pokemon.id)}</span>
            <Artwork src={pokemon.image} eager className="compare-image" />
            <h2>{displayName(pokemon.name)}</h2>
            <TypeList types={pokemon.types} />
            <p className="card-meta" title="Base stat total">
              Base Stat Total {baseStatTotal(pokemon)}
            </p>
            <p className="muted">{index === 0 ? "Left side" : "Right side"}</p>
          </article>
        ))}
      </div>

      <section className="panel" aria-labelledby="compare-stats-heading">
        <h2 id="compare-stats-heading">Base stats</h2>
        <p className="muted">The higher value in each row is highlighted.</p>
        <div className="compare-rows">
          {STAT_ORDER.map((statName) => {
            const a = getStat(left, statName);
            const b = getStat(right, statName);
            return (
              <div className="compare-row" key={statName}>
                <span
                  className={
                    "compare-value " +
                    (a > b ? "higher" : a < b ? "lower" : "tie")
                  }
                >
                  {a}
                  {a > b && <span className="sr-only"> (higher)</span>}
                </span>
                <span className="compare-track" aria-hidden="true">
                  <span
                    className="compare-fill left"
                    style={{ width: (a / maxStat) * 100 + "%" }}
                  />
                </span>
                <span className="compare-label">{STAT_LABELS[statName]}</span>
                <span className="compare-track" aria-hidden="true">
                  <span
                    className="compare-fill right"
                    style={{ width: (b / maxStat) * 100 + "%" }}
                  />
                </span>
                <span
                  className={
                    "compare-value " +
                    (b > a ? "higher" : b < a ? "lower" : "tie")
                  }
                >
                  {b}
                  {b > a && <span className="sr-only"> (higher)</span>}
                </span>
              </div>
            );
          })}
          <div className="compare-row compare-total">
            <strong className={leftTotal >= rightTotal ? "higher" : "lower"}>
              {leftTotal}
            </strong>
            <span className="compare-label">Total</span>
            <strong className={rightTotal >= leftTotal ? "higher" : "lower"}>
              {rightTotal}
            </strong>
          </div>
        </div>
        <p className="compare-sentence">{totalSentence}</p>
      </section>

      <div className="compare-type-grid">
        <section className="panel" aria-labelledby="left-matchups">
          <h2 id="left-matchups">{leftName}'s matchups</h2>
          <Matchups types={left.types} />
        </section>
        <section className="panel" aria-labelledby="right-matchups">
          <h2 id="right-matchups">{rightName}'s matchups</h2>
          <Matchups types={right.types} />
        </section>
      </div>
    </div>
  );
}
