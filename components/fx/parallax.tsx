"use client"

import { useEffect, useRef, type ReactNode } from "react"

/**
 * Moves its child slightly against the pointer and the scroll position,
 * giving the hero artwork depth. Pure transforms, no re-renders.
 */
export function Parallax({
  children,
  strength = 18,
  scroll = 0.25,
  className = "",
}: {
  children: ReactNode
  strength?: number
  scroll?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let px = 0
    let py = 0
    let tx = 0
    let ty = 0
    let raf = 0

    const onPointer = (event: PointerEvent) => {
      px = (event.clientX / window.innerWidth - 0.5) * 2
      py = (event.clientY / window.innerHeight - 0.5) * 2
    }

    const loop = () => {
      tx += (px - tx) * 0.05
      ty += (py - ty) * 0.05
      const sy = window.scrollY * scroll
      node.style.transform = `translate3d(${-tx * strength}px, ${-ty * strength + sy}px, 0)`
      raf = requestAnimationFrame(loop)
    }

    window.addEventListener("pointermove", onPointer, { passive: true })
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onPointer)
    }
  }, [strength, scroll])

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  )
}
