import React from 'react';
import { Asterisk } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import '../styles/OffersBanner.css';

// Announcement ticker: active offers scroll continuously in an ink band.
// The list is rendered twice so the CSS marquee loops seamlessly; the second
// copy is hidden from assistive tech and from reduced-motion users.
const OffersBanner = () => {
  const { settings } = useSettings();

  const activeOffers = (settings?.offers || [])
    .filter((offer) => offer && offer.active && offer.text && offer.text.trim() !== '')
    .map((offer, index) => ({ id: offer.id || index, text: offer.text.trim() }));

  if (activeOffers.length === 0) return null;

  const renderGroup = (hidden) => (
    <div className="offers-group" aria-hidden={hidden || undefined}>
      {activeOffers.map((offer) => (
        <span className="offers-item" key={`${hidden ? 'dup' : 'main'}-${offer.id}`}>
          <Asterisk size={13} strokeWidth={2.6} aria-hidden="true" />
          {offer.text}
        </span>
      ))}
    </div>
  );

  const duration = Math.max(18, activeOffers.length * 9);

  return (
    <div className="offers-banner" role="status" aria-label="Current offers and announcements">
      <div className="offers-track" style={{ '--offers-duration': `${duration}s` }}>
        {renderGroup(false)}
        {renderGroup(true)}
      </div>
    </div>
  );
};

export default OffersBanner;
