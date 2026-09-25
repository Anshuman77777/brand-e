import React from 'react'

export function Badge({ variant = 'default', size = 'md', className = '', children }) {
  const variants = {
    default: 'pill-glass text-[var(--text-secondary)]',
    primary: 'inline-flex items-center rounded-full font-semibold bg-gradient-to-b from-[#7C3AED] to-[#8B5CF6] text-white border border-white/15 shadow-[0_4px_14px_rgba(124,58,237,0.32),inset_0_1px_0_rgba(255,255,255,0.18)]',
    secondary: 'pill-glass',
    success: 'inline-flex items-center rounded-full font-semibold border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    warning: 'inline-flex items-center rounded-full font-semibold border border-amber-500/30 bg-amber-500/15 text-amber-300 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    destructive: 'inline-flex items-center rounded-full font-semibold border border-red-500/30 bg-red-500/15 text-red-300 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]',
    outline: 'inline-flex items-center rounded-full font-semibold border border-white/15 bg-white/5 text-[var(--text-secondary)] backdrop-blur-md',
  }
  const sizes = { sm: 'text-[10px] px-2 py-0.5', md: 'text-[11px] px-2.5 py-1', lg: 'text-xs px-3 py-1' }
  return <span className={`${variants[variant] || variants.default} ${sizes[size] || sizes.md} ${className}`}>{children}</span>
}
