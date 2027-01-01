import React, { useState } from 'react';
import { Heart, MessageCircle, ShoppingBag, Minus, Plus } from 'lucide-react';
import { useFavorites } from '../context/FavoritesContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import ItemDetailModal from './ItemDetailModal';
import { FALLBACK_IMAGE, formatPrice, getItemImage, hasPrice, openWhatsApp } from '../lib/item';
import '../styles/ServiceCard.css';
import '../styles/ProductCard.css';

const ProductCard = ({ product }) => {
  const { toggleFavorite, isFavorite } = useFavorites();
  const { addToCart, incrementItem, decrementItem, getQuantity } = useCart();
  const { settings } = useSettings();
  const [showModal, setShowModal] = useState(false);

  const { id, name, description } = product;
  const favorited = isFavorite(id);
  const quantity = getQuantity(id);

  const openDetails = () => setShowModal(true);

  const handleEnquire = () => {
    openWhatsApp(
      settings.whatsapp,
      `Hello,\n\nI would like to inquire about the following product:\n\nProduct: ${name}\n\nDescription:\n${description}\n\nThank you.`
    );
  };

  return (
    <>
      <article className={`product-card${quantity > 0 ? ' is-in-cart' : ''}`}>
        <div
          className="product-media"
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
        </div>

        <div className="product-body">
          <span className="product-cat">{product.category || 'Product'}</span>
          <div className="product-head">
            <h3 className="product-title">
              <button type="button" onClick={openDetails}>{name}</button>
            </h3>
            <span className="product-price">
              {hasPrice(product) ? formatPrice(product.price) : 'On request'}
            </span>
          </div>
          <p className="product-desc">{description}</p>

          <div className="product-foot">
            {quantity > 0 ? (
              <div className="qty-stepper product-stepper" role="group" aria-label={`Quantity of ${name} in cart`}>
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => decrementItem(id)}
                  aria-label={quantity === 1 ? `Remove ${name} from cart` : `Decrease quantity of ${name}`}
                  title={quantity === 1 ? 'Remove from cart' : 'Decrease quantity'}
                >
                  <Minus size={15} strokeWidth={2.6} />
                </button>
                <span className="qty-value" key={quantity}>{quantity}</span>
                <button
                  type="button"
                  className="qty-btn qty-btn--plus"
                  onClick={() => incrementItem(id)}
                  aria-label={`Increase quantity of ${name}`}
                  title="Increase quantity"
                >
                  <Plus size={15} strokeWidth={2.6} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                className="add-cart-btn"
                onClick={() => addToCart(product, 1)}
              >
                <ShoppingBag size={16} />
                Add to cart
              </button>
            )}

            <button
              type="button"
              className="product-ask"
              onClick={handleEnquire}
              aria-label={`Ask about ${name} on WhatsApp`}
              title="Ask on WhatsApp"
            >
              <MessageCircle size={17} />
            </button>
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
