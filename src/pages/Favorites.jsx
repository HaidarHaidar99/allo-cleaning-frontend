import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import ServiceCard from '../components/ServiceCard';
import ProductCard from '../components/ProductCard';
import { Heart, Sparkles, ShoppingBag } from 'lucide-react';
import { isProductItem } from '../lib/item';
import '../styles/Favorites.css';

const Favorites = () => {
  const { favorites } = useFavorites();
  const [tab, setTab] = useState('all');

  const groups = useMemo(() => {
    const products = favorites.filter(isProductItem);
    const services = favorites.filter((item) => !isProductItem(item));
    return { products, services };
  }, [favorites]);

  const tabs = [
    { id: 'all', label: 'All', count: favorites.length },
    { id: 'service', label: 'Services', count: groups.services.length },
    { id: 'product', label: 'Products', count: groups.products.length },
  ];

  const visibleItems =
    tab === 'all' ? favorites : tab === 'product' ? groups.products : groups.services;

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
            Everything you loved, in one place. Add products to your cart or ask about a
            service in one tap.
          </p>
        </header>

        {favorites.length > 0 ? (
          <>
            <div className="fav-tabs" role="tablist" aria-label="Filter favorites">
              {tabs.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  className={`fav-tab${tab === item.id ? ' is-active' : ''}`}
                  onClick={() => setTab(item.id)}
                >
                  {item.label}
                  <span>{item.count}</span>
                </button>
              ))}
            </div>

            {visibleItems.length > 0 ? (
              <div className="catalog-grid">
                {visibleItems.map((item) =>
                  isProductItem(item) ? (
                    <ProductCard key={item.id} product={item} />
                  ) : (
                    <ServiceCard key={item.id} service={item} />
                  )
                )}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon is-rose">
                  {tab === 'product' ? <ShoppingBag size={28} /> : <Sparkles size={28} />}
                </div>
                <h3>No {tab === 'product' ? 'products' : 'services'} saved yet</h3>
                <p>
                  You have not hearted any {tab === 'product' ? 'products' : 'services'} yet.
                  Keep browsing and tap the heart to save them here.
                </p>
                <div className="empty-state-actions">
                  <button type="button" className="btn btn-primary btn-small" onClick={() => setTab('all')}>
                    Show all favorites
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="empty-state fav-empty">
            <div className="empty-state-icon is-rose">
              <Heart size={30} />
            </div>
            <h3>No favorites yet</h3>
            <p>Tap the heart on any service or product to keep it here for later.</p>
            <div className="empty-state-actions">
              <Link to="/#services-section" className="btn btn-primary btn-small">
                Explore services
              </Link>
              <Link to="/#products-section" className="btn btn-outline btn-small">
                Browse products
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
