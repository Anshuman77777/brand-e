import React from 'react'
import { Icon } from './Icon'
import { Badge } from './Badge'

export function SectionHeader({ icon, title, subtitle, badge, badgeVariant = 'default', actionLabel, actionOnClick, className = '' }) {
  return (
    <div className={`glass-panel rounded-[20px] p-6 ${className}`}>
      <div className="relative flex items-start gap-3">
        {icon && (
          <div className="icon-chip mt-0.5 shrink-0">
            <Icon type={icon} size={18} />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-bold tracking-[-0.02em] text-[var(--text-primary)]">{title}</p>
            {badge && <Badge variant={badgeVariant}>{badge}</Badge>}
          </div>
          {subtitle && <p className="mt-1 text-[13px] leading-5 text-[var(--text-muted)]">{subtitle}</p>}
        </div>
        {actionLabel && actionOnClick && (
          <button type="button" onClick={actionOnClick} className="btn-glass-ghost btn-sm shrink-0">{actionLabel}</button>
        )}
      </div>
    </div>
  )
}
