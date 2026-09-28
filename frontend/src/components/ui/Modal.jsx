import React from 'react'
import { Icon } from './Icon'

export function Modal({ open, onClose, title, children, className = '' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : 'Dialog'}>
      <button type="button" className="absolute inset-0 cursor-default bg-slate-900/25 backdrop-blur-md" onClick={onClose} aria-label="Close dialog" />
      <div className={`sheet-glass relative w-full max-w-lg overflow-hidden rounded-[24px] p-6 animate-glass-enter ${className}`}>
        <div className="flex items-start justify-between gap-4">
          {title && <h2 className="text-[17px] font-bold tracking-tight text-[var(--text-primary)]">{title}</h2>}
          <button type="button" onClick={onClose} className="header-icon-button !h-8 !w-8 shrink-0" aria-label="Close">
            <Icon type="close" size={16} />
          </button>
        </div>
        <div className="relative mt-4">{children}</div>
      </div>
    </div>
  )
}

Modal.displayName = 'Modal'
