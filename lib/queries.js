import { supabase } from "./supabase"
import { localProjects, fallbackDomainNodes } from "../data/projects"

/**
 * Every function here is read-only (anon key) and resolves to an empty
 * value — never throws — when Supabase isn't configured or a query fails.
 * The one exception is projects and domain nodes: the projects in
 * data/projects.js ship with the site and are merged in (see the bottom
 * of this file), so they show up with or without Supabase.
 */

const PUBLIC_BUCKET = "portfolio-public"

export function publicMediaUrl(path) {
  if (!path || !supabase) return null
  const { data } = supabase.storage.from(PUBLIC_BUCKET).getPublicUrl(path)
  return data?.publicUrl ?? null
}

export async function getProfile() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("published", true)
    .limit(1)
    .maybeSingle()
  if (error) {
    console.error("getProfile", error.message)
    return null
  }
  if (!data) return null
  return { ...data, profile_image_url: publicMediaUrl(data.profile_image_path) }
}

export async function getEducation() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("education")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
  if (error) {
    console.error("getEducation", error.message)
    return []
  }
  return (data ?? []).map((item) => ({ ...item, logo_url: publicMediaUrl(item.logo_path) }))
}

export async function getAchievements() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .eq("published", true)
    .order("sort_order", { ascending: true })
  if (error) {
    console.error("getAchievements", error.message)
    return []
  }
  return data ?? []
}

function hydrateProject(row) {
  return {
    ...row,
    tags: (row.project_tags ?? []).map((pt) => pt.tags).filter(Boolean),
    media: (row.project_media ?? [])
      .sort((a, b) => a.display_order - b.display_order)
      .map((m) => ({ ...m, storage_url: publicMediaUrl(m.storage_path) })),
    reports: (row.reports ?? [])
      .filter((r) => r.published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((r) => ({ ...r, file_url: publicMediaUrl(r.file_path) })),
    thumbnail_url: publicMediaUrl(row.thumbnail_path),
    hero_media_url: publicMediaUrl(row.hero_media_path)
  }
}

const PROJECT_SELECT = `
  *,
  project_tags ( tags ( id, name, slug, type ) ),
  project_media ( * ),
  reports ( * )
`

/**
 * Every 3D model attached to a published project, for the CAD viewer's
 * "from my work" shortcuts. Returns [] rather than throwing when Supabase
 * isn't configured, like every other query here.
 */
export async function getPublishedModels() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("project_media")
    .select("id, storage_path, caption, alt_text, projects!inner ( title, slug, published )")
    .eq("media_type", "model")
    .eq("projects.published", true)
    .order("display_order", { ascending: true })

  if (error) {
    console.error("getPublishedModels", error.message)
    return []
  }

  return (data ?? [])
    .map((row) => ({
      id: row.id,
      title: row.caption || row.projects?.title || "Model",
      slug: row.projects?.slug ?? null,
      url: publicMediaUrl(row.storage_path),
      name: row.storage_path?.split("/").pop() ?? "model"
    }))
    .filter((m) => m.url)
}

async function remotePublishedProjects() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
  if (error) {
    console.error("getPublishedProjects", error.message)
    return []
  }
  return (data ?? []).map(hydrateProject)
}

async function remoteFeaturedProjects() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("published", true)
    .eq("featured", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false })
  if (error) {
    console.error("getFeaturedProjects", error.message)
    return []
  }
  return (data ?? []).map(hydrateProject)
}

async function remoteProjectBySlug(slug) {
  if (!supabase || !slug) return null
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle()
  if (error) {
    console.error("getProjectBySlug", error.message)
    return null
  }
  return data ? hydrateProject(data) : null
}

/** Published projects whose tags intersect the given tag slugs. */
async function remoteProjectsByTagSlugs(tagSlugs) {
  if (!supabase || !tagSlugs?.length) return []
  const { data: matchingProjectIds, error: idError } = await supabase
    .from("project_tags")
    .select("project_id, tags!inner(slug)")
    .in("tags.slug", tagSlugs)
  if (idError) {
    console.error("getProjectsByTagSlugs (ids)", idError.message)
    return []
  }
  const ids = [...new Set((matchingProjectIds ?? []).map((r) => r.project_id))]
  if (!ids.length) return []

  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("published", true)
    .in("id", ids)
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
  if (error) {
    console.error("getProjectsByTagSlugs", error.message)
    return []
  }
  return (data ?? []).map(hydrateProject)
}

function hydrateResume(row) {
  const ext = (row.file_path?.split(".").pop() || "pdf").toLowerCase()
  return {
    ...row,
    tags: (row.resume_tags ?? []).map((rt) => rt.tags).filter(Boolean),
    file_url: publicMediaUrl(row.file_path),
    file_name: `${row.slug || "resume"}.${ext}`,
    is_pdf: ext === "pdf"
  }
}

const RESUME_SELECT = `
  *,
  resume_tags ( tags ( id, name, slug, type ) )
`

export async function getResumes() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("resumes")
    .select(RESUME_SELECT)
    .eq("published", true)
    .order("priority", { ascending: false })
  if (error) {
    console.error("getResumes", error.message)
    return []
  }
  return (data ?? []).map(hydrateResume)
}

/**
 * The resume marked current, or — if none is — the highest-priority,
 * most recent published resume that has a file. Posting a single PDF is
 * enough for the resume page to show it.
 */
export async function getCurrentResume() {
  if (!supabase) return null
  const { data, error } = await supabase
    .from("resumes")
    .select(RESUME_SELECT)
    .eq("published", true)
    .neq("file_path", "")
    .order("is_current", { ascending: false })
    .order("priority", { ascending: false })
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) {
    console.error("getCurrentResume", error.message)
    return null
  }
  return data ? hydrateResume(data) : null
}

export async function getResumeBySlug(slug) {
  if (!supabase || !slug) return null
  const { data, error } = await supabase
    .from("resumes")
    .select(RESUME_SELECT)
    .eq("published", true)
    .eq("slug", slug)
    .maybeSingle()
  if (error) {
    console.error("getResumeBySlug", error.message)
    return null
  }
  return data ? hydrateResume(data) : null
}

/**
 * Best-matching published resume for a set of tag slugs: highest tag
 * overlap, ties broken by priority, then is_current.
 */
export async function getBestMatchingResume(tagSlugs) {
  const resumes = await getResumes()
  if (!resumes.length) return null
  if (!tagSlugs?.length) {
    return resumes.find((r) => r.is_current) ?? resumes[0]
  }

  const wanted = new Set(tagSlugs)
  let best = null
  let bestScore = -1
  for (const resume of resumes) {
    const overlap = resume.tags.filter((t) => wanted.has(t.slug)).length
    const score = overlap * 1000 + resume.priority + (resume.is_current ? 1 : 0)
    if (overlap > 0 && score > bestScore) {
      best = resume
      bestScore = score
    }
  }
  return best ?? resumes.find((r) => r.is_current) ?? resumes[0]
}

export async function getHomepageMedia() {
  if (!supabase) return {}
  const { data, error } = await supabase
    .from("homepage_media")
    .select("*")
    .eq("enabled", true)
    .order("sort_order", { ascending: true })
  if (error) {
    console.error("getHomepageMedia", error.message)
    return {}
  }
  const bySection = {}
  for (const row of data ?? []) {
    bySection[row.section_key] = {
      ...row,
      storage_url: publicMediaUrl(row.storage_path),
      poster_url: publicMediaUrl(row.poster_path),
      mobile_storage_url: publicMediaUrl(row.mobile_storage_path)
    }
  }
  return bySection
}

function hydrateDomainNode(row) {
  return {
    ...row,
    tags: (row.domain_node_tags ?? []).map((dnt) => dnt.tags).filter(Boolean)
  }
}

async function remoteDomainNodes() {
  if (!supabase) return { primary: [], lens: [] }
  const { data, error } = await supabase
    .from("domain_nodes")
    .select("*, domain_node_tags ( tags ( id, name, slug, type ) )")
    .eq("published", true)
    .order("sort_order", { ascending: true })
  if (error) {
    console.error("getDomainNodes", error.message)
    return { primary: [], lens: [] }
  }
  const nodes = (data ?? []).map(hydrateDomainNode)
  return {
    primary: nodes.filter((n) => n.level === "primary"),
    lens: nodes.filter((n) => n.level === "lens")
  }
}

/** Published certificates, featured first, with their picture and PDF resolved. */
export async function getCertificates() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("published", true)
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("issue_date", { ascending: false, nullsFirst: false })
  if (error) {
    console.error("getCertificates", error.message)
    return []
  }
  return (data ?? []).map((c) => ({
    ...c,
    image_url: publicMediaUrl(c.thumbnail_path),
    file_url: publicMediaUrl(c.certificate_file_path)
  }))
}

/* ---------------------------------------------------------------------
 * Local projects (data/projects.js) ship with the site, so they show up
 * even without Supabase. A Supabase project with the same slug wins.
 * ------------------------------------------------------------------- */

function mergeProjects(remote, local) {
  const remoteSlugs = new Set(remote.map((p) => p.slug))
  const merged = [...remote, ...local.filter((p) => !remoteSlugs.has(p.slug))]
  // Stable sort: ties keep Supabase's own order (newest first).
  return merged.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
}

export async function getPublishedProjects() {
  return mergeProjects(await remotePublishedProjects(), localProjects)
}

export async function getFeaturedProjects() {
  return mergeProjects(await remoteFeaturedProjects(), localProjects.filter((p) => p.featured))
}

export async function getProjectBySlug(slug) {
  if (!slug) return null
  return (await remoteProjectBySlug(slug)) ?? localProjects.find((p) => p.slug === slug) ?? null
}

/** Published projects whose tags intersect the given tag slugs. */
export async function getProjectsByTagSlugs(tagSlugs) {
  if (!tagSlugs?.length) return []
  const wanted = new Set(tagSlugs)
  const local = localProjects.filter((p) => p.tags.some((t) => wanted.has(t.slug)))
  return mergeProjects(await remoteProjectsByTagSlugs(tagSlugs), local)
}

/** Career-map domains; falls back to the seeded set when Supabase has none. */
export async function getDomainNodes() {
  const remote = await remoteDomainNodes()
  if (remote.primary.length || remote.lens.length) return remote
  return {
    primary: fallbackDomainNodes.filter((n) => n.level === "primary"),
    lens: fallbackDomainNodes.filter((n) => n.level === "lens")
  }
}
