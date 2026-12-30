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

  // Always respect exact Neon DB values edited in /admin with zero silent overrides
  const settings: SiteSettings = mergeSiteSettings(data?.settings)

  return {
    settings,
    about: data?.about || fallbackData.about,
    skills: Array.isArray(data?.skills) ? data.skills : fallbackData.skills,
    experience: Array.isArray(data?.experience) ? data.experience : fallbackData.experience,
    education: Array.isArray(data?.education) ? data.education : fallbackData.education,
    projects: Array.isArray(data?.projects) ? data.projects : fallbackData.projects,
    achievements: Array.isArray(data?.achievements) ? data.achievements : fallbackData.achievements,
    treks: Array.isArray(data?.treks) ? sanitizeTrekImages(data.treks) : fallbackData.treks,
    isLoading,
    error,
    mutate,
  }
}
