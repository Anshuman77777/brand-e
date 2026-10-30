import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

/*
 * Accessible replacement for native <select> menus, which render as
 * OS-styled white popups that clash with the dark Liquid Glass theme and
 * can be clipped by `overflow: hidden` ancestors.
 *
 * - Menu is portaled into document.body with `position: fixed`, so it is
 *   never clipped by modal panels or page containers and always opens
 *   above other catalogue elements.
 * - Keyboard support: Arrow keys / Home / End move the active option,
 *   Enter or Space select, Escape closes (without closing a parent modal),
 *   Tab closes and moves on. Focus stays on the trigger (combobox pattern
 *   via aria-activedescendant).
 * - The selected option is highlighted with a teal tint and a check mark.
 *
 * Props mirror a native select: value / onChange(value) / options.
 * Options may carry an optional `group` to render opt-group headers.
 */
export default function DropdownSelect({
  value,
  onChange,
  options = [],
  ariaLabel,
  id,
  className = '',
  menuClassName = '',
}) {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [position, setPosition] = useState(null) // null → measuring pass (offscreen)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const baseId = useId()

  const selectedIndex = options.findIndex((option) => option.value === value)
  const selectedLabel = selectedIndex >= 0 ? options[selectedIndex].label : String(value ?? '')
  const safeActiveIndex = options.length > 0 ? Math.min(Math.max(activeIndex, 0), options.length - 1) : -1

  const closeMenu = (restoreFocus = true) => {
    setOpen(false)
    setActiveIndex(-1)
    if (restoreFocus) triggerRef.current?.focus()
  }

  const selectIndex = (index) => {
    const option = options[index]
    if (!option) return
    onChange(option.value)
    closeMenu()
  }

  // Position the menu below the trigger (or above it when there is not
  // enough room), clamped inside the viewport. Runs before paint: the menu
  // is first rendered off-screen to be measured, then placed.
  useLayoutEffect(() => {
    if (!open) {
      setPosition(null)
      return undefined
    }

    const trigger = triggerRef.current
    if (!trigger) return undefined

    const rect = trigger.getBoundingClientRect()
    const gap = 6
    const edge = 12
    const desiredHeight = 280
    const spaceBelow = window.innerHeight - rect.bottom - gap - edge
    const spaceAbove = rect.top - gap - edge
    const placeAbove = spaceBelow < 150 && spaceAbove > spaceBelow
    const maxHeight = Math.max(120, Math.min(desiredHeight, placeAbove ? spaceAbove : spaceBelow))

    const menuWidth = menuRef.current?.offsetWidth || rect.width
    const left = Math.max(edge, Math.min(rect.left, window.innerWidth - menuWidth - edge))
    const top = placeAbove ? rect.top - gap - maxHeight : rect.bottom + gap

    setPosition({ top, left, minWidth: rect.width, maxHeight })
    return undefined
  }, [open])

  // Close when the page/modal scrolls elsewhere or the viewport resizes
  // (the menu is viewport-anchored, so it would drift otherwise).
  useEffect(() => {
    if (!open) return undefined

    const handleScroll = (event) => {
      const target = event.target
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      closeMenu(false)
    }
    const handleResize = () => closeMenu(false)

    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Outside pointer press closes the menu (clicks on trigger/menu ignored).
  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (triggerRef.current?.contains(event.target)) return
      if (menuRef.current?.contains(event.target)) return
      setOpen(false)
      setActiveIndex(-1)
    }

    document.addEventListener('pointerdown', handlePointerDown, true)
    return () => document.removeEventListener('pointerdown', handlePointerDown, true)
  }, [open])

  // Keep the active option visible inside the menu. Wait until the menu has
  // been measured and placed: during the off-screen measuring pass, calling
  // scrollIntoView would drag the page scroll position to the hidden menu.
  useEffect(() => {
    if (!open || position === null || safeActiveIndex < 0) return
    const optionElement = menuRef.current?.querySelector(`[data-index="${safeActiveIndex}"]`)
    optionElement?.scrollIntoView({ block: 'nearest' })
  }, [open, position, safeActiveIndex])

  const openMenu = () => {
    if (options.length === 0) return
    setOpen(true)
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0)
  }

  const handleTriggerKeyDown = (event) => {
    if (event.key === 'Escape') {
      // Close only the dropdown; let a parent modal stay open.
      if (open) {
        event.stopPropagation()
        event.preventDefault()
        closeMenu()
      }
      return
    }

    if (event.key === 'Tab') {
      if (open) {
        setOpen(false)
        setActiveIndex(-1)
      }
      return
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (options.length === 0) return

      if (!open) {
        openMenu()
        return
      }

      if (event.key === 'ArrowDown') {
        setActiveIndex((index) => (index + 1) % options.length)
      } else if (event.key === 'ArrowUp') {
        setActiveIndex((index) => (index <= 0 ? options.length - 1 : index - 1))
      } else {
        selectIndex(safeActiveIndex)
      }
      return
    }

    if (open && event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (open && event.key === 'End') {
      event.preventDefault()
      setActiveIndex(options.length - 1)
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        id={id}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${baseId}-listbox` : undefined}
        aria-activedescendant={open && safeActiveIndex >= 0 ? `${baseId}-option-${safeActiveIndex}` : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={`flex items-center justify-between gap-2 text-left outline-none transition ${className}`}
      >
        <span className="truncate">{selectedLabel}</span>
        <svg
          className={`h-3.5 w-3.5 shrink-0 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={`${baseId}-listbox`}
            role="listbox"
            aria-label={ariaLabel}
            className={`glass-surface-modal fixed z-[1200] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-white/10 p-1 shadow-2xl ${menuClassName}`}
            style={
              // `position: fixed` is set inline on purpose: the menu's own
              // `glass-surface-modal` class sets `position: relative`
              // unlayered in index.css, which outranks Tailwind's layered
              // `.fixed` utility in the cascade. An inline style always
              // wins, so the portaled menu stays anchored to the viewport
              // instead of being laid out at the end of <body>.
              position
                ? {
                    position: 'fixed',
                    top: position.top,
                    left: position.left,
                    minWidth: position.minWidth,
                    maxHeight: position.maxHeight,
                  }
                : { position: 'fixed', top: -9999, left: -9999, visibility: 'hidden' }
            }
          >
            {options.map((option, index) => {
              const isSelected = option.value === value
              const isActive = index === safeActiveIndex
              const showGroupHeader =
                option.group && (index === 0 || options[index - 1].group !== option.group)

              return (
                <div key={option.value}>
                  {showGroupHeader && (
                    <div className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-teal-400/90">
                      {option.group}
                    </div>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-index={index}
                    tabIndex={-1}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => selectIndex(index)}
                    className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs font-medium transition ${
                      isSelected
                        ? 'bg-teal-500/15 text-teal-300'
                        : isActive
                          ? 'bg-white/10 text-slate-100'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                    {isSelected && (
                      <svg
                        className="h-3.5 w-3.5 shrink-0 text-teal-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </button>
                </div>
              )
            })}
          </div>,
          document.body
        )}
    </>
  )
}
