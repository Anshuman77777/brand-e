import React from 'react'

export function Button({ variant = 'primary', size = 'md', disabled, onClick, children, className = '', type = 'button', asChild, ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold tracking-[-0.01em] transition-all duration-150 select-none'
  const variants = {
    primary: 'btn-glass-primary',
    secondary: 'btn-glass-secondary',
    ghost: 'btn-glass-ghost',
    danger: 'btn-glass-danger',
    link: 'text-[13px] font-semibold text-violet-600 hover:text-violet-700 underline underline-offset-4',
  }
  const sizes = {
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
  }
  const cls = `${base} ${variants[variant] || variants.primary} ${sizes[size] || ''} ${disabled ? 'opacity-50 pointer-events-none' : ''} ${className}`
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, { className: cls })
  }
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={cls} {...props}>
      {children}
    </button>
  )
}
