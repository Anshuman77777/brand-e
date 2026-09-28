import React from 'react'

export function TabNav({ variant = 'pills', defaultIndex = 0, onSelect, children, className = '', orientation = 'horizontal' }) {
  const tabs = React.Children.toArray(children)
  const activeIndex = defaultIndex
  return (
    <div className={`tabs-glass ${orientation === 'vertical' ? 'flex-col' : ''} ${className}`}>
      {tabs.map((tab, index) => {
        const isActive = index === activeIndex
        const tabElement = tab
        return React.cloneElement(tabElement, {
          className: `${isActive ? 'active' : ''} ${tabElement.props.className || ''}`,
          onClick: isActive ? undefined : () => onSelect?.(index),
        })
      })}
    </div>
  )
}
