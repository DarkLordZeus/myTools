import { useCallback, useMemo, useState } from 'react'
import './ui.css'

export function CopyButton(props: { text?: string; label?: string }) {
  const { text, label = 'Copy' } = props
  const [copied, setCopied] = useState(false)

  const canCopy = useMemo(() => Boolean(text && text.trim().length > 0), [text])

  const onCopy = useCallback(async () => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 900)
    } catch {
      // Ignore; clipboard can be blocked by browser permissions.
    }
  }, [text])

  return (
    <button
      type="button"
      className="btn btn--ghost"
      onClick={onCopy}
      disabled={!canCopy}
    >
      {copied ? 'Copied' : label}
    </button>
  )
}

export function OpenButton(props: { href?: string; label?: string }) {
  const { href, label = 'Open' } = props
  const enabled = Boolean(href && href.trim().length > 0)

  return (
    <a
      className={enabled ? 'btn btn--ghost' : 'btn btn--ghost btn--disabled'}
      href={enabled ? href : undefined}
      target="_blank"
      rel="noreferrer"
      aria-disabled={!enabled}
      onClick={(e) => {
        if (!enabled) e.preventDefault()
      }}
    >
      {label}
    </a>
  )
}

export function PrimaryButton(props: {
  onClick: () => void
  children: string
  disabled?: boolean
}) {
  const { onClick, children, disabled } = props
  return (
    <button
      type="button"
      className="btn btn--primary"
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}

