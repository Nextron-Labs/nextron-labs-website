"use client"

import type { PointerEvent, ReactNode } from "react"

/** Wrapper that feeds the pointer position into the `.spotlight` CSS effect. */
export function Spotlight({ children, className = "" }: { children: ReactNode; className?: string }) {
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    event.currentTarget.style.setProperty("--mx", `${event.clientX - rect.left}px`)
    event.currentTarget.style.setProperty("--my", `${event.clientY - rect.top}px`)
  }

  return (
    <div onPointerMove={onPointerMove} className={`spotlight ${className}`}>
      {children}
    </div>
  )
}
