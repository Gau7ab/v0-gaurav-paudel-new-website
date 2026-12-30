export interface NavLinkItem {
  id: string
  label: string
  href: string
  group: "primary" | "more"
}

export interface SocialLinkItem {
  id: string
  platform: "facebook" | "instagram" | "linkedin" | "email" | "github" | "twitter" | "website"
  label: string
  href: string
}

export interface SectionMeta {
  visible: boolean
  eyebrow: string
  headingPrefix: string
  headingHighlight: string
  subtitle?: string
}

export interface SiteSettings {
  navbar: {
    logoType: "monogram" | "image"
    logoText: string
    logoImageUrl: string
    brandName: string
    brandAccent: string
    ctaLabel: string
    ctaHref: string
    links: NavLinkItem[]
  }
  hero: {
    badgeText: string
    greeting: string
    name: string
    nickname: string
    subtitle: string
    locationTag: string
    quote: string
    portraitUrl: string
    stampText: string
    primaryCtaLabel: string
    primaryCtaHref: string
    secondaryCtaLabel: string
    secondaryCtaHref: string
    trekPeakLabel: string
    trekSubtext: string
    socialLinks: SocialLinkItem[]
  }
  ribbon: {
    visible: boolean
    speedSeconds: number
    items: string[]
  }
  about: {
    eyebrow: string
    headingPrefix: string
    headingHighlight: string
    description: string
    secondaryParagraph: string
    educationNote: string
    trekkingNote: string
    closingQuote: string
    portraitUrl: string
    resumeButtonLabel: string
    resumeButtonHref: string
    signature: string
  }
  research: {
    visible: boolean
    eyebrow: string
    heading: string
    description: string
    ctaLabel: string
    ctaHref: string
  }
  terrain: {
    heroEnabled: boolean
    heroMode: "satellite" | "topo"
    explorerDefaultMode: "satellite" | "topo"
  }
  contact: {
    eyebrow: string
    headingPrefix: string
    headingHighlight: string
    description: string
    email: string
    phone: string
    location: string
  }
  footer: {
    copyrightName: string
  }
  sections: {
    hero: { visible: boolean }
    experience: SectionMeta & { ctaLabel: string; ctaHref: string }
    about: { visible: boolean }
    projects: SectionMeta
    treks: SectionMeta
    resume: SectionMeta & { ctaLabel: string; ctaHref: string }
    stories: SectionMeta
    contact: { visible: boolean }
  }
}

export interface PortfolioSkill {
  id: number
  name: string
  category: string
  proficiency?: number
  sort_order?: number
}

export interface PortfolioExperience {
  id: number
  title: string
  company: string
  location?: string
  start_date: string
  end_date?: string
  description: string
  is_current?: boolean
  sort_order?: number
}

export interface PortfolioEducation {
  id: number
  degree: string
  institution: string
  location?: string
  start_date: string
  end_date?: string
  description?: string
  sort_order?: number
}

export interface PortfolioProject {
  id: number
  title: string
  description: string
  category: string
  tech_stack: string
  image_url: string
  live_url: string
  github_url?: string
  status?: string
  year?: string
  sort_order?: number
}

export interface PortfolioAchievement {
  id: number
  title: string
  description: string
  date_achieved?: string
  icon?: string
  sort_order?: number
}

export interface PortfolioTrek {
  id: number
  name: string
  location?: string
  altitude: string
  duration?: string
  difficulty?: string
  description: string
  image_url: string
  date_completed?: string
  sort_order?: number
}

export interface BlogPost {
  id: string
  type: "blog" | "travel"
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image: string
  author: string
  tags: string[]
  category: string
  location: string
  altitude: string
  duration: string
  difficulty: string
  meta_title: string
  meta_description: string
  meta_keywords: string
  og_image: string
  is_pinned: boolean
  is_published: boolean
  view_count: number
  published_at: string | null
  created_at: string
  updated_at: string
}

export interface ContactMessage {
  id: number
  name: string
  email: string
  subject: string
  message: string
  is_read: boolean
  created_at: string
}

export const defaultSiteSettings: SiteSettings = {
  navbar: {
    logoType: "monogram",
    logoText: "G",
    logoImageUrl: "",
    brandName: "Gaurav",
    brandAccent: ".",
    ctaLabel: "Let's Talk",
    ctaHref: "/#contact",
    links: [
      { id: "home", label: "Home", href: "/", group: "primary" },
      { id: "experience", label: "Work", href: "/#experience", group: "primary" },
      { id: "about", label: "About", href: "/#about", group: "primary" },
      { id: "projects", label: "Projects", href: "/#projects", group: "primary" },
      { id: "portfolio", label: "Treks", href: "/#portfolio", group: "primary" },
      { id: "blog", label: "Notes", href: "/blog", group: "primary" },
      { id: "travel", label: "Travel Log", href: "/travel", group: "more" },
      { id: "resume", label: "Resume", href: "/resume", group: "more" },
      { id: "personality-test", label: "Personality Test", href: "/personality-test", group: "more" },
      { id: "tools", label: "Tools", href: "/tools", group: "more" },
      { id: "games", label: "Games", href: "/games", group: "more" },
    ],
  },
  hero: {
    badgeText: "MBA Scholar · Himalayan Trekker",
    greeting: "I'm",
    name: "Om Prakash Paudel",
    nickname: "Gaurav",
    subtitle: "MBA Scholar & Himalayan Trekker Exploring Nepal's Mountains",
    locationTag: "Gaurav, Chitwan",
    quote:
      "MBA student in Chitwan, CEO at Aakar Academy, and happiest somewhere on a quiet trail above 4,000 meters.",
    portraitUrl: "/images/gaurav-portrait.png",
    stampText: "LET'S TALK • NEPAL • LET'S TALK • NEPAL • ",
    primaryCtaLabel: "Portfolio",
    primaryCtaHref: "#portfolio",
    secondaryCtaLabel: "Say Hello",
    secondaryCtaHref: "#contact",
    trekPeakLabel: "4,919m high",
    trekSubtext: "Annapurna, Mardi, Tilicho & more",
    socialLinks: [
      { id: "fb", platform: "facebook", label: "Facebook", href: "https://www.facebook.com/Gaurab0" },
      { id: "ig", platform: "instagram", label: "Instagram", href: "https://www.instagram.com/gaurab__as_a" },
      { id: "li", platform: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/gau7ab/" },
      { id: "em", platform: "email", label: "Email", href: "mailto:paudelg97@gmail.com" },
    ],
  },
  ribbon: {
    visible: true,
    speedSeconds: 24,
    items: [
      "Aakar Academy",
      "MBA Scholar",
      "Annapurna Base Camp",
      "Tilicho Lake",
      "Mardi Himal",
      "Team Leadership",
      "Chitwan, Nepal",
      "Himalayan Treks",
    ],
  },
  about: {
    eyebrow: "About Me",
    headingPrefix: "Who is",
    headingHighlight: "Om Prakash Paudel?",
    description:
      "I'm Om Prakash Paudel, a student with a strong academic background in management and a deep personal passion for the mountains. While pursuing my MBA education, trekking has become the space where I test my mindset, discipline, and leadership across Nepal's Himalayan region.",
    secondaryParagraph:
      "Studying management and organizational behavior taught me how teams think. The mountains taught me how people move — how they push limits, stay calm under pressure, and grow through discomfort.",
    educationNote: "Education gives me clarity, structure, and strategy.",
    trekkingNote: "Trekking gives me resilience, confidence, and lessons no classroom teaches.",
    closingQuote:
      "I trek to understand myself better — and to inspire others to step outside their comfort zone.",
    portraitUrl: "/images/gaurav-portrait.png",
    resumeButtonLabel: "View Resume",
    resumeButtonHref: "/resume",
    signature: "Om Gaurav",
  },
  research: {
    visible: true,
    eyebrow: "Research interests",
    heading: "How are IT students in Chitwan using AI?",
    description:
      "I'm interested in how students in Bharatpur and Narayangarh use AI to learn programming, how they check the answers they get, and which skills they want to develop next.",
    ctaLabel: "Discuss this research",
    ctaHref: "mailto:paudelg97@gmail.com",
  },
  terrain: {
    heroEnabled: true,
    heroMode: "satellite",
    explorerDefaultMode: "satellite",
  },
  contact: {
    eyebrow: "Contact",
    headingPrefix: "Let's",
    headingHighlight: "talk",
    description:
      "Whether it's about education, a collaboration, or trekking routes in Nepal, my inbox is always open.",
    email: "paudelg97@gmail.com",
    phone: "+977 9845952270",
    location: "Chitwan, Nepal",
  },
  footer: {
    copyrightName: "Om Prakash Paudel",
  },
  sections: {
    hero: { visible: true },
    experience: {
      visible: true,
      eyebrow: "Experience",
      headingPrefix: "Where I",
      headingHighlight: "Work & Lead",
      ctaLabel: "View Resume",
      ctaHref: "#resume",
    },
    about: { visible: true },
    projects: {
      visible: true,
      eyebrow: "Selected Work",
      headingPrefix: "Projects &",
      headingHighlight: "Experiments",
      subtitle: "Web platforms, assessment tools, and side builds I've shipped along the way.",
    },
    treks: {
      visible: true,
      eyebrow: "On the Trail",
      headingPrefix: "Trekking",
      headingHighlight: "Portfolio",
      subtitle: "Places walked across Nepal. Click any photo for the elevation and notes.",
    },
    resume: {
      visible: true,
      eyebrow: "Background",
      headingPrefix: "Education &",
      headingHighlight: "Skills",
      ctaLabel: "Open full resume",
      ctaHref: "/resume",
    },
    stories: {
      visible: true,
      eyebrow: "Journal",
      headingPrefix: "Latest",
      headingHighlight: "Stories",
      subtitle: "Notes on leadership, technology, and trails across Nepal.",
    },
    contact: { visible: true },
  },
}

export const defaultPortfolioCollections = {
  about: {
    id: 1,
    title: "Om Prakash Paudel",
    subtitle: "MBA Scholar & Himalayan Trekker Exploring Nepal's Mountains",
    description: defaultSiteSettings.about.description,
    image_url: "/images/gaurav-portrait.png",
  },
  skills: [
    { id: 1, name: "Navigation & Route Planning", category: "Trekking & Adventure", proficiency: 90, sort_order: 1 },
    { id: 2, name: "High Altitude Trekking", category: "Trekking & Adventure", proficiency: 92, sort_order: 2 },
    { id: 3, name: "Wilderness Survival", category: "Trekking & Adventure", proficiency: 85, sort_order: 3 },
    { id: 4, name: "Photography", category: "Trekking & Adventure", proficiency: 82, sort_order: 4 },
    { id: 5, name: "Team Leadership", category: "Leadership & Teamwork", proficiency: 90, sort_order: 5 },
    { id: 6, name: "Decision Making", category: "Leadership & Teamwork", proficiency: 88, sort_order: 6 },
    { id: 7, name: "Group Coordination", category: "Leadership & Teamwork", proficiency: 88, sort_order: 7 },
    { id: 8, name: "Crisis Management", category: "Leadership & Teamwork", proficiency: 84, sort_order: 8 },
    { id: 9, name: "Business Administration", category: "Management & Academic", proficiency: 90, sort_order: 9 },
    { id: 10, name: "Organizational Behavior", category: "Management & Academic", proficiency: 88, sort_order: 10 },
    { id: 11, name: "Strategic Planning", category: "Management & Academic", proficiency: 86, sort_order: 11 },
    { id: 12, name: "Project Management", category: "Management & Academic", proficiency: 85, sort_order: 12 },
    { id: 13, name: "Digital Literacy", category: "Digital & Personal Growth", proficiency: 90, sort_order: 13 },
    { id: 14, name: "Social Media", category: "Digital & Personal Growth", proficiency: 84, sort_order: 14 },
    { id: 15, name: "Adaptability", category: "Digital & Personal Growth", proficiency: 92, sort_order: 15 },
    { id: 16, name: "Cultural Awareness", category: "Digital & Personal Growth", proficiency: 90, sort_order: 16 },
  ] as PortfolioSkill[],
  experience: [
    {
      id: 1,
      title: "CEO",
      company: "Aakar Academy",
      start_date: "Nov 2025",
      end_date: "",
      is_current: true,
      location: "Chitwan, Nepal",
      description:
        "Leading Aakar Academy as Chief Executive Officer, driving strategic vision and operational excellence.",
      sort_order: 1,
    },
    {
      id: 2,
      title: "Head of SARAL",
      company: "Bitflux Technologies Pvt. Ltd.",
      start_date: "Oct 2024",
      end_date: "Sep 2025",
      is_current: false,
      location: "Chitwan, Nepal",
      description:
        "Led the development and implementation of SARAL, an innovative restaurant management system.",
      sort_order: 2,
    },
    {
      id: 3,
      title: "Business Development Officer",
      company: "Bitflux Technologies Pvt. Ltd.",
      start_date: "Aug 2024",
      end_date: "Sep 2025",
      is_current: false,
      location: "Chitwan, Nepal",
      description:
        "Spearheaded business development initiatives to expand the company's market presence.",
      sort_order: 3,
    },
    {
      id: 4,
      title: "Banking Intern",
      company: "Muktinath Bikas Bank Limited",
      start_date: "May 2024",
      end_date: "Jul 2024",
      is_current: false,
      location: "Nepal",
      description:
        "Gained comprehensive exposure to banking operations including customer service, account management, and financial analysis.",
      sort_order: 4,
    },
    {
      id: 5,
      title: "Team Leader & Trek Organizer",
      company: "Himalayan Expeditions & Youth Initiatives",
      start_date: "2021",
      end_date: "",
      is_current: true,
      location: "Nepal",
      description:
        "Led multiple Himalayan trekking groups on routes, safety, and pacing while helping organize local youth and environmental initiatives back home.",
      sort_order: 5,
    },
  ] as PortfolioExperience[],
  education: [
    {
      id: 1,
      degree: "Master in Business Administration (MBA)",
      institution: "Boston International College",
      location: "Bharatpur-10, Nepal",
      start_date: "2024",
      end_date: "Present",
      description: "",
      sort_order: 1,
    },
    {
      id: 2,
      degree: "Bachelor in Business Administration (BBA)",
      institution: "Saptagandaki Multiple Campus",
      location: "Bharatpur-10, Chitwan",
      start_date: "2019",
      end_date: "2024",
      description: "",
      sort_order: 2,
    },
    {
      id: 3,
      degree: "Secondary Level (+2) in Management",
      institution: "Eden Garden English Secondary School",
      location: "Bharatpur-10, Chitwan",
      start_date: "2016",
      end_date: "2018",
      description: "",
      sort_order: 3,
    },
    {
      id: 4,
      degree: "SLC",
      institution: "Madi Secondary School",
      location: "Madi-03, Chitwan",
      start_date: "SLC",
      end_date: "",
      description: "",
      sort_order: 4,
    },
  ] as PortfolioEducation[],
  projects: [
    {
      id: 1,
      title: "Glabs - Strategic Intelligence Platform",
      description:
        "A professional consulting platform delivering strategic intelligence tools and career intelligence tests. Built with modern design principles and consulting-grade business frameworks.",
      category: "Assessment Website",
      tech_stack: "Next.js, React, Tailwind CSS, TypeScript",
      image_url: "/images/screenshot-202026-01-08-20120110.png",
      live_url: "https://omprakashpaudelgaurav.com.np",
      github_url: "",
      status: "Live",
      year: "2025",
      sort_order: 1,
    },
    {
      id: 2,
      title: "Aakar Academy Website",
      description:
        "A comprehensive educational platform featuring course catalogs, student enrollment, progress tracking, and instructor dashboards.",
      category: "Institutes Website",
      tech_stack: "Next.js, React, Tailwind CSS, PostgreSQL",
      image_url: "/images/screenshot-202026-01-08-20120115.png",
      live_url: "https://v0-aakar-academy-website-ashen.vercel.app/",
      github_url: "",
      status: "Live",
      year: "2024",
      sort_order: 2,
    },
    {
      id: 3,
      title: "Personal Portfolio Website",
      description:
        "An interactive portfolio showcasing trekking expeditions, academic achievements, and professional experience with a full custom CMS.",
      category: "Personal Portfolio",
      tech_stack: "Next.js, Tailwind CSS, Neon DB, TypeScript",
      image_url: "/images/personal-portfolio-hero.jpeg",
      live_url: "https://omgaurav.com.np",
      github_url: "",
      status: "Live",
      year: "2024",
      sort_order: 3,
    },
  ] as PortfolioProject[],
  achievements: [
    {
      id: 1,
      title: "7 Major Treks Completed",
      description:
        "Successfully completed treks to iconic destinations across Nepal's Himalayan region.",
      date_achieved: "",
      icon: "Mountain",
      sort_order: 1,
    },
    {
      id: 2,
      title: "Academic Excellence",
      description:
        "Maintaining strong academic performance while pursuing passion for adventure and exploration.",
      date_achieved: "",
      icon: "Award",
      sort_order: 2,
    },
    {
      id: 3,
      title: "Youth Leadership",
      description:
        "Recognized for leadership in organizing community events and youth programs.",
      date_achieved: "",
      icon: "Star",
      sort_order: 3,
    },
    {
      id: 4,
      title: "Cultural Ambassador",
      description:
        "Promoting Nepali culture and natural heritage through trekking experiences and storytelling.",
      date_achieved: "",
      icon: "Sparkles",
      sort_order: 4,
    },
  ] as PortfolioAchievement[],
  treks: [
    {
      id: 1,
      name: "Annapurna Base Camp",
      image_url: "/images/abc4.jpeg",
      description: "Gateway to the Annapurna Sanctuary",
      altitude: "4,130m",
      location: "Annapurna, Nepal",
      difficulty: "Moderate",
      duration: "10 days",
      date_completed: "",
      sort_order: 1,
    },
    {
      id: 2,
      name: "Annapurna North Basecamp",
      image_url: "/images/annapurna-20north-20basecamp.jpg",
      description: "Remote and less-explored route to the north face",
      altitude: "4,190m",
      location: "Myagdi, Nepal",
      difficulty: "Difficult",
      duration: "12 days",
      date_completed: "",
      sort_order: 2,
    },
    {
      id: 3,
      name: "Mardi Himal",
      image_url: "/images/mardi-himal2.jpeg",
      description: "Scenic alternative to ABC with dramatic views",
      altitude: "4,500m",
      location: "Kaski, Nepal",
      difficulty: "Moderate",
      duration: "7 days",
      date_completed: "",
      sort_order: 3,
    },
    {
      id: 4,
      name: "Gosainkunda",
      image_url: "/images/gosainkunda.jpeg",
      description: "Sacred lake at high altitude",
      altitude: "4,380m",
      location: "Rasuwa, Nepal",
      difficulty: "Moderate",
      duration: "7 days",
      date_completed: "",
      sort_order: 4,
    },
    {
      id: 5,
      name: "Poon Hill",
      image_url: "/images/poon-hill.jpeg",
      description: "Classic sunrise viewpoint",
      altitude: "3,210m",
      location: "Myagdi, Nepal",
      difficulty: "Easy",
      duration: "4 days",
      date_completed: "",
      sort_order: 5,
    },
    {
      id: 6,
      name: "Tilicho Lake",
      image_url: "/images/tilicho.jpeg",
      description: "One of the highest lakes in the world",
      altitude: "4,919m",
      location: "Manang, Nepal",
      difficulty: "Difficult",
      duration: "14 days",
      date_completed: "",
      sort_order: 6,
    },
    {
      id: 7,
      name: "Khumai Danda",
      image_url: "/images/khumai-danda.jpeg",
      description: "Panoramic viewpoint in Kaski",
      altitude: "3,245m",
      location: "Kaski, Nepal",
      difficulty: "Easy",
      duration: "3 days",
      date_completed: "",
      sort_order: 7,
    },
  ] as PortfolioTrek[],
}

export function mergeSiteSettings(partial?: Partial<SiteSettings> | null): SiteSettings {
  if (!partial) return defaultSiteSettings
  return {
    navbar: {
      ...defaultSiteSettings.navbar,
      ...(partial.navbar || {}),
      links:
        Array.isArray(partial.navbar?.links) && partial.navbar.links.length > 0
          ? partial.navbar.links
          : defaultSiteSettings.navbar.links,
    },
    hero: {
      ...defaultSiteSettings.hero,
      ...(partial.hero || {}),
      socialLinks:
        Array.isArray(partial.hero?.socialLinks) && partial.hero.socialLinks.length > 0
          ? partial.hero.socialLinks
          : defaultSiteSettings.hero.socialLinks,
    },
    ribbon: {
      ...defaultSiteSettings.ribbon,
      ...(partial.ribbon || {}),
      items:
        Array.isArray(partial.ribbon?.items) && partial.ribbon.items.length > 0
          ? partial.ribbon.items
          : defaultSiteSettings.ribbon.items,
    },
    about: {
      ...defaultSiteSettings.about,
      ...(partial.about || {}),
    },
    research: {
      ...defaultSiteSettings.research,
      ...(partial.research || {}),
    },
    terrain: {
      ...defaultSiteSettings.terrain,
      ...(partial.terrain || {}),
    },
    contact: {
      ...defaultSiteSettings.contact,
      ...(partial.contact || {}),
    },
    footer: {
      ...defaultSiteSettings.footer,
      ...(partial.footer || {}),
    },
    sections: {
      hero: { ...defaultSiteSettings.sections.hero, ...(partial.sections?.hero || {}) },
      experience: { ...defaultSiteSettings.sections.experience, ...(partial.sections?.experience || {}) },
      about: { ...defaultSiteSettings.sections.about, ...(partial.sections?.about || {}) },
      projects: { ...defaultSiteSettings.sections.projects, ...(partial.sections?.projects || {}) },
      treks: { ...defaultSiteSettings.sections.treks, ...(partial.sections?.treks || {}) },
      resume: { ...defaultSiteSettings.sections.resume, ...(partial.sections?.resume || {}) },
      stories: { ...defaultSiteSettings.sections.stories, ...(partial.sections?.stories || {}) },
      contact: { ...defaultSiteSettings.sections.contact, ...(partial.sections?.contact || {}) },
    },
  }
}
