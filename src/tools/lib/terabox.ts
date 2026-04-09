import { normalizeHttps, safeParseUrl } from './urls'

const knownHosts = new Set([
  'terabox.com',
  'teraboxapp.com',
  'terabox.tech',
  'terabox.app',
  'terasharelink.com',
  'teraboxcdn.com'
])

function isTeraboxHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/\.$/, '').replace(/^www\./, '')
  if (knownHosts.has(host)) return true
  for (const root of knownHosts) {
    if (host.endsWith(`.${root}`)) return true
  }
  return false
}

const trackingParams = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'igshid',
  'si',
])

function extractShareId(url: URL): string | undefined {
  const candidates: Array<string | null> = [
    url.searchParams.get('surl'),
    url.searchParams.get('shareid'),
    url.searchParams.get('share_id'),
    url.searchParams.get('id'),
  ]
  for (const c of candidates) {
    if (c && /^[a-zA-Z0-9_-]{6,}$/.test(c)) return c
  }

  const segments = url.pathname.split('/').filter(Boolean)
  const last = segments.at(-1)
  if (last && /^[a-zA-Z0-9_-]{6,}$/.test(last)) return last
  return undefined
}

export function parseTeraboxLink(raw: string): {
  normalizedUrl?: string
  shareId?: string
  error?: string
} {
  const parsed = safeParseUrl(raw)
  if (!parsed) return { error: 'Enter a valid URL.' }
  if (!isTeraboxHost(parsed.hostname)) {
    return { error: 'This does not look like a Terabox link.' }
  }

  const url = normalizeHttps(parsed)
  url.hash = ''

  for (const key of Array.from(url.searchParams.keys())) {
    if (trackingParams.has(key)) url.searchParams.delete(key)
  }

  return {
    normalizedUrl: url.toString(),
    shareId: extractShareId(url),
  }
}

