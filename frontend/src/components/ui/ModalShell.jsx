import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

/*
 * Shared modal system for the Product Catalogue (and any future dialogs).
 *
 * - Renders through a React portal into document.body so `position: fixed`
 *   is always relative to the viewport, regardless of page scroll or any
 *   transformed / backdrop-filtered ancestor.
 * - Ref-counted scroll lock: overlapping modals lock the page once and the
 *   original scroll state is restored only when the LAST modal closes, so
 *   the page can never get stuck with scrolling disabled.
 * - Escape key and outside-click closing, with clicks inside the panel
 *   unable to reach the backdrop (the backdrop is a sibling behind it).
 */

let lockCount = 0
let savedBodyOverflow = ''
let savedHtmlOverflow = ''
let savedBodyPaddingRight = ''

function lockPageScroll() {
  if (lockCount === 0) {
    savedBodyOverflow = document.body.style.overflow
    savedHtmlOverflow = document.documentElement.style.overflow
    savedBodyPaddingRight = document.body.style.paddingRight

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    // Compensate for the disappearing scrollbar so the page does not shift.
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }
  }
  lockCount += 1
}

function unlockPageScroll() {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) {
    document.body.style.overflow = savedBodyOverflow
    document.documentElement.style.overflow = savedHtmlOverflow
    document.body.style.paddingRight = savedBodyPaddingRight
  }
}

export default function ModalShell({
  onClose,
  ariaLabel,
  panelClassName = '',
  closeOnBackdrop = true,
  closeOnEscape = true,
  onEscape,
  children,
}) {
  const panelRef = useRef(null)

  useEffect(() => {
    lockPageScroll()

    const previouslyFocused = document.activeElement
    const panel = panelRef.current
    // Focus the panel for keyboard users, but never steal focus from a
    // field that already auto-focused itself (e.g. autoFocus inputs).
    if (panel && (document.activeElement === document.body || panel.contains(document.activeElement))) {
      panel.focus({ preventScroll: true })
    }

    return () => {
      unlockPageScroll()
      if (previouslyFocused && typeof previouslyFocused.focus === 'function') {
        previouslyFocused.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    if (!closeOnEscape) return undefined
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (onEscape) onEscape()
        else onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [closeOnEscape, onClose, onEscape])

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      {/* Backdrop sits behind the panel: clicks inside the panel never reach it. */}
      <button
        type="button"
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={closeOnBackdrop ? onClose : undefined}
        className="absolute inset-0 h-full w-full cursor-default bg-slate-950/50 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        className={`sheet-glass relative flex max-h-[85vh] w-full flex-col overflow-hidden rounded-[28px] shadow-2xl outline-none ${panelClassName}`}
      >
        {children}
      </div>
    </div>,
    document.body
  )
}
