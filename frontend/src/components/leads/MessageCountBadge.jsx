import { useState, useRef, useLayoutEffect, useCallback } from 'react'
import { createPortal } from 'react-dom'

const INTENT_COLORS = {
  purchase_intent: 'bg-emerald-100 text-emerald-700',
  pricing: 'bg-amber-100 text-amber-700',
  complaint: 'bg-red-100 text-red-700',
  support: 'bg-red-100 text-red-700',
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

function MessageCountBadge({ count, messages = [] }) {
  const [expanded, setExpanded] = useState(false)
  const [coords, setCoords] = useState(null)
  const buttonRef = useRef(null)
  const panelRef = useRef(null)

  const PANEL_WIDTH = 288
  const PANEL_MAX_HEIGHT = 320
  const GAP = 8

  const computePosition = useCallback(() => {
    if (!buttonRef.current) return
    const rect = buttonRef.current.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight

    // Flip horizontally if it would overflow the left edge
    let left = rect.right - PANEL_WIDTH
    if (left < GAP) left = rect.left
    if (left + PANEL_WIDTH > vw - GAP) left = vw - PANEL_WIDTH - GAP

    // Flip vertically if it would overflow the bottom
    let top = rect.bottom + GAP
    let openUpward = false
    if (top + PANEL_MAX_HEIGHT > vh - GAP && rect.top > PANEL_MAX_HEIGHT) {
      top = rect.top - GAP
      openUpward = true
    }

    setCoords({ top, left, openUpward })
  }, [])

  useLayoutEffect(() => {
    if (!expanded) return
    computePosition()
    window.addEventListener('resize', computePosition)
    window.addEventListener('scroll', computePosition, true)
    return () => {
      window.removeEventListener('resize', computePosition)
      window.removeEventListener('scroll', computePosition, true)
    }
  }, [expanded, computePosition])

  // Close on outside click / Escape
  useLayoutEffect(() => {
    if (!expanded) return
    function handleClick(e) {
      if (
        panelRef.current?.contains(e.target) ||
        buttonRef.current?.contains(e.target)
      ) return
      setExpanded(false)
    }
    function handleKey(e) {
      if (e.key === 'Escape') setExpanded(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [expanded])

  if (!count || count < 2) return null

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="rounded-full border border-violet-200/50 bg-violet-50/50 px-2 py-0.5 text-xs font-semibold text-violet-600 backdrop-blur-md transition hover:border-violet-300/60 hover:bg-violet-50/80"
        aria-expanded={expanded}
      >
        {count} messages {expanded ? '↑' : '↓'}
      </button>

      {expanded && coords && createPortal(
        <div
          ref={panelRef}
          style={{
            position: 'fixed',
            top: coords.openUpward ? undefined : coords.top,
            bottom: coords.openUpward ? window.innerHeight - coords.top : undefined,
            left: coords.left,
            width: PANEL_WIDTH,
            maxHeight: PANEL_MAX_HEIGHT,
          }}
          className="z-50 rounded-xl border border-violet-100 bg-white p-3 text-left shadow-lg"
        >
          <span className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-700">
            Message thread ({count})
            <button
              onClick={() => setExpanded(false)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Close"
            >
              ✕
            </button>
          </span>
          <span className="block max-h-56 space-y-2 overflow-y-auto">
            {messages.map((message, index) => (
              <span
                key={message.id ?? index}
                className="block border-b border-white/50 pb-2 last:border-0 last:pb-0"
              >
                <span className="mb-1 flex items-center justify-between text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    {message.direction === 'outgoing' ? '↩ You' : '💬 Lead'}
                    {index === 0 && (
                      <span className="rounded-full bg-violet-100 px-1.5 py-0.5 font-semibold text-violet-600">
                        Latest
                      </span>
                    )}
                  </span>
                  <span>{message.created_at ? timeAgo(message.created_at) : ''}</span>
                </span>
                <span className="block text-xs leading-5 text-slate-600">
                  {message.content || 'No message content'}
                </span>
                {message.intent && (
                  <span
                    className={`mt-1 inline-block rounded-full px-1.5 py-0.5 text-[10px] font-medium ${INTENT_COLORS[message.intent] ?? 'bg-white/55 text-slate-500 backdrop-blur-md'}`}
                  >
                    {message.intent.replace('_', ' ')}
                  </span>
                )}
              </span>
            ))}
          </span>
        </div>,
        document.body
      )}
    </>
  )
}

export default MessageCountBadge