'use client';

import React, { useState, useMemo } from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface DashboardDataTableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchFilterKey?: (row: T) => string;
  title?: string;
  actionButton?: React.ReactNode;
  emptyMessage?: string;
}

export function DashboardDataTable<T extends { id?: string | number }>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  searchFilterKey,
  title,
  actionButton,
  emptyMessage = 'No records found matching criteria.',
}: DashboardDataTableProps<T>) {
  const [query, setQuery] = useState('');

  const filteredData = useMemo(() => {
    if (!query.trim() || !searchFilterKey) return data;
    const q = query.toLowerCase();
    return data.filter((row) => searchFilterKey(row).toLowerCase().includes(q));
  }, [data, query, searchFilterKey]);

  return (
    <div
      style={{
        background: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
        overflow: 'hidden',
      }}
    >
      {/* Table Toolbar */}
      {(title || searchFilterKey || actionButton) && (
        <div
          style={{
            padding: '1.1rem 1.4rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          {title && (
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#001533', margin: 0 }}>
              {title}{' '}
              <span style={{ fontSize: '0.8rem', fontWeight: 500, color: '#64748b' }}>
                ({filteredData.length})
              </span>
            </h3>
          )}

          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
            {searchFilterKey && (
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  placeholder={searchPlaceholder}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{
                    padding: '0.45rem 1rem 0.45rem 2rem',
                    fontSize: '0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    outline: 'none',
                    width: '220px',
                  }}
                />
                <span
                  style={{
                    position: 'absolute',
                    left: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '0.8rem',
                    color: '#94a3b8',
                  }}
                >
                  🔍
                </span>
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    style={{
                      position: 'absolute',
                      right: '0.5rem',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      color: '#94a3b8',
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            )}
            {actionButton}
          </div>
        </div>
      )}

      {/* Table Container */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    padding: '0.75rem 1.25rem',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#475569',
                    width: col.width,
                    textAlign: col.align || 'left',
                  }}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((row, rowIdx) => (
                <tr
                  key={row.id || rowIdx}
                  style={{
                    borderBottom: '1px solid #f1f5f9',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      style={{
                        padding: '0.9rem 1.25rem',
                        color: '#1e293b',
                        textAlign: col.align || 'left',
                        verticalAlign: 'middle',
                      }}
                    >
                      {col.render ? col.render(row) : (row as any)[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    padding: '3rem 1.5rem',
                    textAlign: 'center',
                    color: '#64748b',
                    fontSize: '0.9rem',
                  }}
                >
                  <div style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>📋</div>
                  <div>{emptyMessage}</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
