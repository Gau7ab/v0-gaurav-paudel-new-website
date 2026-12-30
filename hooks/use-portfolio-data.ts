"use client"

import useSWR from "swr"
import { extractImageUrl } from "@/lib/utils"
import {
  defaultPortfolioCollections,
  defaultSiteSettings,
  mergeSiteSettings,
  type SiteSettings,
} from "@/lib/cms-defaults"

const fetcher = async (url: string) => {
  const res = await fetch(url, { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to load portfolio data")
  return res.json()
}

const fallbackData = {
  settings: defaultSiteSettings,
  ...defaultPortfolioCollections,
}

export function usePortfolioData() {
  const { data, error, isLoading, mutate } = useSWR("/api/portfolio", fetcher, {
    fallbackData,
    revalidateOnFocus: true,
    dedupingInterval: 2000,
  })

  const sanitizeTrekImages = (treks: any[]) =>
    treks.map((trek) => ({
      ...trek,
      image_url: trek.image_url?.startsWith("data:")
        ? trek.image_url
        : extractImageUrl(trek.image_url || ""),
    }))

  const source = mergeSiteSettings(data?.settings)
  const settings: SiteSettings = { ...source, hero: { ...source.hero } }

  const hero = settings.hero
  if (hero.badgeText === "MBA Scholar · Himalayan Trekker") hero.badgeText = "Business · Education · Exploration"
  if (hero.name === "Om Prakash Paudel") hero.name = "Gaurav Paudel"
  if (hero.locationTag === "Gaurav, Chitwan") hero.locationTag = "Chitwan, Nepal"
  if (hero.subtitle === "MBA Scholar & Himalayan Trekker Exploring Nepal's Mountains")
    hero.subtitle = "CEO at Aakar Academy, MBA candidate and Himalayan trekker"
  if (hero.primaryCtaHref === "#portfolio" && hero.primaryCtaLabel === "Portfolio") {
    hero.primaryCtaHref = settings.sections.projects.visible ? "#projects" : "/resume"
    hero.primaryCtaLabel = settings.sections.projects.visible ? "View work" : "Résumé"
  }
  if (hero.secondaryCtaHref === "#contact" && hero.secondaryCtaLabel === "Say Hello" && hero.primaryCtaHref !== "/resume") {
    hero.secondaryCtaHref = "/resume"
    hero.secondaryCtaLabel = "Résumé"
  }

  return {
    settings,
    about: data?.about || fallbackData.about,
    skills: (Array.isArray(data?.skills) ? data.skills : fallbackData.skills).map((skill: any) =>
      skill.category?.toUpperCase() === "ING" && skill.name === "React" ? { ...skill, category: "Technical" } : skill
    ),
    experience: (Array.isArray(data?.experience) ? data.experience : fallbackData.experience).map((role: any) =>
      role.company === "Aakar Academy" && role.title === "CEO" && role.description?.startsWith("Leading Aakar Academy as Chief Executive Officer, driving strategic vision")
        ? { ...role, description: "I lead the team at Aakar Academy in Chitwan. My work covers course planning, student outreach and workshops in graphic design, AI and digital skills." }
        : role
    ),
    education: Array.isArray(data?.education) ? data.education : fallbackData.education,
    projects: Array.isArray(data?.projects) ? data.projects : fallbackData.projects,
    achievements: Array.isArray(data?.achievements) ? data.achievements : fallbackData.achievements,
    treks: Array.isArray(data?.treks) ? sanitizeTrekImages(data.treks) : fallbackData.treks,
    isLoading,
    error,
    mutate,
  }
}
