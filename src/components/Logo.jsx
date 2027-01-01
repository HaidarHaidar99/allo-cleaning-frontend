import React, { useId } from 'react';
import { Link } from 'react-router-dom';

// Brand logo: three glossy bubbles (white, cream and butter yellow) inside a
// rounded terracotta tile, next to the stacked "allo / cleaning" wordmark.
const Logo = ({ onClick, light = false, className = '' }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gradientId = `allo-logo-gradient-${uid}`;

  return (
    <Link
      to="/"
      className={`brand-logo ${light ? 'is-light' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-label="Allo Cleaning — home"
    >
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44" focusable="false" role="presentation">
          <defs>
            <linearGradient id={gradientId} x1="6" y1="4" x2="42" y2="46" gradientUnits="userSpaceOnUse">
              <stop stopColor="#ff9d7a" />
              <stop offset="0.55" stopColor="#e0593a" />
              <stop offset="1" stopColor="#b93e25" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="46" height="46" rx="15" fill={`url(#${gradientId})`} />
          <rect x="1" y="1" width="46" height="46" rx="15" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
          <circle cx="19" cy="28.5" r="10" fill="#ffffff" />
          <circle cx="15.4" cy="24.6" r="2.6" fill="#ffe1d4" />
          <circle cx="31.5" cy="18.5" r="6.6" fill="#ffe0d2" fillOpacity="0.95" />
          <circle cx="29.2" cy="16" r="1.8" fill="#ffffff" fillOpacity="0.9" />
          <circle cx="34" cy="33" r="4.2" fill="#f6b73c" />
        </svg>
      </span>
      <span className="brand-word">
        <span className="brand-word-main">allo</span>
        <span className="brand-word-sub">cleaning</span>
      </span>
    </Link>
  );
};

export default Logo;
