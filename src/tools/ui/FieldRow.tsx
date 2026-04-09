import type { ReactNode } from 'react'
import './ui.css'

export function FieldRow(props: {
  label: string
  value?: string
  mono?: boolean
  actions?: ReactNode
  helperText?: string
}) {
  const { label, value, mono, actions, helperText } = props

  return (
    <div className="field">
      <div className="field__top">
        <div className="field__label">{label}</div>
        <div className="field__actions">{actions}</div>
      </div>
      <div className={mono ? 'field__value field__value--mono' : 'field__value'}>
        {value || <span className="field__placeholder">—</span>}
      </div>
      {helperText ? <div className="field__helper">{helperText}</div> : null}
    </div>
  )
}

