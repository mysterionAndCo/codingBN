import { typeName } from "../lib/pokemon.js"

export function TypeBadge({ type }) {
  return <span className={"type-badge type-" + type}>{typeName(type)}</span>
}

export default function TypeList({ types }) {
  return (
    <div className="type-list" aria-label="Types">
      {types.map((type) => (
        <TypeBadge type={type} key={type} />
      ))}
    </div>
  )
}
