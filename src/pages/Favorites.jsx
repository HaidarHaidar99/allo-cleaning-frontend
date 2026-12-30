import React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import ProductCard from '../components/ProductCard';
import { Heart, ShoppingBag } from 'lucide-react';
import '../styles/Favorites.css';

// Services can no longer be favorited — favorites holds saved products only.
const Favorites = () => {
  const { favorites } = useFavorites();

  return (
    <div className="favorites-page animate-fade-in">
      <div className="container">
        <header className="fav-head">
          <span className="eyebrow eyebrow--rose">
            <Heart size={13} fill="currentColor" />
            Saved for later
          </span>
          <h1 className="page-title">
            Your favorites
            {favorites.length > 0 && <span className="fav-title-count">{favorites.length}</span>}
          </h1>
          <p className="page-sub">
            Products you loved, in one place. Add them to your cart or ask about any of
            them on WhatsApp in one tap.
          </p>
        </header>

        {favorites.length > 0 ? (
          <div className="catalog-grid">
            {favorites.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        ) : (
          <div className="empty-state fav-empty">
            <div className="empty-state-icon is-rose">
              <Heart size={30} />
            </div>
            <h3>No favorites yet</h3>
            <p>Tap the heart on any product to keep it here for later.</p>
            <div className="empty-state-actions">
              <Link to="/#products-section" className="btn btn-primary btn-small">
                <ShoppingBag size={15} />
                Browse products
              </Link>
              <Link to="/services" className="btn btn-outline btn-small">
                Explore services
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
