"use client"

import { useEffect, useRef, type ReactNode } from "react"

/**
 * Moves its child slightly against the pointer, giving the hero artwork depth.
 * Pointer-only on purpose: scroll-linked transforms set from JS lag one frame
 * behind the compositor's scrolling and make the image judder.
 * The rAF loop only runs while the image is still easing towards the pointer.
 */
export function Parallax({
  children,
  strength = 18,
  className = "",
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (!window.matchMedia("(pointer: fine)").matches) return

    let px = 0
    let py = 0
    let tx = 0
    let ty = 0
    let raf = 0

    const loop = () => {
      tx += (px - tx) * 0.06
      ty += (py - ty) * 0.06
      node.style.transform = `translate3d(${(-tx * strength).toFixed(2)}px, ${(-ty * strength).toFixed(2)}px, 0)`
      raf = Math.abs(px - tx) + Math.abs(py - ty) > 0.002 ? requestAnimationFrame(loop) : 0
    }

    const onPointer = (event: PointerEvent) => {
      px = (event.clientX / window.innerWidth - 0.5) * 2
      py = (event.clientY / window.innerHeight - 0.5) * 2
      if (!raf) raf = requestAnimationFrame(loop)
    }

    window.addEventListener("pointermove", onPointer, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("pointermove", onPointer)
    }
  }, [strength])

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  )
}
