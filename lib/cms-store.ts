import { neon } from "@neondatabase/serverless"
import fs from "node:fs/promises"
import path from "node:path"
import crypto from "node:crypto"
import {
  defaultPortfolioCollections,
  defaultSiteSettings,
  mergeSiteSettings,
  type BlogPost,
  type ContactMessage,
  type PortfolioAchievement,
  type PortfolioEducation,
  type PortfolioExperience,
  type PortfolioProject,
  type PortfolioSkill,
  type PortfolioTrek,
  type SiteSettings,
} from "@/lib/cms-defaults"

export type CollectionName =
  | "skills"
  | "experience"
  | "education"
  | "projects"
  | "achievements"
  | "treks"

interface LocalCmsDatabase {
  settings: SiteSettings
  about: typeof defaultPortfolioCollections.about
  skills: PortfolioSkill[]
  experience: PortfolioExperience[]
  education: PortfolioEducation[]
  projects: PortfolioProject[]
  achievements: PortfolioAchievement[]
  treks: PortfolioTrek[]
  posts: BlogPost[]
  messages: ContactMessage[]
  adminUsers: { id: number; username: string; password: string }[]
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".data", "cms-db.json")

let pgInitialized = false

export function getStorageMode(): "neon" | "local" {
  return hasDatabaseUrl() ? "neon" : "local"
}

function hasDatabaseUrl(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0)
}

function getSql() {
  return neon(process.env.DATABASE_URL!)
}

async function ensurePostgresSchema() {
  if (pgInitialized || !hasDatabaseUrl()) return
  const sql = getSql()
  try {
    await sql`
      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_about (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL DEFAULT '',
        subtitle TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT,
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_skills (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Trekking & Adventure',
        proficiency INTEGER DEFAULT 80,
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_experience (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        company TEXT NOT NULL,
        location TEXT,
        start_date TEXT,
        end_date TEXT,
        description TEXT,
        is_current BOOLEAN DEFAULT false,
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_education (
        id SERIAL PRIMARY KEY,
        degree TEXT NOT NULL,
        institution TEXT NOT NULL,
        location TEXT,
        start_date TEXT,
        end_date TEXT,
        description TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_projects (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        tech_stack TEXT,
        image_url TEXT,
        live_url TEXT,
        github_url TEXT,
        status TEXT DEFAULT 'Live',
        year TEXT DEFAULT '2025',
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_achievements (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT,
        date_achieved TEXT,
        icon TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS portfolio_treks (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        location TEXT,
        altitude TEXT,
        duration TEXT,
        difficulty TEXT,
        description TEXT,
        image_url TEXT,
        date_completed TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS posts (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        type TEXT NOT NULL CHECK (type IN ('blog', 'travel')),
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        excerpt TEXT,
        content TEXT,
        cover_image TEXT,
        author TEXT DEFAULT 'Om Prakash Paudel Gaurav',
        tags TEXT[] DEFAULT ARRAY[]::TEXT[],
        category TEXT,
        location TEXT,
        altitude TEXT,
        duration TEXT,
        difficulty TEXT,
        meta_title TEXT,
        meta_description TEXT,
        meta_keywords TEXT,
        og_image TEXT,
        is_pinned BOOLEAN DEFAULT false,
        is_published BOOLEAN DEFAULT false,
        view_count INTEGER DEFAULT 0,
        published_at TIMESTAMP WITH TIME ZONE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      )
    `
    await sql`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `
    // Safely add newer columns to pre-existing Neon tables without data loss
    await sql`ALTER TABLE portfolio_projects ADD COLUMN IF NOT EXISTS year TEXT DEFAULT '2025'`
    await sql`ALTER TABLE messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false`
    await sql`ALTER TABLE messages ADD COLUMN IF NOT EXISTS subject TEXT`
    pgInitialized = true
  } catch (err) {
    console.error("Schema bootstrap error:", err)
  }
}

function createInitialLocalDb(): LocalCmsDatabase {
  return {
    settings: structuredClone(defaultSiteSettings),
    about: structuredClone(defaultPortfolioCollections.about),
    skills: structuredClone(defaultPortfolioCollections.skills),
    experience: structuredClone(defaultPortfolioCollections.experience),
    education: structuredClone(defaultPortfolioCollections.education),
    projects: structuredClone(defaultPortfolioCollections.projects),
    achievements: structuredClone(defaultPortfolioCollections.achievements),
    treks: structuredClone(defaultPortfolioCollections.treks),
    posts: [],
    messages: [],
    adminUsers: [
      {
        id: 1,
        username: process.env.ADMIN_USERNAME || "paudelg97",
        password: process.env.ADMIN_PASSWORD || "Hbvsc2000gg#",
      },
    ],
  }
}

async function readLocalDb(): Promise<LocalCmsDatabase> {
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, "utf8")
    const parsed = JSON.parse(raw) as Partial<LocalCmsDatabase>
    const base = createInitialLocalDb()
    return {
      ...base,
      ...parsed,
      settings: mergeSiteSettings(parsed.settings),
    }
  } catch {
    const initial = createInitialLocalDb()
    await writeLocalDb(initial)
    return initial
  }
}

async function writeLocalDb(db: LocalCmsDatabase): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_DB_PATH), { recursive: true })
  await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8")
}

// ==================== AUTH ====================

export async function verifyAdminCredentials(
  username: string,
  password: string,
): Promise<{ ok: boolean; username?: string }> {
  // Always allow env-configured admin credentials if explicitly provided
  if (
    process.env.ADMIN_USERNAME &&
    process.env.ADMIN_PASSWORD &&
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    return { ok: true, username }
  }

  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const users = await sql`
      SELECT id, username FROM admin_users
      WHERE username = ${username} AND password = ${password}
      LIMIT 1
    `
    if (users.length > 0) {
      return { ok: true, username: String(users[0].username) }
    }
    return { ok: false }
  }

  const db = await readLocalDb()
  const matched = db.adminUsers.find(
    (u) => u.username === username && u.password === password,
  )
  return matched ? { ok: true, username: matched.username } : { ok: false }
}

// ==================== SITE SETTINGS ====================

export async function getSiteSettings(): Promise<SiteSettings> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const rows = await sql`SELECT value FROM site_settings WHERE key = 'main' LIMIT 1`
    if (rows.length > 0 && rows[0].value) {
      return mergeSiteSettings(rows[0].value as Partial<SiteSettings>)
    }
    return defaultSiteSettings
  }

  const db = await readLocalDb()
  return mergeSiteSettings(db.settings)
}

export async function saveSiteSettings(nextSettings: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings()
  const merged = mergeSiteSettings({
    ...current,
    ...nextSettings,
    navbar: nextSettings.navbar
      ? { ...current.navbar, ...nextSettings.navbar }
      : current.navbar,
    hero: nextSettings.hero ? { ...current.hero, ...nextSettings.hero } : current.hero,
    ribbon: nextSettings.ribbon ? { ...current.ribbon, ...nextSettings.ribbon } : current.ribbon,
    about: nextSettings.about ? { ...current.about, ...nextSettings.about } : current.about,
    research: nextSettings.research
      ? { ...current.research, ...nextSettings.research }
      : current.research,
    terrain: nextSettings.terrain
      ? { ...current.terrain, ...nextSettings.terrain }
      : current.terrain,
    contact: nextSettings.contact
      ? { ...current.contact, ...nextSettings.contact }
      : current.contact,
    footer: nextSettings.footer ? { ...current.footer, ...nextSettings.footer } : current.footer,
    sections: nextSettings.sections
      ? { ...current.sections, ...nextSettings.sections }
      : current.sections,
  })

  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const jsonVal = JSON.stringify(merged)
    await sql`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES ('main', ${jsonVal}::jsonb, NOW())
      ON CONFLICT (key) DO UPDATE SET value = ${jsonVal}::jsonb, updated_at = NOW()
    `
    return merged
  }

  const db = await readLocalDb()
  db.settings = merged
  // Keep portfolio_about synced with hero/about text for backward compatibility
  db.about = {
    ...db.about,
    title: merged.hero.name,
    subtitle: merged.hero.subtitle,
    description: merged.about.description,
    image_url: merged.hero.portraitUrl,
  }
  await writeLocalDb(db)
  return merged
}

// ==================== PORTFOLIO AGGREGATE ====================

export async function getFullPortfolio() {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const [settings, about, skills, experience, education, projects, achievements, treks] =
      await Promise.all([
        getSiteSettings(),
        sql`SELECT * FROM portfolio_about ORDER BY id LIMIT 1`,
        sql`SELECT * FROM portfolio_skills ORDER BY sort_order, id`,
        sql`SELECT * FROM portfolio_experience ORDER BY sort_order, id`,
        sql`SELECT * FROM portfolio_education ORDER BY sort_order, id`,
        sql`SELECT * FROM portfolio_projects ORDER BY sort_order, id`,
        sql`SELECT * FROM portfolio_achievements ORDER BY sort_order, id`,
        sql`SELECT * FROM portfolio_treks ORDER BY sort_order, id`,
      ])

    return {
      settings,
      about: about[0] || defaultPortfolioCollections.about,
      skills: skills.length ? skills : defaultPortfolioCollections.skills,
      experience: experience.length ? experience : defaultPortfolioCollections.experience,
      education: education.length ? education : defaultPortfolioCollections.education,
      projects: projects.length ? projects : defaultPortfolioCollections.projects,
      achievements: achievements.length ? achievements : defaultPortfolioCollections.achievements,
      treks: treks.length ? treks : defaultPortfolioCollections.treks,
    }
  }

  const db = await readLocalDb()
  return {
    settings: mergeSiteSettings(db.settings),
    about: db.about,
    skills: db.skills,
    experience: db.experience,
    education: db.education,
    projects: db.projects,
    achievements: db.achievements,
    treks: db.treks,
  }
}

// ==================== COLLECTION CRUD ====================

export async function getCollection(table: CollectionName | "about") {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    switch (table) {
      case "about":
        return await sql`SELECT * FROM portfolio_about ORDER BY id`
      case "skills":
        return await sql`SELECT * FROM portfolio_skills ORDER BY sort_order, id`
      case "experience":
        return await sql`SELECT * FROM portfolio_experience ORDER BY sort_order, id`
      case "education":
        return await sql`SELECT * FROM portfolio_education ORDER BY sort_order, id`
      case "projects":
        return await sql`SELECT * FROM portfolio_projects ORDER BY sort_order, id`
      case "achievements":
        return await sql`SELECT * FROM portfolio_achievements ORDER BY sort_order, id`
      case "treks":
        return await sql`SELECT * FROM portfolio_treks ORDER BY sort_order, id`
    }
  }

  const db = await readLocalDb()
  if (table === "about") return [db.about]
  return db[table]
}

export async function createCollectionItem(table: CollectionName | "about", f: Record<string, any>) {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    switch (table) {
      case "about": {
        const res = await sql`
          INSERT INTO portfolio_about (title, subtitle, description, image_url)
          VALUES (${f.title || ""}, ${f.subtitle || ""}, ${f.description || ""}, ${f.image_url || null})
          RETURNING *
        `
        return res[0]
      }
      case "skills": {
        const res = await sql`
          INSERT INTO portfolio_skills (name, category, proficiency, sort_order)
          VALUES (${f.name}, ${f.category || "Trekking & Adventure"}, ${Number(f.proficiency) || 80}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
      case "experience": {
        const res = await sql`
          INSERT INTO portfolio_experience (title, company, location, start_date, end_date, description, is_current, sort_order)
          VALUES (${f.title}, ${f.company}, ${f.location || null}, ${f.start_date || ""}, ${f.end_date || null}, ${f.description || ""}, ${Boolean(f.is_current)}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
      case "education": {
        const res = await sql`
          INSERT INTO portfolio_education (degree, institution, location, start_date, end_date, description, sort_order)
          VALUES (${f.degree}, ${f.institution}, ${f.location || null}, ${f.start_date || ""}, ${f.end_date || null}, ${f.description || null}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
      case "projects": {
        const res = await sql`
          INSERT INTO portfolio_projects (title, description, category, tech_stack, image_url, live_url, github_url, status, year, sort_order)
          VALUES (${f.title}, ${f.description || ""}, ${f.category || "Web App"}, ${f.tech_stack || ""}, ${f.image_url || null}, ${f.live_url || null}, ${f.github_url || null}, ${f.status || "Live"}, ${f.year || "2025"}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
      case "achievements": {
        const res = await sql`
          INSERT INTO portfolio_achievements (title, description, date_achieved, icon, sort_order)
          VALUES (${f.title}, ${f.description || null}, ${f.date_achieved || null}, ${f.icon || null}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
      case "treks": {
        const res = await sql`
          INSERT INTO portfolio_treks (name, location, altitude, duration, difficulty, description, image_url, date_completed, sort_order)
          VALUES (${f.name}, ${f.location || null}, ${f.altitude || null}, ${f.duration || null}, ${f.difficulty || null}, ${f.description || null}, ${f.image_url || null}, ${f.date_completed || null}, ${Number(f.sort_order) || 0})
          RETURNING *
        `
        return res[0]
      }
    }
  }

  const db = await readLocalDb()
  if (table === "about") {
    db.about = { ...db.about, ...f }
    await writeLocalDb(db)
    return db.about
  }
  const list = db[table] as any[]
  const nextId = list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1
  const created = { ...f, id: nextId, sort_order: Number(f.sort_order) || list.length + 1 }
  list.push(created)
  await writeLocalDb(db)
  return created
}

export async function updateCollectionItem(
  table: CollectionName | "about",
  id: number,
  f: Record<string, any>,
) {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    switch (table) {
      case "about": {
        const res = await sql`
          UPDATE portfolio_about
          SET title=${f.title}, subtitle=${f.subtitle}, description=${f.description}, image_url=${f.image_url || null}, updated_at=NOW()
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "skills": {
        const res = await sql`
          UPDATE portfolio_skills
          SET name=${f.name}, category=${f.category}, proficiency=${Number(f.proficiency) || 80}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "experience": {
        const res = await sql`
          UPDATE portfolio_experience
          SET title=${f.title}, company=${f.company}, location=${f.location || null}, start_date=${f.start_date || ""}, end_date=${f.end_date || null}, description=${f.description || ""}, is_current=${Boolean(f.is_current)}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "education": {
        const res = await sql`
          UPDATE portfolio_education
          SET degree=${f.degree}, institution=${f.institution}, location=${f.location || null}, start_date=${f.start_date || ""}, end_date=${f.end_date || null}, description=${f.description || null}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "projects": {
        const res = await sql`
          UPDATE portfolio_projects
          SET title=${f.title}, description=${f.description || ""}, category=${f.category || null}, tech_stack=${f.tech_stack || null}, image_url=${f.image_url || null}, live_url=${f.live_url || null}, github_url=${f.github_url || null}, status=${f.status || "Live"}, year=${f.year || "2025"}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "achievements": {
        const res = await sql`
          UPDATE portfolio_achievements
          SET title=${f.title}, description=${f.description || null}, date_achieved=${f.date_achieved || null}, icon=${f.icon || null}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
      case "treks": {
        const res = await sql`
          UPDATE portfolio_treks
          SET name=${f.name}, location=${f.location || null}, altitude=${f.altitude || null}, duration=${f.duration || null}, difficulty=${f.difficulty || null}, description=${f.description || null}, image_url=${f.image_url || null}, date_completed=${f.date_completed || null}, sort_order=${Number(f.sort_order) || 0}
          WHERE id=${id} RETURNING *
        `
        return res[0]
      }
    }
  }

  const db = await readLocalDb()
  if (table === "about") {
    db.about = { ...db.about, ...f }
    await writeLocalDb(db)
    return db.about
  }
  const list = db[table] as any[]
  const idx = list.findIndex((item) => Number(item.id) === Number(id))
  if (idx === -1) return null
  list[idx] = { ...list[idx], ...f, id: Number(id) }
  await writeLocalDb(db)
  return list[idx]
}

export async function deleteCollectionItem(table: CollectionName, id: number): Promise<boolean> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    switch (table) {
      case "skills":
        await sql`DELETE FROM portfolio_skills WHERE id = ${id}`
        break
      case "experience":
        await sql`DELETE FROM portfolio_experience WHERE id = ${id}`
        break
      case "education":
        await sql`DELETE FROM portfolio_education WHERE id = ${id}`
        break
      case "projects":
        await sql`DELETE FROM portfolio_projects WHERE id = ${id}`
        break
      case "achievements":
        await sql`DELETE FROM portfolio_achievements WHERE id = ${id}`
        break
      case "treks":
        await sql`DELETE FROM portfolio_treks WHERE id = ${id}`
        break
    }
    return true
  }

  const db = await readLocalDb()
  const list = db[table] as any[]
  const next = list.filter((item) => Number(item.id) !== Number(id))
  ;(db as any)[table] = next
  await writeLocalDb(db)
  return true
}

// ==================== BLOG & TRAVEL STORIES ====================

export async function listPosts(filters: {
  includeDrafts?: boolean
  type?: string | null
  pinned?: boolean
  slug?: string | null
  limit?: number
}): Promise<BlogPost[]> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()

    if (filters.slug) {
      const rows = filters.includeDrafts
        ? await sql`SELECT * FROM posts WHERE slug = ${filters.slug} LIMIT 1`
        : await sql`SELECT * FROM posts WHERE slug = ${filters.slug} AND is_published = true LIMIT 1`
      if (rows.length > 0 && !filters.includeDrafts) {
        await sql`UPDATE posts SET view_count = COALESCE(view_count, 0) + 1 WHERE id = ${rows[0].id}`
      }
      return rows as BlogPost[]
    }

    if (filters.includeDrafts) {
      const rows = filters.type
        ? await sql`SELECT * FROM posts WHERE type = ${filters.type} ORDER BY updated_at DESC`
        : await sql`SELECT * FROM posts ORDER BY updated_at DESC`
      return rows as BlogPost[]
    }

    if (filters.pinned && filters.type) {
      const limit = filters.limit || 3
      const rows = await sql`
        SELECT * FROM posts
        WHERE type = ${filters.type} AND is_published = true AND is_pinned = true
        ORDER BY published_at DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `
      return rows as BlogPost[]
    }

    if (filters.pinned) {
      const limit = filters.limit || 4
      const rows = await sql`
        SELECT * FROM posts
        WHERE is_published = true AND is_pinned = true
        ORDER BY published_at DESC NULLS LAST, created_at DESC
        LIMIT ${limit}
      `
      return rows as BlogPost[]
    }

    if (filters.type) {
      const rows = await sql`
        SELECT * FROM posts
        WHERE type = ${filters.type} AND is_published = true
        ORDER BY published_at DESC NULLS LAST, created_at DESC
      `
      return rows as BlogPost[]
    }

    const rows = await sql`
      SELECT * FROM posts
      WHERE is_published = true
      ORDER BY published_at DESC NULLS LAST, created_at DESC
    `
    return rows as BlogPost[]
  }

  const db = await readLocalDb()
  let rows = [...db.posts]

  if (filters.slug) {
    const match = rows.find(
      (p) => p.slug === filters.slug && (filters.includeDrafts || p.is_published),
    )
    if (match && !filters.includeDrafts) {
      match.view_count = (match.view_count || 0) + 1
      await writeLocalDb(db)
    }
    return match ? [match] : []
  }

  if (!filters.includeDrafts) {
    rows = rows.filter((p) => p.is_published)
  }
  if (filters.type) {
    rows = rows.filter((p) => p.type === filters.type)
  }
  if (filters.pinned) {
    rows = rows.filter((p) => p.is_pinned)
  }

  rows.sort((a, b) => {
    const da = new Date(a.published_at || a.updated_at || a.created_at).getTime()
    const dbTime = new Date(b.published_at || b.updated_at || b.created_at).getTime()
    return dbTime - da
  })

  if (filters.limit && filters.limit > 0) {
    rows = rows.slice(0, filters.limit)
  }
  return rows
}

export async function getPostById(id: string, includeDrafts = false): Promise<BlogPost | null> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const rows = await sql`SELECT * FROM posts WHERE id = ${id} LIMIT 1`
    if (rows.length === 0) return null
    const post = rows[0] as BlogPost
    if (!includeDrafts && !post.is_published) return null
    return post
  }

  const db = await readLocalDb()
  const post = db.posts.find((p) => p.id === id)
  if (!post) return null
  if (!includeDrafts && !post.is_published) return null
  return post
}

export async function createPost(body: Partial<BlogPost>): Promise<BlogPost> {
  const now = new Date().toISOString()
  const cleanSlug = (body.slug || body.title || "untitled")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")

  const tagsArray = Array.isArray(body.tags)
    ? body.tags.map((t) => String(t).trim()).filter(Boolean)
    : []
  const isPublished = Boolean(body.is_published)
  const publishedAt = isPublished ? now : null

  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const res = await sql`
      INSERT INTO posts (
        type, title, slug, excerpt, content, cover_image, author, tags,
        category, location, altitude, duration, difficulty,
        meta_title, meta_description, meta_keywords, og_image,
        is_pinned, is_published, published_at
      ) VALUES (
        ${body.type === "travel" ? "travel" : "blog"},
        ${body.title || "Untitled"},
        ${cleanSlug},
        ${body.excerpt || null},
        ${body.content || ""},
        ${body.cover_image || null},
        ${body.author || "Om Prakash Paudel Gaurav"},
        ${tagsArray.length > 0 ? tagsArray : null},
        ${body.category || null},
        ${body.location || null},
        ${body.altitude || null},
        ${body.duration || null},
        ${body.difficulty || null},
        ${body.meta_title || null},
        ${body.meta_description || null},
        ${body.meta_keywords || null},
        ${body.og_image || null},
        ${Boolean(body.is_pinned)},
        ${isPublished},
        ${publishedAt}
      )
      RETURNING *
    `
    return res[0] as BlogPost
  }

  const db = await readLocalDb()
  let uniqueSlug = cleanSlug
  if (db.posts.some((p) => p.slug === uniqueSlug)) {
    uniqueSlug = `${cleanSlug}-${Date.now().toString().slice(-4)}`
  }
  const created: BlogPost = {
    id: crypto.randomUUID(),
    type: body.type === "travel" ? "travel" : "blog",
    title: body.title || "Untitled",
    slug: uniqueSlug,
    excerpt: body.excerpt || "",
    content: body.content || "",
    cover_image: body.cover_image || "",
    author: body.author || "Om Prakash Paudel Gaurav",
    tags: tagsArray,
    category: body.category || "",
    location: body.location || "",
    altitude: body.altitude || "",
    duration: body.duration || "",
    difficulty: body.difficulty || "",
    meta_title: body.meta_title || "",
    meta_description: body.meta_description || "",
    meta_keywords: body.meta_keywords || "",
    og_image: body.og_image || "",
    is_pinned: Boolean(body.is_pinned),
    is_published: isPublished,
    view_count: 0,
    published_at: publishedAt,
    created_at: now,
    updated_at: now,
  }
  db.posts.unshift(created)
  await writeLocalDb(db)
  return created
}

export async function updatePost(id: string, body: Partial<BlogPost>): Promise<BlogPost | null> {
  const existing = await getPostById(id, true)
  if (!existing) return null

  const now = new Date().toISOString()
  const isPublished = body.is_published !== undefined ? Boolean(body.is_published) : existing.is_published
  const publishedAt =
    !existing.is_published && isPublished ? now : existing.published_at || (isPublished ? now : null)

  const tagsArray =
    body.tags !== undefined
      ? Array.isArray(body.tags)
        ? body.tags.map((t) => String(t).trim()).filter(Boolean)
        : []
      : existing.tags || []

  const merged: BlogPost = {
    ...existing,
    type: body.type !== undefined ? (body.type === "travel" ? "travel" : "blog") : existing.type,
    title: body.title !== undefined ? body.title : existing.title,
    slug: body.slug !== undefined ? body.slug : existing.slug,
    excerpt: body.excerpt !== undefined ? body.excerpt : existing.excerpt,
    content: body.content !== undefined ? body.content : existing.content,
    cover_image: body.cover_image !== undefined ? body.cover_image : existing.cover_image,
    author: body.author !== undefined ? body.author : existing.author,
    tags: tagsArray,
    category: body.category !== undefined ? body.category : existing.category,
    location: body.location !== undefined ? body.location : existing.location,
    altitude: body.altitude !== undefined ? body.altitude : existing.altitude,
    duration: body.duration !== undefined ? body.duration : existing.duration,
    difficulty: body.difficulty !== undefined ? body.difficulty : existing.difficulty,
    meta_title: body.meta_title !== undefined ? body.meta_title : existing.meta_title,
    meta_description:
      body.meta_description !== undefined ? body.meta_description : existing.meta_description,
    meta_keywords: body.meta_keywords !== undefined ? body.meta_keywords : existing.meta_keywords,
    og_image: body.og_image !== undefined ? body.og_image : existing.og_image,
    is_pinned: body.is_pinned !== undefined ? Boolean(body.is_pinned) : existing.is_pinned,
    is_published: isPublished,
    published_at: publishedAt,
    updated_at: now,
  }

  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const res = await sql`
      UPDATE posts SET
        type = ${merged.type},
        title = ${merged.title},
        slug = ${merged.slug},
        excerpt = ${merged.excerpt || null},
        content = ${merged.content || ""},
        cover_image = ${merged.cover_image || null},
        author = ${merged.author || "Om Prakash Paudel Gaurav"},
        tags = ${merged.tags.length > 0 ? merged.tags : null},
        category = ${merged.category || null},
        location = ${merged.location || null},
        altitude = ${merged.altitude || null},
        duration = ${merged.duration || null},
        difficulty = ${merged.difficulty || null},
        meta_title = ${merged.meta_title || null},
        meta_description = ${merged.meta_description || null},
        meta_keywords = ${merged.meta_keywords || null},
        og_image = ${merged.og_image || null},
        is_pinned = ${merged.is_pinned},
        is_published = ${merged.is_published},
        published_at = ${merged.published_at},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `
    return (res[0] as BlogPost) || null
  }

  const db = await readLocalDb()
  const idx = db.posts.findIndex((p) => p.id === id)
  if (idx === -1) return null
  db.posts[idx] = merged
  await writeLocalDb(db)
  return merged
}

export async function deletePost(id: string): Promise<boolean> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    await sql`DELETE FROM posts WHERE id = ${id}`
    return true
  }

  const db = await readLocalDb()
  db.posts = db.posts.filter((p) => p.id !== id)
  await writeLocalDb(db)
  return true
}

// ==================== CONTACT MESSAGES ====================

export async function listMessages(): Promise<ContactMessage[]> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const rows = await sql`SELECT * FROM messages ORDER BY created_at DESC`
    return rows as ContactMessage[]
  }
  const db = await readLocalDb()
  return db.messages
}

export async function createMessage(input: {
  name: string
  email: string
  subject?: string
  message: string
}): Promise<ContactMessage> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    const res = await sql`
      INSERT INTO messages (name, email, subject, message)
      VALUES (${input.name}, ${input.email}, ${input.subject || "Website Inquiry"}, ${input.message})
      RETURNING *
    `
    return res[0] as ContactMessage
  }
  const db = await readLocalDb()
  const nextId = db.messages.reduce((m, item) => Math.max(m, item.id), 0) + 1
  const created: ContactMessage = {
    id: nextId,
    name: input.name,
    email: input.email,
    subject: input.subject || "Website Inquiry",
    message: input.message,
    is_read: false,
    created_at: new Date().toISOString(),
  }
  db.messages.unshift(created)
  await writeLocalDb(db)
  return created
}

export async function updateMessageRead(id: number, is_read: boolean): Promise<boolean> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    await sql`UPDATE messages SET is_read = ${is_read} WHERE id = ${id}`
    return true
  }
  const db = await readLocalDb()
  const msg = db.messages.find((m) => m.id === id)
  if (msg) {
    msg.is_read = is_read
    await writeLocalDb(db)
  }
  return true
}

export async function deleteMessage(id: number): Promise<boolean> {
  if (hasDatabaseUrl()) {
    await ensurePostgresSchema()
    const sql = getSql()
    await sql`DELETE FROM messages WHERE id = ${id}`
    return true
  }
  const db = await readLocalDb()
  db.messages = db.messages.filter((m) => m.id !== id)
  await writeLocalDb(db)
  return true
}
