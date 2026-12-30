import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { FALLBACK_IMAGE, getItemImage } from '../lib/item';
import '../styles/ServiceCard.css';

// Large editorial service card. The whole card links to the service's full
// detail page — no quick-view modal, no favorite button, no filter.
const ServiceCard = ({ service }) => {
  const { id, name, description } = service;

  return (
    <Link
      to={`/services/${encodeURIComponent(id)}`}
      className="service-card-lg"
      aria-label={`View full details for ${name}`}
    >
      <div className="service-card-media">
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
        <span className="service-card-tag">
          <Sparkles size={13} />
          Service
        </span>
      </div>

      <div className="service-card-body">
        <h3 className="service-card-title">{name}</h3>
        <p className="service-card-desc">{description}</p>
        <span className="service-card-cta">
          View service
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  );
};

export default ServiceCard;
