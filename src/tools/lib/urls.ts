export function safeParseUrl(raw: string): URL | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  try {
    return new URL(trimmed)
  } catch {
    // Try adding scheme.
    try {
      return new URL(`https://${trimmed}`)
    } catch {
      return null
    }
  }
}

export function normalizeHttps(url: URL): URL {
  const next = new URL(url.toString())
  next.protocol = 'https:'
  // Remove default ports
  if (next.port === '80' || next.port === '443') next.port = ''
  return next
}

