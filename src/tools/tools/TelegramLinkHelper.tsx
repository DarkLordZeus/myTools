import { useMemo, useState } from 'react'
import { normalizeHttps, safeParseUrl } from '../lib/urls'
import { CopyButton, OpenButton } from '../ui/Buttons'
import { FieldRow } from '../ui/FieldRow'
import '../ui/ui.css'

function normalizeTelegramLink(raw: string): { normalized?: string; error?: string } {
  const trimmed = raw.trim()
  if (!trimmed) return {}

  if (trimmed.startsWith('@')) {
    const username = trimmed.slice(1)
    if (!username) return { error: 'Enter a Telegram username after @.' }
    return { normalized: `https://t.me/${encodeURIComponent(username)}` }
  }

  if (trimmed.startsWith('tg://')) {
    const url = safeParseUrl(trimmed)
    if (!url) return { error: 'Enter a valid tg:// URL.' }
    const action = url.hostname.toLowerCase()

    if (action === 'resolve') {
      const domain = url.searchParams.get('domain')
      if (!domain) return { error: 'Missing domain parameter.' }
      const post = url.searchParams.get('post')
      return {
        normalized: post
          ? `https://t.me/${encodeURIComponent(domain)}/${encodeURIComponent(post)}`
          : `https://t.me/${encodeURIComponent(domain)}`,
      }
    }

    if (action === 'join') {
      const invite = url.searchParams.get('invite')
      if (!invite) return { error: 'Missing invite parameter.' }
      return { normalized: `https://t.me/+${encodeURIComponent(invite)}` }
    }

    return { error: 'Unsupported tg:// link type.' }
  }

  const url = safeParseUrl(trimmed)
  if (!url) return { error: 'Enter a valid Telegram link.' }
  const next = normalizeHttps(url)
  const host = next.hostname.toLowerCase().replace(/^www\./, '')

  if (host === 't.me' || host === 'telegram.me') {
    // Keep path and query; drop fragments.
    next.hash = ''
    next.hostname = 't.me'
    return { normalized: next.toString() }
  }

  return { error: 'This does not look like a Telegram link.' }
}

export function TelegramLinkHelper() {
  const [input, setInput] = useState('')
  const result = useMemo(() => normalizeTelegramLink(input), [input])
  const normalized = result.normalized

  return (
    <div className="tool">
      <textarea
        className="input input--mono"
        placeholder="Paste a Telegram link (t.me / telegram.me / tg://...) or @username…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={3}
      />

      <FieldRow
        label="Browser-friendly link"
        value={normalized}
        mono
        actions={
          <>
            <CopyButton text={normalized} />
            <OpenButton href={normalized} label="Open in browser" />
          </>
        }
        helperText={result.error}
      />

      <div className="note">
        <strong>Note:</strong> Telegram “direct download” links often aren’t
        available without Telegram access. This tool only normalizes links; it
        won’t attempt private fetching or bypasses.
      </div>
    </div>
  )
}

