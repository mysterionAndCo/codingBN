import { STAT_LABELS } from "../lib/pokemon.js"

export default function StatBars({ stats, total }) {
  return (
    <div className="stat-bars">
      {stats.map((stat) => (
        <div className="stat-row" key={stat.name}>
          <span className="stat-name">{STAT_LABELS[stat.name] ?? stat.name}</span>
          <span className="stat-track" aria-hidden="true">
            <span className="stat-fill" style={{ width: Math.min(100, (stat.value / 180) * 100) + "%" }} />
          </span>
          <span className="stat-number">{stat.value}</span>
        </div>
      ))}
      {typeof total === "number" && (
        <div className="stat-total">
          <span>Base Stat Total</span>
          <strong>{total}</strong>
        </div>
      )}
    </div>
  )
}
