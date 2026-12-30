"use client"

import { useState } from "react"
import { ArrowRight, ArrowUpRight, X } from "lucide-react"
import { AnimatePresence, motion } from "framer-motion"
import { SectionEyebrow } from "./sparkle-accent"

export interface AccordionServiceItem {
  id: string | number
  title: string
  subtitle?: string
  tags: string[]
  description: string
}

interface ServicesAccordionProps {
  eyebrow?: string
  headingPrefix?: string
  headingHighlight?: string
  ctaLabel?: string
  ctaHref?: string
  items: AccordionServiceItem[]
}

export function ServicesAccordion({
  eyebrow = "Experience",
  headingPrefix = "Where I",
  headingHighlight = "Work & Lead",
  ctaLabel = "View Resume",
  ctaHref = "#resume",
  items,
}: ServicesAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(items.length > 0 ? 0 : null)

  return (
    <section id="experience" className="py-20 md:py-24 bg-background/55 backdrop-blur-[2px]">
      <div className="container mx-auto max-w-5xl px-4">
        {/* Clean Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <SectionEyebrow label={eyebrow} />
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {headingPrefix} <span className="text-primary">{headingHighlight}</span>
            </h2>
          </div>

          <a
            href={ctaHref}
            className="self-start md:self-auto group inline-flex items-center gap-2 rounded-full bg-[#0a1626] dark:bg-card border border-border p-1 pl-1 hover:border-primary/60 transition-colors"
          >
            <span className="rounded-full bg-primary text-primary-foreground px-4 py-1.5 text-xs sm:text-sm font-medium">
              {ctaLabel}
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#0a1626] transition-transform duration-200 group-hover:translate-x-0.5">
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </a>
        </div>

        {/* Minimalist Numbered Accordion */}
        <div className="space-y-3">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx
            const num = String(idx + 1).padStart(2, "0")

            return (
              <div
                key={item.id ?? idx}
                className={`
                  rounded-2xl transition-colors duration-200 border
                  ${
                    isOpen
                      ? "bg-[#0a1626]/95 dark:bg-[#060f1a]/95 backdrop-blur-md text-white border-primary/40"
                      : "bg-card/85 backdrop-blur-md text-foreground border-border hover:border-primary/40"
                  }
                `}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full text-left px-5 sm:px-7 py-5 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl"
                >
                  <div className="flex items-baseline gap-5 sm:gap-8 flex-1 min-w-0">
                    <span className="font-display text-sm font-semibold text-primary shrink-0">
                      {num}.
                    </span>

                    <div className="min-w-0 flex-1">
                      <h3
                        className={`font-display text-lg sm:text-xl font-semibold tracking-tight ${
                          isOpen ? "text-white" : "text-foreground"
                        }`}
                      >
                        {item.title}
                      </h3>
                      {item.subtitle && !isOpen && (
                        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    {isOpen ? (
                      <X className="h-4 w-4 stroke-[2.2]" />
                    ) : (
                      <ArrowUpRight className="h-4 w-4 stroke-[2.2]" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-7 pb-6 pt-0 sm:pl-[78px]">
                        {item.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-3.5">
                            {item.tags.map((tag, tagIdx) => (
                              <span
                                key={tagIdx}
                                className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
                          {item.description}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
