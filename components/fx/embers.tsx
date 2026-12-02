"use client"

import { useEffect, useRef } from "react"

interface Ember {
  x: number
  y: number
  r: number
  vx: number
  vy: number
  life: number
  maxLife: number
  hue: number
}

/** Slowly rising green sparks, echoing the particles in the artwork. */
export function Embers({ density = 70, className = "" }: { density?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

    let width = 0
    let height = 0
    let frame = 0
    let raf = 0
    let onScreen = true
    let pageVisible = true
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const embers: Ember[] = []

    const resize = () => {
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (initial = false): Ember => {
      const maxLife = 400 + Math.random() * 600
      return {
        x: width * (0.15 + Math.random() * 0.7),
        y: initial ? Math.random() * height : height * (0.75 + Math.random() * 0.3),
        r: 0.4 + Math.random() * 1.6,
        vx: (Math.random() - 0.5) * 0.15,
        vy: -(0.15 + Math.random() * 0.45),
        life: initial ? Math.random() * maxLife : 0,
        maxLife,
        hue: 150 + Math.random() * 30,
      }
    }

    resize()
    const count = Math.round((density * Math.min(width, 1600)) / 1200)
    for (let i = 0; i < count; i++) embers.push(spawn(true))

    const tick = () => {
      frame++
      ctx.clearRect(0, 0, width, height)
      ctx.globalCompositeOperation = "lighter"
      for (let i = 0; i < embers.length; i++) {
        const e = embers[i]
        e.life++
        e.x += e.vx + Math.sin((e.life + i * 40) / 60) * 0.12
        e.y += e.vy
        const t = e.life / e.maxLife
        const alpha = Math.sin(Math.PI * Math.min(t, 1)) * 0.85
        if (t >= 1 || e.y < -10) {
          embers[i] = spawn()
          continue
        }
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r * 6)
        glow.addColorStop(0, `hsla(${e.hue}, 75%, 75%, ${alpha})`)
        glow.addColorStop(0.3, `hsla(${e.hue}, 70%, 60%, ${alpha * 0.35})`)
        glow.addColorStop(1, `hsla(${e.hue}, 70%, 50%, 0)`)
        ctx.fillStyle = glow
        ctx.beginPath()
        ctx.arc(e.x, e.y, e.r * 6, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }

    // Only animate while the canvas is on screen and the tab is visible.
    const update = () => {
      const shouldRun = onScreen && pageVisible
      if (shouldRun && !raf) {
        raf = requestAnimationFrame(tick)
      } else if (!shouldRun && raf) {
        cancelAnimationFrame(raf)
        raf = 0
      }
    }
    const onVisibility = () => {
      pageVisible = document.visibilityState === "visible"
      update()
    }
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      update()
    })
    observer.observe(canvas)

    raf = requestAnimationFrame(tick)
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", onVisibility)
      void frame
    }
  }, [density])

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden />
}
