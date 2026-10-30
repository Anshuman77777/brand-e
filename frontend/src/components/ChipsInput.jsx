import { useState } from 'react'

export default function ChipsInput({ chips, onAdd, onRemove, disabled = false }) {
  const [value, setValue] = useState('')

  function addValue(rawValue) {
    const nextValue = rawValue.trim()
    if (!nextValue) return

    onAdd(nextValue)
    setValue('')
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault()
      addValue(value)
    }

    if (event.key === 'Backspace' && !value && chips.length > 0) {
      onRemove(chips[chips.length - 1])
    }
  }

  return (
    <div className={`input-glass flex min-h-11 flex-wrap items-center gap-2 rounded-xl px-3 py-2 transition focus-within:ring-4 ${disabled ? 'opacity-70' : 'focus-within:border-teal-400 focus-within:ring-teal-100'}`}>
      {chips.map((chip) => (
        <span key={chip} className="inline-flex max-w-full items-center gap-1 rounded-lg bg-teal-100 px-2.5 py-1 text-sm font-medium text-teal-700">
          <span className="max-w-60 truncate">{chip}</span>
          <button type="button" onClick={() => onRemove(chip)} disabled={disabled} className="rounded px-1 text-teal-500 hover:bg-teal-200 hover:text-teal-800 disabled:cursor-not-allowed" aria-label={`Remove ${chip}`}>
            &times;
          </button>
        </span>
      ))}
      <input
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => addValue(value)}
        disabled={disabled}
        placeholder={chips.length ? 'Add another keyword' : 'Type a keyword and press Enter'}
        className="min-w-48 flex-1 bg-transparent py-1 text-sm text-slate-900 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed"
        aria-label="YouTube search keywords"
      />
    </div>
  )
}