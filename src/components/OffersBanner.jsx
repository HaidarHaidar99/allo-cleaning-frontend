import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import '../styles/OffersBanner.css';

// Announcement ticker: active offers scroll continuously in a slim band.
//
// One "group" holds all active offers and is repeated as many times as needed
// to cover the band width, then the track scrolls by exactly one group width
// and loops. That way there is never a gap or an end to the strip — the last
// offer is followed immediately by the first one again. Extra copies are
// hidden from assistive tech and from reduced-motion users.
const OffersBanner = () => {
  const { settings } = useSettings();
  const bannerRef = useRef(null);
  const groupRef = useRef(null);
  const [layout, setLayout] = useState({ copies: 2, shift: 0 });

  const activeOffers = useMemo(
    () => (settings?.offers || [])
      .filter((offer) => offer && offer.active && offer.text && offer.text.trim() !== '')
      .map((offer, index) => ({ id: offer.id || index, text: offer.text.trim() })),
    [settings?.offers]
  );

  const hasOffers = activeOffers.length > 0;
  const signature = activeOffers.map((offer) => offer.text).join('|');

  // Measure one group and the band, then decide how many copies are needed
  useEffect(() => {
    if (!hasOffers) return undefined;

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const banner = bannerRef.current;
        const group = groupRef.current;
        if (!banner || !group) return;

        const groupWidth = group.getBoundingClientRect().width;
        const bannerWidth = banner.getBoundingClientRect().width;
        if (groupWidth < 1) return;

        // While the track moves left by one group, the remaining copies must
        // still cover the full band width.
        const copies = Math.max(2, Math.ceil((bannerWidth + groupWidth) / groupWidth) + 1);
        setLayout((prev) => (
          prev.copies === copies && Math.abs(prev.shift - groupWidth) < 0.5
            ? prev
            : { copies, shift: groupWidth }
        ));
      });
    };

    measure();
    window.addEventListener('resize', measure);

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => { if (!cancelled) measure(); }).catch(() => {});
    }

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', measure);
    };
  }, [signature, hasOffers]);

  if (!hasOffers) return null;

  // Keep the loop at a comfortable speed no matter how many offers exist
  const duration = Math.max(18, activeOffers.length * 9);

  return (
    <div className="offers-banner" ref={bannerRef} role="status" aria-label="Current offers and announcements">
      <div
        className="offers-track"
        style={{
          '--offers-shift': layout.shift ? `-${layout.shift}px` : '-50%',
          '--offers-duration': `${duration}s`,
        }}
      >
        {Array.from({ length: layout.copies }).map((_, copyIndex) => (
          <div
            className="offers-group"
            key={copyIndex}
            ref={copyIndex === 0 ? groupRef : undefined}
            aria-hidden={copyIndex > 0 ? 'true' : undefined}
          >
            {activeOffers.map((offer) => (
              <span className="offers-item" key={`${copyIndex}-${offer.id}`}>
                <Sparkles size={14} strokeWidth={2.4} aria-hidden="true" />
                {offer.text}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default OffersBanner;
