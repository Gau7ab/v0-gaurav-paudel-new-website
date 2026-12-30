"use client"

import type React from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import {
  Mail,
  MapPin,
  Phone,
  Mountain,
  X,
  ArrowRight,
  Facebook,
  Instagram,
  Linkedin,
  Github,
  Twitter,
  Globe,
  CheckCircle2,
} from "lucide-react"
import { useState } from "react"
import { ProjectsShowcase } from "@/components/projects-showcase"
import { FeaturedPosts } from "@/components/featured-posts"
import { usePortfolioData } from "@/hooks/use-portfolio-data"
import { HeroSection } from "@/components/home/hero-section"
import { MarqueeRibbon } from "@/components/home/marquee-ribbon"
import { ServicesAccordion, type AccordionServiceItem } from "@/components/home/services-accordion"
import { AboutShowcase } from "@/components/home/about-showcase"
import { SectionEyebrow } from "@/components/home/sparkle-accent"

const HimalayanScene = dynamic(
  () => import("@/components/three/himalayan-scene").then((m) => m.HimalayanScene),
  { ssr: false },
)

const TrekPeakExplorer = dynamic(
  () => import("@/components/three/trek-peak-explorer").then((m) => m.TrekPeakExplorer),
  {
    ssr: false,
    loading: () => (
      <div className="h-[440px] rounded-3xl border border-border bg-card/70 animate-pulse" />
    ),
  },
)

const footerIcons: Record<string, any> = {
  facebook: Facebook,
  instagram: Instagram,
  linkedin: Linkedin,
  email: Mail,
  github: Github,
  twitter: Twitter,
  website: Globe,
}

function TrekModal({
  trek,
  isOpen,
  onClose,
}: {
  trek: any
  isOpen: boolean
  onClose: () => void
}) {
  if (!trek) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] bg-card border-border text-foreground p-0 overflow-y-auto rounded-2xl">
        <div className="relative h-56 md:h-72 w-full flex-shrink-0">
          <img
            src={trek.image_url || trek.image || "/placeholder.svg"}
            alt={trek.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/90 flex items-center justify-center hover:bg-background transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold text-primary-foreground mb-2">
              <Mountain className="h-3 w-3" />
              {trek.altitude || trek.elevation}
            </span>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">
              {trek.name}
            </h2>
          </div>
        </div>
        <div className="p-6 md:p-8">
          <p className="text-foreground text-base leading-relaxed">{trek.description}</p>
          <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center gap-5 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-secondary" />
              {trek.location || "Nepal Himalayas"}
            </span>
            {(trek.altitude || trek.elevation) && (
              <span className="inline-flex items-center gap-1.5">
                <Mountain className="h-3.5 w-3.5 text-primary" />
                {trek.altitude || trek.elevation} elevation
              </span>
            )}
            {trek.duration && <span>{trek.duration}</span>}
            {trek.difficulty && <span>{trek.difficulty}</span>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function Home() {
  const [selectedTrek, setSelectedTrek] = useState<any>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [contactState, setContactState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const portfolio = usePortfolioData()
  const { settings } = portfolio

  const handleTrekClick = (trek: any) => {
    setSelectedTrek(trek)
    setIsModalOpen(true)
  }

  const handleContactSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setContactState("sending")
    const form = e.currentTarget
    const formData = new FormData(form)
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          subject: formData.get("subject"),
          message: formData.get("message"),
        }),
      })
      if (res.ok) {
        setContactState("sent")
        form.reset()
      } else {
        setContactState("error")
      }
    } catch {
      setContactState("error")
    }
  }

  const education = portfolio.education.map((edu: any) => ({
    year: [edu.start_date === "SLC" ? "" : edu.start_date, edu.end_date].filter(Boolean).join(" – "),
    degree: edu.degree,
    school: edu.institution,
    location: edu.location || "",
  }))

  const experienceAccordionItems: AccordionServiceItem[] = portfolio.experience.map(
    (exp: any, index: number) => {
      const period = `${exp.start_date || ""}${
        exp.is_current ? " – Present" : exp.end_date ? ` – ${exp.end_date}` : ""
      }`
      const tags = [exp.company, period, exp.location].filter(Boolean)
      return {
        id: exp.id ?? `exp-${index}`,
        title: exp.title,
        subtitle: [exp.company, period].filter(Boolean).join(" · "),
        tags,
        description: exp.description || "",
      }
    },
  )

  const achievements = portfolio.achievements.map((a: any) => ({
    title: a.title,
    description: a.description || "",
  }))

  const skills = portfolio.skills.map((s: any) => ({
    name: s.name,
    category: s.category,
  }))

  const treks = portfolio.treks.map((t: any) => ({
    name: t.name,
    image: t.image_url || t.image || "/placeholder.svg",
    image_url: t.image_url || t.image || "/placeholder.svg",
    description: t.description || "",
    elevation: t.altitude || "",
    altitude: t.altitude || "",
    location: t.location || "Nepal Himalayas",
    duration: t.duration || "",
    difficulty: t.difficulty || "",
  }))

  const skillCategories = Array.from(
    new Set(skills.map((s: { category: string }) => s.category || "General")),
  ) as string[]

  return (
    <div className="relative min-h-screen">
      {/* Live 3D Real Nepal SRTM + Esri Satellite Terrain (configurable in Admin Studio) */}
      {settings.terrain.heroEnabled && <HimalayanScene mode={settings.terrain.heroMode} />}

      <div className="relative z-10">
        <TrekModal trek={selectedTrek} isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

        {/* Hero Section */}
        {settings.sections.hero.visible && (
          <HeroSection
            greeting={settings.hero.greeting}
            name={settings.hero.name}
            locationTag={settings.hero.locationTag}
            badgeText={settings.hero.badgeText}
            subtitle={settings.hero.subtitle}
            quote={settings.hero.quote}
            heroImage={settings.hero.portraitUrl}
            stampText={settings.hero.stampText}
            primaryCtaLabel={settings.hero.primaryCtaLabel}
            primaryCtaHref={settings.hero.primaryCtaHref}
            secondaryCtaLabel={settings.hero.secondaryCtaLabel}
            secondaryCtaHref={settings.hero.secondaryCtaHref}
            trekPeakLabel={settings.hero.trekPeakLabel}
            trekSubtext={settings.hero.trekSubtext}
            socialLinks={settings.hero.socialLinks}
            treks={treks}
            skills={skills}
          />
        )}

        {/* Marquee Ribbon */}
        {settings.ribbon.visible && (
          <MarqueeRibbon items={settings.ribbon.items} speedSeconds={settings.ribbon.speedSeconds} />
        )}

        {/* Experience Accordion */}
        {settings.sections.experience.visible && (
          <ServicesAccordion
            eyebrow={settings.sections.experience.eyebrow}
            headingPrefix={settings.sections.experience.headingPrefix}
            headingHighlight={settings.sections.experience.headingHighlight}
            ctaLabel={settings.sections.experience.ctaLabel}
            ctaHref={settings.sections.experience.ctaHref}
            items={experienceAccordionItems}
          />
        )}

        {/* Projects */}
        {settings.sections.projects.visible && (
          <section id="projects" className="py-20 md:py-24 bg-background/60 backdrop-blur-[2px]">
            <div className="container mx-auto max-w-5xl px-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <SectionEyebrow label={settings.sections.projects.eyebrow} />
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    {settings.sections.projects.headingPrefix}{" "}
                    <span className="text-primary">{settings.sections.projects.headingHighlight}</span>
                  </h2>
                </div>
                {settings.sections.projects.subtitle && (
                  <p className="text-sm text-muted-foreground max-w-sm">
                    {settings.sections.projects.subtitle}
                  </p>
                )}
              </div>

              <ProjectsShowcase projects={portfolio.projects} />
            </div>
          </section>
        )}

        {/* Research Interests (100% editable in Admin Studio) */}
        {settings.research.visible && (
          <section
            id="research"
            className="scroll-mt-24 border-y border-border/60 bg-background/72 backdrop-blur-sm py-16 md:py-20"
          >
            <div className="container mx-auto max-w-5xl px-4">
              <SectionEyebrow label={settings.research.eyebrow} />
              <h2 className="mt-2 max-w-3xl font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">
                {settings.research.heading}
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                {settings.research.description}
              </p>
              {settings.research.ctaLabel && (
                <a
                  className="mt-6 inline-flex items-center gap-2 font-medium text-primary hover:underline"
                  href={settings.research.ctaHref || `mailto:${settings.contact.email}`}
                >
                  {settings.research.ctaLabel} <ArrowRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </section>
        )}

        {/* About Me Showcase */}
        {settings.sections.about.visible && (
          <AboutShowcase
            eyebrow={settings.about.eyebrow}
            headingPrefix={settings.about.headingPrefix}
            headingHighlight={settings.about.headingHighlight}
            name={settings.hero.name}
            description={settings.about.description}
            secondaryParagraph={settings.about.secondaryParagraph}
            educationNote={settings.about.educationNote}
            trekkingNote={settings.about.trekkingNote}
            closingQuote={settings.about.closingQuote}
            portraitImage={settings.about.portraitUrl}
            resumeButtonLabel={settings.about.resumeButtonLabel}
            resumeButtonHref={settings.about.resumeButtonHref}
            signature={settings.about.signature}
            skills={skills}
          />
        )}

        {/* Interactive 3D Trekking Portfolio */}
        {settings.sections.treks.visible && (
          <section
            id="portfolio"
            className="py-20 md:py-24 bg-background/72 backdrop-blur-sm border-y border-border/60"
          >
            <div className="container mx-auto max-w-5xl px-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
                <div>
                  <SectionEyebrow label={settings.sections.treks.eyebrow} />
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    {settings.sections.treks.headingPrefix}{" "}
                    <span className="text-primary">{settings.sections.treks.headingHighlight}</span>
                  </h2>
                </div>
                {settings.sections.treks.subtitle && (
                  <p className="text-sm text-muted-foreground max-w-sm">
                    {settings.sections.treks.subtitle}
                  </p>
                )}
              </div>

              <TrekPeakExplorer
                treks={treks}
                defaultMode={settings.terrain.explorerDefaultMode}
                onSelectTrekModal={handleTrekClick}
              />
            </div>
          </section>
        )}

        {/* Resume Overview */}
        {settings.sections.resume.visible && (
          <section id="resume" className="py-20 md:py-24 bg-background/68 backdrop-blur-[2px]">
            <div className="container mx-auto max-w-5xl px-4">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div>
                  <SectionEyebrow label={settings.sections.resume.eyebrow} />
                  <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    {settings.sections.resume.headingPrefix}{" "}
                    <span className="text-primary">{settings.sections.resume.headingHighlight}</span>
                  </h2>
                </div>

                <Link
                  href={settings.sections.resume.ctaHref || "/resume"}
                  className="self-start md:self-auto group inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-primary transition-colors"
                >
                  {settings.sections.resume.ctaLabel || "Open full resume"}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-border bg-card/85 backdrop-blur-md p-6">
                  <h3 className="font-display text-lg font-semibold text-foreground mb-5 pb-3 border-b border-border">
                    Education
                  </h3>
                  <div className="space-y-5">
                    {education.map(
                      (
                        edu: { year: string; degree: string; school: string; location: string },
                        index: number,
                      ) => (
                        <div key={index} className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="font-medium text-foreground">{edu.degree}</h4>
                            <p className="text-sm text-primary mt-0.5">{edu.school}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{edu.location}</p>
                          </div>
                          <span className="text-xs font-medium text-muted-foreground shrink-0 pt-1">
                            {edu.year}
                          </span>
                        </div>
                      ),
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-card/85 backdrop-blur-md p-6">
                  <h3 className="font-display text-lg font-semibold text-foreground mb-5 pb-3 border-b border-border">
                    Highlights
                  </h3>
                  <div className="space-y-5">
                    {achievements.map(
                      (achievement: { title: string; description: string }, index: number) => (
                        <div key={index}>
                          <h4 className="font-medium text-foreground">{achievement.title}</h4>
                          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                            {achievement.description}
                          </p>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              </div>

              {skillCategories.length > 0 && (
                <div className="mt-6 rounded-2xl border border-border bg-card/85 backdrop-blur-md p-6">
                  <h3 className="font-display text-lg font-semibold text-foreground mb-5">Skills</h3>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {skillCategories.map((category) => {
                      const catSkills = skills.filter(
                        (s: { name: string; category: string }) =>
                          (s.category || "General") === category,
                      )
                      return (
                        <div key={category}>
                          <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
                            {category}
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {catSkills.map(
                              (skill: { name: string; category: string }, idx: number) => (
                                <span
                                  key={idx}
                                  className="rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-foreground"
                                >
                                  {skill.name}
                                </span>
                              ),
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Latest Blog & Travel Stories */}
        {settings.sections.stories.visible && (
          <FeaturedPosts
            eyebrow={settings.sections.stories.eyebrow}
            headingPrefix={settings.sections.stories.headingPrefix}
            headingHighlight={settings.sections.stories.headingHighlight}
            subtitle={settings.sections.stories.subtitle}
          />
        )}

        {/* Contact Section */}
        {settings.sections.contact.visible && (
          <section
            id="contact"
            className="py-20 md:py-24 bg-background/72 backdrop-blur-sm border-t border-border/60"
          >
            <div className="container mx-auto max-w-5xl px-4">
              <div className="grid gap-12 lg:grid-cols-5">
                <div className="lg:col-span-2 flex flex-col justify-between gap-8">
                  <div>
                    <SectionEyebrow label={settings.contact.eyebrow} />
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground mb-3">
                      {settings.contact.headingPrefix}{" "}
                      <span className="text-primary">{settings.contact.headingHighlight}</span>
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {settings.contact.description}
                    </p>
                  </div>

                  <div className="space-y-4 text-sm">
                    {settings.contact.email && (
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="flex items-center gap-3 text-foreground hover:text-primary transition-colors"
                      >
                        <Mail className="h-4 w-4 text-primary shrink-0" />
                        <span>{settings.contact.email}</span>
                      </a>
                    )}
                    {settings.contact.phone && (
                      <a
                        href={`tel:${settings.contact.phone.replace(/\s+/g, "")}`}
                        className="flex items-center gap-3 text-foreground hover:text-primary transition-colors"
                      >
                        <Phone className="h-4 w-4 text-primary shrink-0" />
                        <span>{settings.contact.phone}</span>
                      </a>
                    )}
                    {settings.contact.location && (
                      <div className="flex items-center gap-3 text-muted-foreground">
                        <MapPin className="h-4 w-4 text-secondary shrink-0" />
                        <span>{settings.contact.location}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-3 rounded-2xl border border-border bg-card/90 backdrop-blur-md p-6 sm:p-8">
                  {contactState === "sent" ? (
                    <div className="py-10 text-center space-y-3">
                      <CheckCircle2 className="h-10 w-10 text-primary mx-auto" />
                      <h3 className="font-display text-xl font-semibold text-foreground">
                        Message received
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Thanks for reaching out — I&apos;ll get back to you soon.
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setContactState("idle")}
                        className="rounded-full mt-2"
                      >
                        Send another message
                      </Button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label htmlFor="name" className="text-xs font-medium text-muted-foreground">
                            Name
                          </label>
                          <Input
                            id="name"
                            name="name"
                            placeholder="Your name"
                            required
                            className="bg-background border-border h-11 rounded-xl"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="email"
                            className="text-xs font-medium text-muted-foreground"
                          >
                            Email
                          </label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            required
                            className="bg-background border-border h-11 rounded-xl"
                          />
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="subject"
                          className="text-xs font-medium text-muted-foreground"
                        >
                          Subject
                        </label>
                        <Input
                          id="subject"
                          name="subject"
                          placeholder="What's on your mind?"
                          required
                          className="bg-background border-border h-11 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label
                          htmlFor="message"
                          className="text-xs font-medium text-muted-foreground"
                        >
                          Message
                        </label>
                        <Textarea
                          id="message"
                          name="message"
                          placeholder="Write your message..."
                          required
                          className="min-h-[120px] bg-background border-border resize-none rounded-xl"
                        />
                      </div>
                      {contactState === "error" && (
                        <p className="text-xs text-destructive">
                          Could not send your message right now. Please try again.
                        </p>
                      )}
                      <Button
                        type="submit"
                        disabled={contactState === "sending"}
                        className="w-full sm:w-auto rounded-full bg-primary text-primary-foreground hover:bg-primary/90 px-7 h-11 text-sm font-medium"
                      >
                        {contactState === "sending" ? "Sending..." : "Send Message"}
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Quiet Footer */}
        <footer className="bg-[#0a1626]/95 dark:bg-[#060f1a]/95 backdrop-blur-md text-slate-400 border-t border-white/10 py-8">
          <div className="container mx-auto max-w-5xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="font-display text-sm font-semibold text-white">
              {settings.navbar.brandName}
              <span className="text-primary">{settings.navbar.brandAccent}</span>
            </span>

            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} {settings.footer.copyrightName}
            </p>

            <div className="flex items-center gap-3">
              {settings.hero.socialLinks
                .filter((s) => s.platform !== "email")
                .map((social) => {
                  const Icon = footerIcons[social.platform] || Globe
                  return (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="text-slate-400 hover:text-primary transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  )
                })}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
