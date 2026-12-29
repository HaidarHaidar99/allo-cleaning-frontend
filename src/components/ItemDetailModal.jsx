import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Heart, MessageCircle, ShoppingBag, Minus, Plus } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { FALLBACK_IMAGE, formatPrice, getItemImage, hasPrice, openWhatsApp } from '../lib/item';

const ItemDetailModal = ({ item, isProduct = false, onClose }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart, incrementItem, decrementItem, getQuantity } = useCart();
  const { settings } = useSettings();

  // Lock body scroll and close on Escape while the dialog is mounted
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!item) return null;

  const { id, name, category, description } = item;
  const favorited = isFavorite(id);
  const quantity = getQuantity(id);
  const kindLabel = isProduct ? 'product' : 'service';

  const handleContactUs = () => {
    openWhatsApp(
      settings.whatsapp,
      `Hello,\n\nI would like to inquire about the following ${kindLabel}:\n\nName: ${name}\n${category ? `Category: ${category}\n` : ''}\nDescription:\n${description}\n\nThank you.`
    );
  };

  return createPortal(
    <div className="item-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="item-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="item-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="item-modal-close" onClick={onClose} aria-label="Close details">
          <X size={18} />
        </button>

        <div className="item-modal-media">
          <img
            src={getItemImage(item)}
            alt={name}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
          />
          <span className="item-chip">{category || (isProduct ? 'Product' : 'Service')}</span>
          <button
            type="button"
            className={`fav-btn${favorited ? ' is-active' : ''}`}
            onClick={() => toggleFavorite(item)}
            aria-label={favorited ? `Remove ${name} from favorites` : `Save ${name} to favorites`}
            aria-pressed={favorited}
          >
            <Heart size={17} fill={favorited ? 'currentColor' : 'none'} strokeWidth={2.2} />
          </button>
        </div>

        <div className="item-modal-body">
          <span className="eyebrow">{isProduct ? 'Product' : 'Service'}</span>
          <h2 id="item-modal-title">{name}</h2>

          {isProduct && hasPrice(item) && (
            <div className="item-modal-price">{formatPrice(item.price)}</div>
          )}

          <p>{description}</p>

          <div className="item-modal-actions">
            {isProduct && (
              quantity > 0 ? (
                <div className="item-modal-qty">
                  <span>In your cart</span>
                  <div className="qty-stepper qty-stepper--lg" role="group" aria-label={`Quantity of ${name}`}>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => decrementItem(id)}
                      aria-label={quantity === 1 ? `Remove ${name} from cart` : 'Decrease quantity'}
                    >
                      <Minus size={16} strokeWidth={2.6} />
                    </button>
                    <span className="qty-value" key={quantity}>{quantity}</span>
                    <button
                      type="button"
                      className="qty-btn qty-btn--plus"
                      onClick={() => incrementItem(id)}
                      aria-label="Increase quantity"
                    >
                      <Plus size={16} strokeWidth={2.6} />
                    </button>
                  </div>
                </div>
              ) : (
                <button type="button" className="btn btn-primary btn-block" onClick={() => addToCart(item, 1)}>
                  <ShoppingBag size={17} />
                  Add to cart
                </button>
              )
            )}
            <button type="button" className="btn btn-whatsapp btn-block" onClick={handleContactUs}>
              <MessageCircle size={17} />
              Enquire on WhatsApp
            </button>
          </div>

          <p className="item-modal-note">
            No payment online — we confirm every detail with you on WhatsApp.
          </p>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ItemDetailModal;
