"use client"

import { ArrowUpRight } from "lucide-react"
import type { PortfolioProject } from "@/lib/cms-defaults"

interface ProjectsShowcaseProps {
  projects: PortfolioProject[]
}

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  if (!projects || projects.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-8">
        No projects published yet. Add projects from the admin dashboard.
      </p>
    )
  }

  return (
    <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => {
        const techs = (project.tech_stack || "")
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)

        return (
          <article
            key={project.id}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/50"
          >
            <div className="relative h-52 w-full overflow-hidden bg-muted">
              <img
                src={project.image_url || "/placeholder.svg"}
                alt={project.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground mb-2">
                <span className="font-medium text-primary">{project.category === "Institutes Website" ? "Education website" : project.category || "Project"}</span>
                <span>{project.year || project.status || ""}</span>
              </div>

              <h3 className="font-display text-lg font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                {project.title}
              </h3>

              <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                {project.description}
              </p>

              <div className="mt-auto flex items-center justify-between gap-3 pt-4 border-t border-border/70">
                <div className="flex flex-wrap gap-1.5">
                  {techs.slice(0, 3).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {project.live_url && project.live_url !== "#" && !/^https?:\/\/(www\.)?omgaurav\.com\.np\/?$/i.test(project.live_url) && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-foreground hover:text-primary transition-colors shrink-0"
                  >
                    {project.live_url.includes("v0-aakar-academy-website") ? "Preview" : "Visit"}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
