import React from 'react';

/** Show/hide password icon. The surrounding button carries the accessible label. */
export const EyeIcon: React.FC<{ visible: boolean }> = ({ visible }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ display: 'block' }}
  >
    <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
    <circle cx="12" cy="12" r="3" />
    {visible && <line x1="3" y1="3" x2="21" y2="21" />}
  </svg>
);
