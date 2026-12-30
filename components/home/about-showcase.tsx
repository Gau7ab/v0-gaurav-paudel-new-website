"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { SectionEyebrow } from "./sparkle-accent"

interface AboutShowcaseProps {
  eyebrow?: string
  headingPrefix?: string
  headingHighlight?: string
  name?: string
  description: string
  secondaryParagraph?: string
  educationNote?: string
  trekkingNote?: string
  closingQuote?: string
  portraitImage?: string
  resumeButtonLabel?: string
  resumeButtonHref?: string
  signature?: string
  skills: { name: string }[]
}

const tagStyles = [
  "-rotate-2 bg-[#0a1626] text-white border-white/15",
  "rotate-2 bg-primary text-primary-foreground border-primary",
  "-rotate-1 bg-primary text-primary-foreground border-primary",
  "rotate-2 bg-[#0a1626] text-white border-white/15",
  "-rotate-2 bg-[#0a1626] text-white border-white/15",
]

export function AboutShowcase({
  eyebrow = "About Me",
  headingPrefix = "Who is",
  headingHighlight,
  name = "Om Prakash Paudel",
  description,
  secondaryParagraph = "Studying management and organizational behavior taught me how teams think. The mountains taught me how people move — how they push limits, stay calm under pressure, and grow through discomfort.",
  educationNote = "Education gives me clarity, structure, and strategy.",
  trekkingNote = "Trekking gives me resilience, confidence, and lessons no classroom teaches.",
  closingQuote = "I trek to understand myself better — and to inspire others to step outside their comfort zone.",
  portraitImage = "/images/gaurav-portrait.png",
  resumeButtonLabel = "View Resume",
  resumeButtonHref = "/resume",
  signature = "Om Gaurav",
  skills,
}: AboutShowcaseProps) {
  const floatingSkills =
    skills.length >= 5
      ? skills.slice(0, 5).map((s) => s.name.split("&")[0].trim())
      : ["High Altitude", "Team Leadership", "MBA Strategy", "Route Planning", "Adaptability"]

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#0a1626]/92 dark:bg-[#060f1a]/92 backdrop-blur-md text-white border-y border-primary/70 py-20 md:py-24"
    >
      <div className="container relative z-10 mx-auto max-w-5xl px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-12">
          {/* LEFT: Clean Warm-Gold Backing + Cutout Portrait + Minimal Angled Tags */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[330px] pt-8">
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-12 bottom-6 rounded-3xl bg-primary"
              />

              <div className="relative z-10 mx-auto w-[290px] sm:w-[310px] aspect-[3/4]">
                <img
                  src={portraitImage || "/images/gaurav-portrait.png"}
                  alt={name}
                  className="h-full w-full object-contain object-bottom"
                />
              </div>

              <div className="relative z-20 -mt-12 px-2 flex flex-wrap justify-center gap-2">
                {floatingSkills.map((skill, idx) => (
                  <span
                    key={`${skill}-${idx}`}
                    className={`
                      inline-block rounded-full border px-3 py-1 text-xs font-medium shadow-sm
                      transition-transform duration-200 hover:rotate-0
                      ${tagStyles[idx % tagStyles.length]}
                    `}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Honest, Minimalist Human Story */}
          <div className="lg:col-span-7">
            <SectionEyebrow label={eyebrow} dark />

            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight mb-5">
              {headingPrefix}{" "}
              <span className="text-primary">{headingHighlight || `${name}?`}</span>
            </h2>

            <div className="space-y-4 text-slate-300 text-base leading-relaxed mb-6">
              <p>{description}</p>
              {secondaryParagraph && (
                <p className="text-slate-400 text-sm sm:text-base">{secondaryParagraph}</p>
              )}
            </div>

            {(educationNote || trekkingNote) && (
              <div className="grid sm:grid-cols-2 gap-4 border-y border-white/10 py-5 mb-6 text-sm text-slate-300">
                {educationNote && <p>{educationNote}</p>}
                {trekkingNote && <p>{trekkingNote}</p>}
              </div>
            )}

            {closingQuote && (
              <p className="text-sm sm:text-base italic text-slate-200/90 mb-8">
                &ldquo;{closingQuote}&rdquo;
              </p>
            )}

            <div className="flex flex-wrap items-center gap-6">
              <Link
                href={resumeButtonHref || "/resume"}
                className="group inline-flex items-center gap-3 rounded-full border border-white/20 bg-white/5 p-1 pl-5 hover:border-primary/70 transition-colors"
              >
                <span className="text-sm font-medium text-white">{resumeButtonLabel}</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>

              {signature && (
                <span className="font-signature text-3xl text-white/90 select-none">
                  {signature}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
