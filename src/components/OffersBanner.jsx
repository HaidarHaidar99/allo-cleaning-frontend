import React from 'react';
import { Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import '../styles/OffersBanner.css';

// Announcement ticker: active offers scroll continuously in a slim band.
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
          <Sparkles size={14} strokeWidth={2.4} aria-hidden="true" />
          {offer.text}
        </span>
      ))}
    </div>
  );

  // Keep the loop at a comfortable speed no matter how many offers exist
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
