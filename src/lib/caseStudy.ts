import { marked } from 'marked'
import { projectSlug } from './parse'
import { renderStatements } from './statement'
import { renderIterations, type Media } from './iterations'

// A case study is a folder in a section of the control center (control center/work/01_kiosk), holding its
// write-up as a Markdown file (see "control center/_case study template.md" for the format), the picture or clip
// for its tile, and a media/ folder for everything the write-up shows. The slug — and so the URL — comes from the
// folder name, not the file name. A write-up whose name starts with "_" is a draft: it isn't built, and its tile
// says "soon". This module turns the Markdown into rendered HTML plus a left-nav table of contents (one entry per
// "##" section), so CaseStudy.tsx just has to display it.
const mdFiles = import.meta.glob(['../../control center/*/*/*.md', '!../../control center/*/*/_*.md', '!../../control center/*/_*/**', '!../../control center/_*/**', '!../../control center/about box/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

// [IMAGE: name] / [VIDEO: name | caption] tags reference files in the case study's own media folder. Images and
// videos get their own globs (only images go through vite-imagetools' resize/webp pipeline).
const imgFiles = import.meta.glob(['../../control center/*/*/media/**/*.{png,PNG,jpg,JPG,jpeg,JPEG,webp,avif,gif,GIF}', '!../../control center/about box/**'], {
  query: { w: 2000, format: 'webp', quality: 84 },
  import: 'default',
  eager: true,
}) as Record<string, string>
const vidFiles = import.meta.glob(['../../control center/*/*/media/**/*.{mp4,MP4,webm,WEBM,mov,MOV}', '!../../control center/about box/**'], { query: '?url', import: 'default', eager: true }) as Record<string, string>

const base = (path: string) => path.split('/').pop()!
const stem = (name: string) => name.replace(/\.[^.]+$/, '')

/** The case study folder a file sits in, e.g. ".../control center/work/01_kiosk/media/x.png" -> "01_kiosk". */
const folderOf = (path: string) => path.split('/control center/')[1]!.split('/')[1]

/**
 * { slug -> { "name.ext" | "name" | "sub/name.ext" -> url } }, so a tag can reference a file with or without
 * its extension, and reach into a subfolder of media/ if the project keeps its images grouped.
 */
function indexBySlug(files: Record<string, string>) {
  const bySlug = new Map<string, Map<string, string>>()
  for (const [path, url] of Object.entries(files)) {
    const slug = projectSlug(folderOf(path))
    const rel = path.split('/media/')[1]!
    const file = base(rel)
    const m = bySlug.get(slug) ?? bySlug.set(slug, new Map()).get(slug)!
    m.set(rel.toLowerCase(), url)
    m.set(stem(rel).toLowerCase(), url)
    m.set(file.toLowerCase(), url)
    m.set(stem(file).toLowerCase(), url)
  }
  return bySlug
}
const imagesBySlug = indexBySlug(imgFiles)
const videosBySlug = indexBySlug(vidFiles)

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeAttr = (s: string) => escapeHtml(s).replace(/"/g, '&quot;')

/** Frontmatter is flat "key: value" lines between a leading pair of "---" lines, the same spirit as the control center's file names. */
function splitFrontmatter(raw: string): { meta: Record<string, string>; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/)
  if (!m) return { meta: {}, body: raw }
  const meta: Record<string, string> = {}
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^\s*([A-Za-z][\w -]*)\s*:\s*(.*)$/)
    if (kv) meta[kv[1].trim().toLowerCase()] = kv[2].trim()
  }
  return { meta, body: raw.slice(m[0].length) }
}

// A block-level "[IMAGE: name]" / "[VIDEO: name | caption]" / "[QUOTE: text]" tag, alone on its own line.
const TAG_RE = /^\[(IMAGE|VIDEO):\s*([^|\]]+?)\s*(?:\|\s*(.+?))?\s*\]$/gim
const QUOTE_RE = /^\[QUOTE:\s*(.+?)\s*\]$/gim
// "[BREAK: text]" — a full-height breathing-room interlude between sections (e.g. after the summary). Unlike
// a "##" heading it doesn't go in the left index, so it stays a moment rather than a place in the contents.
const BREAK_RE = /^\[BREAK:\s*(.+?)\s*\]$/gim

// What an [IMAGE:]/[VIDEO:] tag can also say, each after a "|", the way tile file names say it:
//   Edge-[20, 8]      the grey margin round it, in % of the column's width: left and right, then top and bottom
//                     (videos have one anyway; "Edge-[0, 0]" fills the column. A picture only gets the grey if asked)
//   Ratio-[9:16]      shows it in that shape, trimming evenly whatever doesn't fit (black bars in a recording, say)
//   Radius-[40]       how round its corners are, in px
// Anything else after a "|" is the caption.
const OPTION_RE = /^(edge|ratio|radius)\s*[-:]\s*\[([^\]]*)\]$/i

function figureParts(rest = '') {
  const options: Partial<Record<'edge' | 'ratio' | 'radius', number[]>> = {}
  const words = rest.split('|').filter((part) => {
    const m = part.trim().match(OPTION_RE)
    const nums = m?.[2].match(/\d+(\.\d+)?/g)?.map(Number)
    if (!m || !nums) return true
    options[m[1].toLowerCase() as keyof typeof options] = nums
    return false
  })
  return { ...options, caption: words.join('|').trim() }
}

function figure(slug: string, kind: 'IMAGE' | 'VIDEO', name: string, rest?: string) {
  const key = name.trim().toLowerCase()
  const primary = kind === 'IMAGE' ? imagesBySlug : videosBySlug
  const fallback = kind === 'IMAGE' ? videosBySlug : imagesBySlug
  const src = primary.get(slug)?.get(key) ?? fallback.get(slug)?.get(key)
  const { caption: cap, edge, ratio, radius } = figureParts(rest)
  const figcaption = cap ? `<figcaption>${escapeHtml(cap)}</figcaption>` : ''
  if (!src) {
    console.warn(`[${slug}] ${kind.toLowerCase()} "${name}" not found in that case study's media folder`)
    // The dashed "missing" box is a note to self while writing; visitors never see it.
    if (!import.meta.env.DEV) return ''
    return `<figure class="cs-figure cs-figure--missing"><div class="cs-figure__missing">missing ${kind.toLowerCase()}: ${escapeHtml(name.trim())}</div>${figcaption}</figure>`
  }
  const shape = [ratio?.[1] && `aspect-ratio:${ratio[0]}/${ratio[1]};object-fit:cover`, radius && `border-radius:${radius[0]}px`].filter(Boolean).join(';')
  const style = shape ? ` style="${shape}"` : ''
  const media = kind === 'IMAGE' ? `<img src="${src}" alt="${escapeAttr(cap)}" loading="lazy"${style} />` : `<video src="${src}" autoplay loop muted playsinline controls preload="auto"${style}></video>`
  const pad = edge ? [`--pad-x:${edge[0]}%`, edge[1] !== undefined && `--pad-y:${edge[1]}%`].filter(Boolean).join(';') : ''
  const framed = kind === 'VIDEO' || edge ? `<div class="cs-figure__frame"${pad ? ` style="${pad}"` : ''}>${media}</div>` : media
  return `<figure class="cs-figure">${framed}${figcaption}</figure>`
}

/** Looks a file up in a project's media folder the same way an [IMAGE:]/[VIDEO:] tag does. */
function findMedia(slug: string, name: string): Media {
  const key = name.trim().toLowerCase()
  const img = imagesBySlug.get(slug)?.get(key)
  if (img) return { src: img, kind: 'image' }
  const vid = videosBySlug.get(slug)?.get(key)
  if (vid) return { src: vid, kind: 'video' }
  console.warn(`[${slug}] "${name}" not found in that case study's media folder`)
  return null
}

const decodeEntities = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
const stripTags = (s: string) => s.replace(/<[^>]+>/g, '')
/** Must match the rule documented in _TEMPLATE.md, since a hand-written TOC link has to land on the same id. */
export const slugify = (s: string) =>
  decodeEntities(stripTags(s)).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')

/** Gives every h2/h3 a stable id (marked doesn't do this itself) and collects the h2s into a left-nav TOC. */
function addHeadingIds(html: string) {
  const toc: { id: string; text: string }[] = []
  const seen = new Map<string, number>()
  const withIds = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (_m, level: string, inner: string) => {
    let id = slugify(inner)
    const n = (seen.get(id) ?? 0) + 1
    seen.set(id, n)
    if (n > 1) id = `${id}-${n}` // keep ids unique if two headings share text
    if (level === '2') toc.push({ id, text: decodeEntities(stripTags(inner)) })
    return `<h${level} id="${id}">${inner}</h${level}>`
  })
  return { html: withIds, toc }
}

/**
 * Wraps each "##" section into <section class="cs-section"> — heading block, then body — so the design's
 * spacing (22px inside a section, 120px between them) is structural rather than a pile of margins. An
 * "*eyebrow*" line written under the heading in the Markdown is lifted ABOVE it, which is where it sits in
 * the design; writing it underneath just keeps the Markdown readable.
 */
function groupSections(html: string) {
  const parts = html.split(/(?=<h2 id=)/)
  return parts
    .map((part) => {
      const h = part.match(/^(<h2 id="[^"]*">[\s\S]*?<\/h2>)\s*/)
      if (!h) return part // anything before the first heading stays as it is
      let rest = part.slice(h[0].length)
      const eyebrow = rest.match(/^<p><em>([^<]*)<\/em><\/p>\s*/)
      if (eyebrow) rest = rest.slice(eyebrow[0].length)
      const label = eyebrow ? `<p class="cs-section__eyebrow">${eyebrow[1]}</p>` : ''
      return `<section class="cs-section"><div class="cs-section__head">${label}${h[1]}</div><div class="cs-section__body">${rest}</div></section>`
    })
    .join('')
}

// A stat's value can list several lines separated by commas (e.g. "1 Product Designer(Me), 1 Product
// Manager, 3 Developers"), each shown on its own line in the header.
const lines = (v?: string) => (v ? v.split(',').map((s) => s.trim()).filter(Boolean) : [])

export type CaseStudyDoc = {
  slug: string
  title: string
  minutes: number // estimated reading time
  timeline: string[]
  contributors: string[]
  contribution: string[]
  html: string
  toc: { id: string; text: string }[]
}

export const caseStudies: Record<string, CaseStudyDoc> = Object.fromEntries(
  Object.entries(mdFiles)
    // a "_case study.md" is a write-up that isn't ready yet (the glob leaves those out; this is belt and braces)
    .filter(([path]) => !folderOf(path).startsWith('_') && !base(path).startsWith('_'))
    .map(([path, raw]) => {
      const slug = projectSlug(folderOf(path))
      const { meta, body } = splitFrontmatter(raw)
      const withMedia = renderIterations(renderStatements(body), (name) => findMedia(slug, name))
        .replace(TAG_RE, (_m, kind: 'IMAGE' | 'VIDEO', name: string, rest?: string) => figure(slug, kind, name, rest))
        .replace(BREAK_RE, (_m, text: string) => `<div class="cs-break"><p>${escapeHtml(text)}</p></div>`)
        .replace(QUOTE_RE, (_m, text: string) => `<p class="cs-quote">${escapeHtml(text)}</p>`)
      const rawHtml = marked.parse(withMedia, { gfm: true, async: false }) as string
      const { html, toc } = addHeadingIds(rawHtml)
      // ~220 words a minute, plus a few seconds per picture or video, the way long-form reading time is usually counted
      const words = stripTags(rawHtml).split(/\s+/).filter(Boolean).length
      const figures = (body.match(TAG_RE) ?? []).length
      const minutes = Math.max(1, Math.round(words / 220 + figures * 0.15))
      const grouped = groupSections(html)
      return [
        slug,
        {
          slug,
          title: meta.title || slug,
          minutes,
          timeline: lines(meta.timeline),
          contributors: lines(meta.contributors),
          contribution: lines(meta.contribution),
          html: grouped,
          toc,
        },
      ]
    }),
)
