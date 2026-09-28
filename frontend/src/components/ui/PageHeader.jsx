import React from 'react'

export function PageHeader({ title, subtitle, icon, actions, className = '' }) {
  return (
    <header className={`hero-glass px-6 py-6 sm:px-8 ${className}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          {icon && (
            <div className="icon-chip mb-3">
              <span className="text-[16px] leading-none">{icon}</span>
            </div>
          )}
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[var(--brand-violet)]">{subtitle || 'Workspace'}</p>
          <h2 className="mt-1.5 text-[24px] font-bold leading-tight tracking-[-0.03em] text-[var(--text-primary)] sm:text-[28px]">{title}</h2>
          {subtitle && actions == null && null}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  )
}
