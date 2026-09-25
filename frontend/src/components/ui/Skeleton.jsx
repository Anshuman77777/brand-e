import React from 'react'

export function Skeleton({ type = 'card', className = '', height }) {
  const map = {
    card: 'glass-panel rounded-[20px] h-[140px] skeleton-shimmer',
    table: 'glass-panel rounded-[16px] h-[44px] skeleton-shimmer',
    chart: 'glass-panel rounded-[20px] h-[180px] skeleton-shimmer',
    text: 'glass-panel rounded-full h-[14px] w-2/3 skeleton-shimmer',
    avatar: 'glass-panel rounded-full h-[40px] w-[40px] skeleton-shimmer',
  }
  return <div className={`${map[type] || map.card} ${className}`} style={{ height: height ? `${height}px` : undefined }} />
}
