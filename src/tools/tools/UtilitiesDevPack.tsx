import { useCallback, useMemo, useState } from 'react'
import { base64UrlToString } from '../lib/base64url'
import { CopyButton, PrimaryButton } from '../ui/Buttons'
import { FieldRow } from '../ui/FieldRow'
import '../ui/ui.css'

function tryParseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text) }
  } catch {
    return { ok: false }
  }
}

function decodeJwtPart(part: string): { text?: string; json?: unknown; error?: string } {
  if (!part) return { error: 'Missing token part.' }
  try {
    const text = base64UrlToString(part)
    const parsed = tryParseJson(text)
    return parsed.ok ? { text, json: parsed.value } : { text }
  } catch {
    return { error: 'Invalid base64url.' }
  }
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const arr = Array.from(new Uint8Array(digest))
  return arr.map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function UtilitiesDevPack() {
  const [jwt, setJwt] = useState('')
  const [shaText, setShaText] = useState('')
  const [shaOut, setShaOut] = useState<string | undefined>(undefined)
  const [shaError, setShaError] = useState<string | undefined>(undefined)
  const [uuids, setUuids] = useState<string[]>([])

  const jwtParts = useMemo(() => jwt.trim().split('.'), [jwt])
  const header = useMemo(
    () => (jwt.trim() ? decodeJwtPart(jwtParts[0] ?? '') : {}),
    [jwt, jwtParts],
  )
  const payload = useMemo(
    () => (jwt.trim() ? decodeJwtPart(jwtParts[1] ?? '') : {}),
    [jwt, jwtParts],
  )
  const jwtError =
    jwt.trim() && jwtParts.length < 2
      ? 'JWT should have at least header.payload parts.'
      : undefined

  const headerPretty = header.json ? JSON.stringify(header.json, null, 2) : undefined
  const payloadPretty = payload.json ? JSON.stringify(payload.json, null, 2) : undefined

  const onHash = useCallback(async () => {
    setShaError(undefined)
    setShaOut(undefined)
    try {
      const out = await sha256Hex(shaText)
      setShaOut(out)
    } catch {
      setShaError('Hashing failed in this browser context.')
    }
  }, [shaText])

  const onUuid = useCallback(() => {
    try {
      const id = crypto.randomUUID()
      setUuids((prev) => [id, ...prev].slice(0, 8))
    } catch {
      // ignore
    }
  }, [])

  return (
    <div className="tool">
      <div className="note">
        <strong>JWT decode:</strong> This only decodes header/payload. It does{' '}
        <strong>not</strong> verify the signature.
      </div>

      <textarea
        className="input input--mono"
        placeholder="Paste a JWT here…"
        value={jwt}
        onChange={(e) => setJwt(e.target.value)}
        rows={3}
      />

      <div className="grid2">
        <FieldRow
          label="Header (decoded JSON)"
          value={headerPretty ?? header.text}
          mono
          actions={<CopyButton text={headerPretty ?? header.text} />}
          helperText={jwtError ?? header.error}
        />
        <FieldRow
          label="Payload (decoded JSON)"
          value={payloadPretty ?? payload.text}
          mono
          actions={<CopyButton text={payloadPretty ?? payload.text} />}
          helperText={payload.error}
        />
      </div>

      <div className="note">
        <strong>SHA-256:</strong> Hash text locally (browser).
      </div>

      <textarea
        className="input"
        placeholder="Text to hash…"
        value={shaText}
        onChange={(e) => setShaText(e.target.value)}
        rows={2}
      />

      <div className="pillrow">
        <PrimaryButton onClick={onHash} disabled={!shaText.trim()}>
          Hash
        </PrimaryButton>
        <span className="pill">{shaOut ?? '—'}</span>
        <CopyButton text={shaOut} />
      </div>
      {shaError ? <div className="field__helper">{shaError}</div> : null}

      <div className="note">
        <strong>UUID:</strong> Generate random UUIDs.
      </div>

      <div className="pillrow">
        <PrimaryButton onClick={onUuid}>Generate</PrimaryButton>
        <CopyButton text={uuids[0]} label="Copy latest" />
      </div>

      {uuids.length ? (
        <div className="row">
          <div className="field">
            <div className="field__top">
              <div className="field__label">Recent UUIDs</div>
              <CopyButton text={uuids.join('\n')} label="Copy all" />
            </div>
            <div className="field__value field__value--mono">
              {uuids.join('\n')}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

