import React from 'react';
import { Link } from 'react-router-dom';

// Brand logo: an ink tile with an asterisk spark and a cobalt dot, paired
// with a serif italic wordmark and a mono "cleaning co." caption.
const Logo = ({ onClick, light = false, className = '' }) => (
  <Link
    to="/"
    className={`brand-logo ${light ? 'is-light' : ''} ${className}`.trim()}
    onClick={onClick}
    aria-label="Allo Cleaning — home"
  >
    <span className="brand-mark" aria-hidden="true">
      <svg viewBox="0 0 40 40" width="40" height="40" focusable="false" role="presentation">
        <rect width="40" height="40" rx="6" fill="currentColor" />
        <path
          d="M20 6.5v27M6.5 20h27M10.5 10.5l19 19M29.5 10.5l-19 19"
          stroke="var(--brand-on-mark, #f3eee4)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="20" cy="20" r="4.8" fill="var(--brand-dot, #2735f5)" />
      </svg>
    </span>
    <span className="brand-word">
      <span className="brand-word-main">Allo</span>
      <span className="brand-word-sub">cleaning co.</span>
    </span>
  </Link>
);

export default Logo;
