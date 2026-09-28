import React from 'react'

export function DataTable({ columns, data, onSort, className = '' }) {
  return (
    <div className={`table-glass-wrap ${className}`}>
      <div className="overflow-x-auto">
        <table className="table-glass">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.header} className={column.className || ''} onClick={() => onSort?.(column.accessor, null)} style={onSort ? { cursor: 'pointer' } : undefined}>
                  <span className="inline-flex items-center gap-1">
                    {column.header}
                    {onSort && <svg className="h-3 w-3 opacity-40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 9l6 6 6-6" /></svg>}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((column) => (
                  <td key={column.accessor} className={column.className || ''}>{row[column.accessor]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
