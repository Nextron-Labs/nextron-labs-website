import Image from "next/image"
import { HERO_ART } from "@/lib/site"

/** Faint artwork glow at the top of inner pages, fading into the page background. */
export function PageBackdrop({ position = "50% 30%" }: { position?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[720px] overflow-hidden" aria-hidden>
      <Image
        src={HERO_ART}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover opacity-[0.22] saturate-[1.15]"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[var(--color-background-deep)]/40 via-[var(--color-background-deep)]/80 to-[var(--color-background-deep)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,var(--color-background-deep)_75%)]" />
    </div>
  )
}
