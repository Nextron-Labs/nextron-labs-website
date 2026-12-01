import Image from "next/image"
import type { ProjectView } from "@/lib/projects"
import { ProjectCover } from "./project-cover"

/** Screenshot (or generated cover) for a project, sized by its parent. */
export function ProjectMedia({
  project,
  sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  priority = false,
  zoom = true,
}: {
  project: Pick<ProjectView, "id" | "name" | "media">
  sizes?: string
  priority?: boolean
  zoom?: boolean
}) {
  const { media } = project
  const zoomClass = zoom ? "transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]" : ""

  if (!media) {
    return (
      <div className={`absolute inset-0 ${zoomClass}`}>
        <ProjectCover id={project.id} name={project.name} />
      </div>
    )
  }

  if (media.fit === "contain") {
    return (
      <div className="absolute inset-0">
        <ProjectCover id={project.id} name={project.name} showMonogram={false} />
        <div className={`absolute inset-[14%] ${zoomClass}`}>
          <Image
            src={media.src}
            alt={`${project.name} artwork`}
            fill
            sizes={sizes}
            priority={priority}
            className="object-contain drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
          />
        </div>
      </div>
    )
  }

  return (
    <div className={`absolute inset-0 ${zoomClass}`}>
      <Image
        src={media.src}
        alt={`${project.name} screenshot`}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover object-top"
      />
    </div>
  )
}
