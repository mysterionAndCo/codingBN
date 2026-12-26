import { useState } from "react"

// if the sprite link breaks just show a ? instead of the broken image icon
export default function Artwork({ src, alt = "", eager = false, className = "" }) {
  const [broken, setBroken] = useState(false)

  if (broken || !src) {
    return (
      <span className={"artwork-missing " + className} aria-hidden="true">
        ?
      </span>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      loading={eager ? "eager" : "lazy"}
      onError={() => setBroken(true)}
    />
  )
}
