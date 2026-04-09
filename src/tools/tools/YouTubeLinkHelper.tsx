import { useMemo, useState } from 'react'
import { safeParseUrl } from '../lib/urls'
import { CopyButton, OpenButton } from '../ui/Buttons'
import { FieldRow } from '../ui/FieldRow'
import '../ui/ui.css'

function extractYouTubeId(raw: string): { id?: string; error?: string } {
  const trimmed = raw.trim()
  if (!trimmed) return {}

  // Bare video id (typical length 11).
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return { id: trimmed }

  const url = safeParseUrl(trimmed)
  if (!url) return { error: 'Enter a valid YouTube URL or a video id.' }

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  const path = url.pathname

  if (host === 'youtu.be') {
    const id = path.split('/').filter(Boolean)[0]
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return { id }
  }

  const isYouTube =
    host === 'youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'music.youtube.com' ||
    host.endsWith('.youtube.com')

  if (!isYouTube) return { error: 'This does not look like a YouTube link.' }

  if (path === '/watch') {
    const id = url.searchParams.get('v') ?? undefined
    if (id && /^[a-zA-Z0-9_-]{11}$/.test(id)) return { id }
    return { error: 'Missing v= video id.' }
  }

  const match = path.match(/^\/(shorts|embed|live)\/([a-zA-Z0-9_-]{11})/)
  if (match) return { id: match[2] }

  return { error: 'Could not extract a video id from this URL.' }
}

export function YouTubeLinkHelper() {
  const [input, setInput] = useState('')
  const parsed = useMemo(() => extractYouTubeId(input), [input])

  const watchUrl = parsed.id
    ? `https://www.youtube.com/watch?v=${parsed.id}`
    : undefined
  const shortUrl = parsed.id ? `https://youtu.be/${parsed.id}` : undefined
  const embedUrl = parsed.id
    ? `https://www.youtube.com/embed/${parsed.id}`
    : undefined
  const thumbnailUrl = parsed.id
    ? `https://i.ytimg.com/vi/${parsed.id}/hqdefault.jpg`
    : undefined

  return (
    <div className="tool">
      <textarea
        className="input input--mono"
        placeholder="Paste a YouTube URL (watch/shorts/youtu.be/embed) or a video id…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        rows={3}
      />

      <div className="grid2">
        <FieldRow
          label="Canonical (watch)"
          value={watchUrl}
          mono
          actions={
            <>
              <CopyButton text={watchUrl} />
              <OpenButton href={watchUrl} />
            </>
          }
          helperText={parsed.error}
        />
        <FieldRow
          label="Short (youtu.be)"
          value={shortUrl}
          mono
          actions={
            <>
              <CopyButton text={shortUrl} />
              <OpenButton href={shortUrl} />
            </>
          }
        />
        <FieldRow
          label="Embed"
          value={embedUrl}
          mono
          actions={
            <>
              <CopyButton text={embedUrl} />
              <OpenButton href={embedUrl} />
            </>
          }
        />
        <FieldRow
          label="Thumbnail (hqdefault)"
          value={thumbnailUrl}
          mono
          actions={
            <>
              <CopyButton text={thumbnailUrl} />
              <OpenButton href={thumbnailUrl} label="Open image" />
            </>
          }
        />
      </div>

      <div className="note">
        <strong>Note:</strong> This is a link helper only. It doesn’t download
        videos.
      </div>
    </div>
  )
}

