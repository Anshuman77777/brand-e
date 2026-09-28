import React from 'react'
import { Icon } from './Icon'

const emptyStateClasses = {
  default: 'glass-panel rounded-[20px] p-8 text-center',
  illustrated: 'glass-panel rounded-[24px] p-12 min-h-[200px] flex flex-col items-center justify-center gap-3 text-center',
  simple: 'glass-panel-subtle rounded-[16px] p-6 text-center',
}

export function EmptyState({ variant = 'default', icon = 'grid', title, description, actionLabel, actionOnClick, className = '' }) {
  return (
    <div className={`${emptyStateClasses[variant] || emptyStateClasses.default} ${className}`}>
      <div className="icon-chip mx-auto !h-12 !w-12 !rounded-2xl">
        <Icon type={icon} size={22} />
      </div>
      {title && <h3 className="mt-1 text-[15px] font-bold tracking-tight text-[var(--text-primary)]">{title}</h3>}
      {description && <p className="mx-auto mt-1 max-w-sm text-[13px] leading-6 text-[var(--text-muted)]">{description}</p>}
      {actionLabel && actionOnClick && (
        <button type="button" onClick={actionOnClick} className="btn-glass-secondary btn-sm mx-auto mt-3">
          {actionLabel}
        </button>
      )}
    </div>
  )
}

EmptyState.displayName = 'EmptyState'
