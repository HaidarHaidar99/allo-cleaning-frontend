import React, { useState, useEffect } from 'react';
import { Megaphone } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import '../styles/OffersBanner.css';

const OffersBanner = () => {
  const { settings } = useSettings();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fade, setFade] = useState(true);

  const activeOffers = (settings?.offers || []).filter(
    (offer) => offer && offer.active && offer.text && offer.text.trim() !== ''
  );
  const offerCount = activeOffers.length;

  useEffect(() => {
    if (offerCount <= 1) return undefined;

    let swapTimer;

    const interval = setInterval(() => {
      setFade(false);
      swapTimer = setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % offerCount);
        setFade(true);
      }, 280);
    }, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(swapTimer);
    };
  }, [offerCount]);

  // Keep the index valid if the admin removes offers while the page is open
  useEffect(() => {
    if (currentIndex >= offerCount && offerCount > 0) {
      setCurrentIndex(0);
    }
  }, [currentIndex, offerCount]);

  if (offerCount === 0) return null;

  const currentOffer = activeOffers[currentIndex] || activeOffers[0];

  return (
    <div className="offers-banner" role="status" aria-live="polite">
      <span className="offers-icon" aria-hidden="true">
        <Megaphone size={14} />
      </span>
      <span className={`offer-text ${fade ? 'is-visible' : 'is-hidden'}`}>{currentOffer.text}</span>
      {offerCount > 1 && (
        <span className="offers-dots" aria-hidden="true">
          {activeOffers.map((offer, index) => (
            <i key={offer.id || index} className={index === currentIndex ? 'is-active' : ''} />
          ))}
        </span>
      )}
    </div>
  );
};

export default OffersBanner;
