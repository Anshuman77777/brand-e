import React from 'react'
import { Icon } from './Icon'

const variantStyles = {
  default: 'glass-panel rounded-[16px] p-4 flex items-start gap-3',
  error: 'glass-panel rounded-[16px] p-4 flex items-start gap-3 !border-red-200/70',
  success: 'glass-panel rounded-[16px] p-4 flex items-start gap-3 !border-emerald-200/70',
  warning: 'glass-panel rounded-[16px] p-4 flex items-start gap-3 !border-amber-200/70',
  info: 'glass-panel rounded-[16px] p-4 flex items-start gap-3 !border-blue-200/70',
}

const toneText = {
  default: 'text-[var(--text-secondary)]',
  error: 'text-red-600',
  success: 'text-emerald-700',
  warning: 'text-amber-700',
  info: 'text-blue-700',
}

export function AlertBanner({ variant = 'default', dismissible = false, onDismiss, className = '', children }) {
  return (
    <div className={`${variantStyles[variant] || variantStyles.default} ${className}`}>
      <Icon type="info" className={`mt-0.5 h-5 w-5 shrink-0 ${toneText[variant] || toneText.default}`} />
      <div className="min-w-0 flex-1">
        <p className={`text-[13px] font-semibold leading-5 ${toneText[variant] || toneText.default}`}>{children}</p>
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={onDismiss}
          className="btn-glass-ghost !h-7 !w-7 !rounded-full !p-0 shrink-0"
          aria-label="Dismiss alert"
        >
          <Icon type="close" size={14} />
        </button>
      )}
    </div>
  )
}

AlertBanner.displayName = 'AlertBanner'
