import { TypeBadge } from "./TypeList.jsx"
import { getDefenseProfile } from "../lib/typeChart.js"

function multiplierText(value) {
  if (value === 4) return "x4"
  if (value === 2) return "x2"
  if (value === 0.25) return "x1/4"
  if (value === 0.5) return "x1/2"
  return "x" + value
}

export default function Matchups({ types }) {
  const { weak, resist, immune } = getDefenseProfile(types)

  const groups = [
    { label: "Weak to", entries: weak },
    { label: "Resistant to", entries: resist },
    { label: "Immune to", entries: immune },
  ]

  return (
    <div className="matchup-groups">
      {groups.map((group) => (
        <div className="matchup-group" key={group.label}>
          <h3>{group.label}</h3>
          {group.entries.length === 0 ? (
            <p className="muted">None</p>
          ) : (
            <div className="type-list">
              {group.entries.map((entry) => (
                <span className={"matchup-chip " + group.label.toLowerCase().split(" ")[0]} key={entry.type}>
                  {entry.type} <small>{multiplierText(entry.multiplier)}</small>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
