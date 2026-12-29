import React, { useId } from 'react';
import { Link } from 'react-router-dom';

// Brand logo: a water droplet with a sparkle inside a teal gradient tile,
// paired with a stacked lowercase wordmark ("allo" / "cleaning").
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
            <linearGradient id={gradientId} x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
              <stop stopColor="#3ee8c0" />
              <stop offset="0.55" stopColor="#10a58b" />
              <stop offset="1" stopColor="#0a6f5d" />
            </linearGradient>
          </defs>
          <rect x="1" y="1" width="46" height="46" rx="15" fill={`url(#${gradientId})`} />
          <rect x="1" y="1" width="46" height="46" rx="15" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
          <path
            d="M23 11.2s-10.2 11-10.2 18.4a10.2 10.2 0 0 0 20.4 0c0-7.4-10.2-18.4-10.2-18.4Z"
            fill="#ffffff"
            fillOpacity="0.96"
          />
          <path
            d="M18.6 29.4a4.7 4.7 0 0 0 4 4.5"
            fill="none"
            stroke="#0f9d84"
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M37.2 6.6l1.7 4.4 4.4 1.7-4.4 1.7-1.7 4.4-1.7-4.4-4.4-1.7 4.4-1.7 1.7-4.4Z"
            fill="#d8f36b"
            stroke="#08201c"
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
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
