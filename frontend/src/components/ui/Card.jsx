import React from 'react'

export function Card({ variant = 'base', size = 'md', className = '', children, interactive = false, ...props }) {
  const base = 'glass-panel'
  const variants = {
    base: 'rounded-[20px] p-6',
    section: 'rounded-[24px] p-7',
    metric: 'stat-tile p-5',
    data: 'rounded-[20px] p-5',
    interactive: 'rounded-[20px] p-6 cursor-pointer interactive-glass',
    hero: 'hero-glass p-6 sm:p-7',
  }
  const sizes = {
    sm: 'rounded-[16px] p-4',
    md: '',
    lg: 'rounded-[28px] p-8',
  }
  const cls = `${base} ${variants[variant] || variants.base} ${sizes[size] || ''} ${interactive ? 'interactive-glass cursor-pointer' : ''} ${className}`
  return (
    <div className={cls} {...props}>
      <div className="relative">{children}</div>
    </div>
  )
}
