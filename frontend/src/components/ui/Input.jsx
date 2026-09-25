import React from 'react'

export function Input({ type = 'text', modelValue, onModelChange, label, placeholder, disabled, required, className = '', size = 'md', variant, ...props }) {
  const handleChange = (e) => {
    const v = e.target.type === 'range' ? parseFloat(e.target.value) : e.target.value
    onModelChange?.(v)
    props['onUpdate:modelValue']?.(v)
  }
  const sizeClass = size === 'sm' ? 'h-[36px] text-xs' : size === 'lg' ? 'h-[48px] text-sm' : ''
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-xs font-semibold tracking-wide text-slate-600">{label}</label>}
      {type === 'textarea' ? (
        <textarea
          value={modelValue !== undefined ? String(modelValue) : undefined}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          rows={props.rows || 4}
          className={`textarea-glass ${sizeClass} ${className}`}
        />
      ) : type === 'select' ? (
        <select
          value={modelValue !== undefined ? String(modelValue) : undefined}
          onChange={handleChange}
          disabled={disabled}
          required={required}
          className={`select-glass ${sizeClass} ${className}`}
        >
          {props.children}
        </select>
      ) : (
        <input
          type={type}
          value={modelValue !== undefined ? String(modelValue) : undefined}
          onChange={handleChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`input-glass ${sizeClass} ${className}`}
        />
      )}
    </div>
  )
}
