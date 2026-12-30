"use client"

import type React from "react"

import Link from "next/link"
import { Moon, Sun, Menu, X, ChevronDown } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState, useRef } from "react"
import { usePathname } from "next/navigation"
import { usePortfolioData } from "@/hooks/use-portfolio-data"

export function Navigation() {
  const { theme, setTheme } = useTheme()
  const { settings } = usePortfolioData()
  const [activeSection, setActiveSection] = useState("home")
  const [mounted, setMounted] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMoreOpen, setIsMoreOpen] = useState(false)
  const moreRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setMounted(true)

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setIsScrolled(currentScrollY > 16)

      if (pathname === "/") {
        const sections = ["home", "experience", "projects", "research", "about", "portfolio", "resume", "contact"]
        const scrollPosition = currentScrollY + 140

        for (const section of sections) {
          const element = document.getElementById(section)
          if (element) {
            const { offsetTop, offsetHeight } = element
            if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
              setActiveSection(section)
              break
            }
          }
        }
      }
    }

    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setIsMoreOpen(false)
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      window.removeEventListener("scroll", handleScroll)
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [pathname])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsMobileMenuOpen(false)
        setIsMoreOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  // Hide public navigation on /admin and /login screens
  if (pathname?.startsWith("/admin") || pathname === "/login") {
    return null
  }

  const navConfig = settings.navbar
  const primaryLinks = navConfig.links.filter((l) => l.group === "primary")
  const moreLinks = navConfig.links.filter((l) => l.group === "more")
  if (!navConfig.links.some(link => link.href === "/#research"))
    moreLinks.unshift({ id: "research", label: "Research", href: "/#research", group: "more" })
  const allMobileLinks = [...primaryLinks, ...moreLinks]

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setIsMobileMenuOpen(false)
    setIsMoreOpen(false)

    if (href === "/" && pathname === "/") {
      e.preventDefault()
      window.scrollTo({ top: 0, behavior: "smooth" })
      setActiveSection("home")
      return
    }

    if (href.startsWith("/#") && pathname === "/") {
      e.preventDefault()
      const targetId = href.replace("/#", "")
      const element = document.getElementById(targetId)
      if (element) {
        window.scrollTo({
          top: element.offsetTop - 92,
          behavior: "smooth",
        })
      }
    }
  }

  const isLinkActive = (link: { href: string; id: string }) => {
    if (pathname === "/") {
      return activeSection === link.id
    }
    return pathname === link.href || (link.href !== "/" && pathname?.startsWith(`${link.href}/`))
  }

  const isMoreActive = moreLinks.some((link) => isLinkActive(link))

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  if (!mounted) {
    return <div className="h-20" />
  }

  return (
    <>
      <nav
        id="navigation"
        data-navigation
        role="navigation"
        aria-label="Main navigation"
        className="fixed top-4 left-0 right-0 z-50 transition-all duration-300"
      >
        <div className="container mx-auto max-w-5xl px-4">
          <div
            className={`
              rounded-full px-2.5 py-2
              bg-card/90 dark:bg-[#07111d]/90 backdrop-blur-md
              border border-border dark:border-white/12
              flex items-center justify-between gap-4 transition-all duration-300
              ${isScrolled ? "shadow-lg dark:shadow-black/40" : "shadow-sm"}
            `}
          >
            {/* Left: Dynamic Logo (Monogram or Custom Uploaded Image) + Brand Name */}
            <Link
              href="/"
              onClick={(e) => handleClick(e, "/")}
              className="flex items-center gap-2.5 pl-1 pr-2 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              aria-label="Go to homepage"
            >
              {navConfig.logoType === "image" && navConfig.logoImageUrl ? (
                <img
                  src={navConfig.logoImageUrl}
                  alt={navConfig.brandName || "Logo"}
                  className="h-8 w-8 rounded-full object-cover border border-border"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground font-display text-sm font-bold">
                  {navConfig.logoText || "G"}
                </span>
              )}
              <span className="font-display text-sm sm:text-base font-semibold tracking-tight text-foreground">
                {navConfig.brandName}
                <span className="text-primary">{navConfig.brandAccent}</span>
              </span>
            </Link>

            {/* Center: Dynamic Nav Links */}
            <div className="hidden lg:flex items-center gap-1">
              {primaryLinks.map((link) => {
                const active = isLinkActive(link)
                return (
                  <Link
                    key={link.id}
                    href={link.href}
                    onClick={(e) => handleClick(e, link.href)}
                    className={`
                      px-3.5 py-1.5 text-sm transition-colors rounded-full
                      ${
                        active
                          ? "text-primary font-semibold bg-primary/10"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                    aria-current={active ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                )
              })}

              {moreLinks.length > 0 && (
                <div ref={moreRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setIsMoreOpen((prev) => !prev)}
                    className={`
                      inline-flex items-center gap-1 px-3 py-1.5 text-sm transition-colors rounded-full cursor-pointer
                      ${
                        isMoreActive || isMoreOpen
                          ? "text-primary font-semibold bg-primary/10"
                          : "text-muted-foreground hover:text-foreground"
                      }
                    `}
                    aria-expanded={isMoreOpen}
                    aria-haspopup="menu"
                  >
                    More
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isMoreOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isMoreOpen && (
                    <div
                      role="menu"
                      className="absolute right-0 mt-3 w-44 rounded-2xl bg-card dark:bg-[#07111d] border border-border dark:border-white/12 shadow-xl p-1.5"
                    >
                      {moreLinks.map((link) => {
                        const active = isLinkActive(link)
                        return (
                          <Link
                            key={link.id}
                            href={link.href}
                            role="menuitem"
                            onClick={(e) => handleClick(e, link.href)}
                            className={`
                              block px-3.5 py-2 rounded-xl text-sm transition-colors
                              ${
                                active
                                  ? "bg-primary/15 text-primary font-medium"
                                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                              }
                            `}
                          >
                            {link.label}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Theme Toggle Circle + Dynamic CTA Pill */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-theme-toggle
                onClick={toggleTheme}
                aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/60 dark:bg-white/5 text-foreground hover:border-primary/60 hover:text-primary transition-colors cursor-pointer"
              >
                <Sun className="h-3.5 w-3.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-3.5 w-3.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </button>

              {navConfig.ctaLabel && (
                <Link
                  href={navConfig.ctaHref || "/#contact"}
                  onClick={(e) => handleClick(e, navConfig.ctaHref || "/#contact")}
                  className="hidden sm:inline-flex items-center justify-center rounded-full bg-foreground text-background hover:bg-primary hover:text-primary-foreground px-4 py-1.5 text-sm font-medium transition-colors"
                >
                  {navConfig.ctaLabel}
                </Link>
              )}

              <button
                type="button"
                data-hamburger
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={isMobileMenuOpen}
                aria-controls="mobile-menu"
                className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted/60 dark:bg-white/5 text-foreground hover:text-primary transition-colors"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Dropdown */}
      {isMobileMenuOpen && (
        <div
          id="mobile-menu"
          role="menu"
          aria-orientation="vertical"
          className="fixed top-20 left-4 right-4 lg:hidden z-40 rounded-2xl bg-card dark:bg-[#07111d] border border-border dark:border-white/12 shadow-xl p-3"
        >
          <div className="grid grid-cols-2 gap-1">
            {allMobileLinks.map((link) => {
              const active = isLinkActive(link)
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  role="menuitem"
                  onClick={(e) => handleClick(e, link.href)}
                  className={`
                    px-3 py-2 rounded-xl text-sm transition-colors
                    ${
                      active
                        ? "bg-primary text-primary-foreground font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    }
                  `}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>
        </div>
      )}

      <div className="h-20" />
    </>
  )
}
