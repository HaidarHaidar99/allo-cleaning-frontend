import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

const Logo = ({ onClick, light = false, className = '' }) => (
  <Link
    to="/"
    className={`brand-logo ${light ? 'is-light' : ''} ${className}`.trim()}
    onClick={onClick}
    aria-label="Allo Cleaning — home"
  >
    <span className="brand-mark" aria-hidden="true">
      <Sparkles size={19} strokeWidth={2.6} />
    </span>
    <span className="brand-word">
      Allo<span>Cleaning</span>
    </span>
  </Link>
);

export default Logo;
