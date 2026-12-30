"use client"

import { usePortfolioData } from "@/hooks/use-portfolio-data"

export default function Resume() {
  const { settings, education, experience, skills, treks, isLoading, error } = usePortfolioData()
  const heading = "mt-8 mb-4 border-b border-border pb-2 font-display text-xl font-semibold"

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 leading-relaxed print:py-0 print:text-sm">
      <style>{`@media print { nav, body > header, footer, [role="navigation"] { display:none !important } body, article { background:white !important; color:black !important } }`}</style>
      <button
        type="button"
        className="mb-5 rounded-full bg-primary px-5 py-2 font-medium text-primary-foreground print:hidden cursor-pointer"
        onClick={() => window.print()}
        disabled={isLoading}
      >
        Print or save as PDF
      </button>

      <h1 className="font-display text-3xl font-bold">
        {settings.hero.name}
        {settings.hero.nickname && !settings.hero.name.includes(settings.hero.nickname)
          ? ` (${settings.hero.nickname})`
          : ""}
      </h1>
      <p className="mt-1 text-muted-foreground">{settings.hero.subtitle}</p>
      <p className="mt-2 text-sm">
        {settings.contact.location} ·{" "}
        <a className="underline" href={`mailto:${settings.contact.email}`}>
          {settings.contact.email}
        </a>
        {settings.contact.phone ? ` · ${settings.contact.phone}` : ""}
      </p>

      {error && (
        <p role="status" className="mt-3 text-xs text-muted-foreground print:hidden">
          Showing saved information. The latest updates could not be loaded.
        </p>
      )}

      {settings.sections.experience.visible && experience.length > 0 && (
        <>
          <h2 className={heading}>Experience</h2>
          {experience.map((job: any) => (
            <section className="mb-5 break-inside-avoid" key={job.id || job.title}>
              <h3 className="font-semibold">
                {job.title} · {job.company}
              </h3>
              <p className="text-sm text-muted-foreground">
                {[job.start_date, job.is_current ? "Present" : job.end_date]
                  .filter(Boolean)
                  .join(" – ")}
                {job.location ? ` · ${job.location}` : ""}
              </p>
              <p className="mt-1">{job.description}</p>
            </section>
          ))}
        </>
      )}

      {education.length > 0 && (
        <>
          <h2 className={heading}>Education</h2>
          {education.map((edu: any) => (
            <section key={edu.id || edu.degree} className="mb-4 break-inside-avoid">
              <h3 className="font-semibold">{edu.degree}</h3>
              <p className="text-sm text-muted-foreground">
                {[
                  edu.institution,
                  edu.location,
                  [edu.start_date === "SLC" ? "" : edu.start_date, edu.end_date]
                    .filter(Boolean)
                    .join(" – "),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </section>
          ))}
        </>
      )}

      {skills.length > 0 && (
        <>
          <h2 className={heading}>Skills</h2>
          <p>{skills.map((s: any) => s.name).join(" · ")}</p>
        </>
      )}

      {settings.sections.treks.visible && treks.length > 0 && (
        <>
          <h2 className={heading}>Himalayan Treks</h2>
          <p>{treks.map((t: any) => `${t.name}${t.altitude ? ` (${t.altitude})` : ""}`).join(" · ")}</p>
        </>
      )}
    </article>
  )
}
