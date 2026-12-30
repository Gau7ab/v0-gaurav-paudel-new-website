"use client"

import Image from "next/image"
import { ArrowRight, Facebook, Github, Globe, Instagram, Linkedin, Mail, Twitter } from "lucide-react"
import { ConnectStampBadge } from "./sparkle-accent"
import type { SocialLinkItem } from "@/lib/cms-defaults"

interface HeroSkill {
  name: string
  category?: string
}

interface HeroTrek {
  name: string
  image: string
  elevation?: string
}

interface HeroSectionProps {
  greeting?: string
  name: string
  locationTag?: string
  badgeText: string
  subtitle: string
  quote: string
  heroImage: string
  stampText?: string
  primaryCtaLabel?: string
  primaryCtaHref?: string
  secondaryCtaLabel?: string
  secondaryCtaHref?: string
  trekPeakLabel?: string
  trekSubtext?: string
  socialLinks?: SocialLinkItem[]
  treks: HeroTrek[]
  skills: HeroSkill[]
}

const iconByPlatform: Record<string, any> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  email: Mail,
  github: Github,
  twitter: Twitter,
  website: Globe,
}

export function HeroSection({
  greeting = "I'm",
  name,
  locationTag = "Gaurav, Chitwan",
  badgeText,
  subtitle,
  quote,
  heroImage,
  stampText = "LET'S TALK • NEPAL • LET'S TALK • NEPAL • ",
  primaryCtaLabel = "Portfolio",
  primaryCtaHref = "#portfolio",
  secondaryCtaLabel = "Say Hello",
  secondaryCtaHref = "#contact",
  trekPeakLabel = "4,919m high",
  trekSubtext = "Annapurna, Mardi, Tilicho & more",
  socialLinks = [],
  treks,
  skills,
}: HeroSectionProps) {
  const leadershipSkills = skills.filter((s) =>
    /leadership|management|marketing/i.test(s.category || ""),
  )
  const shortTags = (leadershipSkills.length >= 3 ? leadershipSkills : skills)
    .slice(0, 4)
    .map((s) => s.name.split("&")[0].trim())

  const displayTags =
    shortTags.length > 0 ? shortTags : ["Team Leadership", "MBA Strategy", "Route Planning"]

  const previewTreks =
    treks.length >= 4
      ? treks.slice(0, 4)
      : [
          { name: "Annapurna Base Camp", image: "/images/abc4.jpeg" },
          { name: "Mardi Himal", image: "/images/mardi-himal2.jpeg" },
          { name: "Gosainkunda", image: "/images/gosainkunda.jpeg" },
          { name: "Poon Hill", image: "/images/poon-hill.jpeg" },
        ]

  return (
    <section id="home" className="relative overflow-hidden bg-transparent pt-6 sm:pt-10 pb-0">
      {/* Subtle top atmospheric scrim so headline & subtitle stay crisp over bright satellite peaks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-background via-background/80 to-transparent"
      />
      <div className="container relative z-10 mx-auto max-w-5xl px-4">
        {/* Top Row: Headline centered cleanly; Stamp Seal pinned to max-w-5xl right rail when set */}
        <div className="relative mb-4 sm:mb-6">
          <div className="text-center">
            {badgeText && (
              <div className="flex justify-center mb-4">
                <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/85 backdrop-blur-md px-4 py-1.5 text-xs font-medium text-muted-foreground">
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  {badgeText}
                </span>
              </div>
            )}

            <h1 className="font-display text-4xl sm:text-5xl md:text-[54px] font-bold tracking-tight text-foreground leading-[1.12]">
              {greeting} <span className="text-primary">{name}</span>
            </h1>

            <p className="mt-2.5 text-sm sm:text-base text-foreground/85 font-medium max-w-2xl mx-auto">
              {subtitle}
              {locationTag ? <span className="text-foreground/70"> · {locationTag}</span> : null}
            </p>
          </div>

          {stampText && stampText.trim().length > 0 && (
            <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2">
              <ConnectStampBadge href={secondaryCtaHref} text={stampText} />
            </div>
          )}
        </div>

        {/* 3-Column Editorial Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 lg:gap-4">
          {/* LEFT RAIL */}
          <div className="lg:col-span-3 flex flex-col sm:flex-row lg:flex-col justify-between lg:justify-end gap-5 pb-6 lg:pb-12 order-2 lg:order-1">
            <div className="rounded-2xl bg-card/88 dark:bg-background/72 backdrop-blur-md p-4 border border-border/60 space-y-5 shadow-sm">
              {socialLinks.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-2.5">Follow me</p>
                  <div className="flex flex-wrap items-center gap-2">
                    {socialLinks.map((item) => {
                      const Icon = iconByPlatform[item.platform] || Globe
                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          target={item.href.startsWith("http") ? "_blank" : undefined}
                          rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          aria-label={item.label}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0a1626] dark:bg-card border border-border text-white dark:text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </a>
                      )
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="flex items-center -space-x-2 mb-2.5">
                  {previewTreks.map((trek, idx) => (
                    <div
                      key={idx}
                      className="relative h-9 w-9 rounded-full overflow-hidden ring-2 ring-background bg-muted"
                      title={trek.name}
                    >
                      <Image
                        src={trek.image || "/images/abc4.jpeg"}
                        alt={trek.name}
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </div>
                  ))}
                </div>
                <p className="text-sm font-semibold text-primary leading-snug">
                  {treks.length || 7} Himalayan Treks
                </p>
                {trekPeakLabel && (
                  <p className="text-xs font-medium text-foreground/85 mt-0.5">{trekPeakLabel}</p>
                )}
                <p className="text-xs text-muted-foreground mt-0.5">{trekSubtext}</p>
              </div>
            </div>
          </div>

          {/* CENTER: Studio Cutout Portrait cleanly over 3D Himalayan Horizon */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-end order-1 lg:order-2">
            <div className="relative z-10 w-[300px] sm:w-[370px] md:w-[400px] aspect-[3/4] max-h-[465px] select-none">
              <img
                src={heroImage || "/images/gaurav-portrait.png"}
                alt={name}
                className="h-full w-full object-contain object-bottom drop-shadow-[0_12px_28px_rgba(0,0,0,0.22)]"
              />

              {/* Floating Dual Pill Action Switcher */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full p-1 bg-white/95 dark:bg-[#0a1626]/95 backdrop-blur-sm border border-border shadow-lg whitespace-nowrap">
                <a
                  href={primaryCtaHref}
                  className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground font-medium pl-4 pr-1.5 py-1.5 text-sm hover:brightness-105 transition-all"
                >
                  <span>{primaryCtaLabel}</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0a1626] text-primary">
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </a>
                <a
                  href={secondaryCtaHref}
                  className="inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium text-[#0a1626] dark:text-white hover:text-primary transition-colors"
                >
                  {secondaryCtaLabel}
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT RAIL */}
          <div className="lg:col-span-3 flex flex-col justify-end gap-7 pb-8 lg:pb-12 order-3">
            <div className="text-left lg:text-right rounded-2xl bg-card/88 dark:bg-background/72 backdrop-blur-md p-3.5 lg:p-4 border border-border/60 shadow-sm">
              <span
                aria-hidden="true"
                className="block font-serif text-4xl leading-none text-primary select-none -mb-1"
              >
                &ldquo;
              </span>
              <p className="text-sm text-foreground/85 leading-relaxed">{quote}</p>
            </div>

            <div className="flex flex-wrap items-center lg:justify-end gap-2">
              {displayTags.map((tag, idx) => (
                <span
                  key={`${tag}-${idx}`}
                  className={
                    idx % 2 === 0
                      ? "rounded-full bg-[#0a1626] dark:bg-card border border-border px-3 py-1 text-xs font-medium text-white dark:text-foreground"
                      : "rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                  }
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
