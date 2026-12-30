import type { Series } from './types'

export const BURNING_SERIES_PRESET = 'http://burningseries.ac/serie/{slug}/{season}'

export const WATCH_PLACEHOLDERS = [
  { token: '{name}', description: 'Series name' },
  { token: '{slug}', description: 'Name as URL slug (burningseries style)' },
  { token: '{slug_lower}', description: 'Lower case slug without special characters (ä → ae, ß → ss)' },
  { token: '{season}', description: 'Season number' },
  { token: '{episode}', description: 'Episode number' },
] as const

/** Old app's burningseries slug rules. */
export function burningSeriesSlug(name: string): string {
  let slug = name.replace(/[:.;&'’`´ ]/g, '-').replace(/-+/g, '-')
  if (slug.endsWith('-')) slug = slug.slice(0, -1)
  return slug
}

/** Lower case; dots and apostrophes are dropped, umlauts written out, everything else non-alphanumeric becomes "-". */
export function lowerSlug(name: string): string {
  return name
    .normalize('NFC')
    .toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC')
    .replace(/[.'’‘`´]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
}

/** A slug set on the series itself wins over both generated slugs. */
export function buildWatchUrl(template: string, s: Pick<Series, 'name' | 'season' | 'episode'> & Partial<Pick<Series, 'slug'>>): string {
  const values: Record<string, string> = {
    name: s.name,
    slug: s.slug || burningSeriesSlug(s.name),
    slug_lower: s.slug || lowerSlug(s.name),
    season: String(s.season),
    episode: String(s.episode),
  }
  return template.replace(/\{(name|slug|slug_lower|season|episode)\}/g, (_, key: string) => encodeURIComponent(values[key]!))
}
