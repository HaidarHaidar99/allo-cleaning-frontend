import React, { useState } from 'react';
import { Heart, MessageCircle, Eye } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useSettings } from '../context/SettingsContext';
import ItemDetailModal from './ItemDetailModal';
import { FALLBACK_IMAGE, getItemImage, openWhatsApp } from '../lib/item';
import '../styles/ServiceCard.css';

const ServiceCard = ({ service }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { settings } = useSettings();
  const [showModal, setShowModal] = useState(false);

  const { id, name, description } = service;
  const favorited = isFavorite(id);

  const openDetails = () => setShowModal(true);

  const handleEnquire = () => {
    openWhatsApp(
      settings.whatsapp,
      `Hello,\n\nI would like to request the following service:\n\nService: ${name}\n\nDescription:\n${description}\n\nThank you.`
    );
  };

  return (
    <>
      <article className="item-card">
        <div
          className="item-media"
          onClick={openDetails}
          role="button"
          tabIndex={0}
          aria-label={`View details for ${name}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openDetails();
            }
          }}
        >
          <img
            src={getItemImage(service)}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <span className="item-chip">{service.category || 'Service'}</span>
          <button
            type="button"
            className={`fav-btn${favorited ? ' is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(service);
            }}
            aria-label={favorited ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
            aria-pressed={favorited}
            title={favorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart size={17} fill={favorited ? 'currentColor' : 'none'} strokeWidth={2.2} />
          </button>
          <span className="item-view">
            <Eye size={15} />
            Quick view
          </span>
        </div>

        <div className="item-body">
          <h3 className="item-title">
            <button type="button" onClick={openDetails}>{name}</button>
          </h3>
          <p className="item-desc">{description}</p>

          <div className="item-foot">
            <span className="item-note">Tailored quote</span>
            <button type="button" className="item-cta" onClick={handleEnquire}>
              <MessageCircle size={16} />
              Enquire
            </button>
          </div>
        </div>
      </article>

      {showModal && (
        <ItemDetailModal
          item={service}
          isProduct={false}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export default ServiceCard;
