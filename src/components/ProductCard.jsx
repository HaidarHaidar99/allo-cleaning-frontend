import React, { useState } from 'react';
import { Heart, MessageCircle, Eye, ShoppingBag, Check } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import ItemDetailModal from './ItemDetailModal';
import { FALLBACK_IMAGE, formatPrice, getItemImage, hasPrice, openWhatsApp } from '../lib/item';
import '../styles/ServiceCard.css';

const ProductCard = ({ product }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart, removeFromCart, isInCart } = useCart();
  const { settings } = useSettings();
  const [showModal, setShowModal] = useState(false);

  const { id, name, description } = product;
  const favorited = isFavorite(id);
  const inCart = isInCart(id);

  const openDetails = () => setShowModal(true);

  const handleEnquire = () => {
    openWhatsApp(
      settings.whatsapp,
      `Hello,\n\nI would like to inquire about the following product:\n\nProduct: ${name}\n\nDescription:\n${description}\n\nThank you.`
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
            src={getItemImage(product)}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <span className="item-chip">{product.category || 'Product'}</span>
          <button
            type="button"
            className={`fav-btn${favorited ? ' is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleFavorite(product);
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
            <div className="item-price">
              <small>{hasPrice(product) ? 'Price' : 'Quote'}</small>
              <strong>{hasPrice(product) ? formatPrice(product.price) : 'On request'}</strong>
            </div>

            <div className="item-foot-actions">
              <button
                type="button"
                className={`cart-btn${inCart ? ' is-added' : ''}`}
                onClick={() => (inCart ? removeFromCart(id) : addToCart(product))}
                title={inCart ? 'Remove from cart' : 'Add to cart'}
                aria-pressed={inCart}
              >
                {inCart ? <Check size={16} /> : <ShoppingBag size={16} />}
                {inCart ? 'Added' : 'Add'}
              </button>
              <button
                type="button"
                className="item-cta item-cta--icon"
                onClick={handleEnquire}
                aria-label={`Ask about ${name} on WhatsApp`}
                title="Ask on WhatsApp"
              >
                <MessageCircle size={17} />
              </button>
            </div>
          </div>
        </div>
      </article>

      {showModal && (
        <ItemDetailModal
          item={product}
          isProduct={true}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
};

export default ProductCard;
