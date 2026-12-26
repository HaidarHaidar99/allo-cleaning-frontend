import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { PackageSearch, RotateCcw, AlertCircle, SearchX } from 'lucide-react';
import ServiceCard from './ServiceCard';
import ProductCard from './ProductCard';
import { getProducts, getServices } from '../lib/api';

const PAGE_SIZE = 6;

const CatalogBrowser = ({ kind = 'service' }) => {
  const isProduct = kind === 'product';
  const label = isProduct ? 'product' : 'service';
  const labelPlural = isProduct ? 'Products' : 'Services';

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchQuery = (searchParams.get('search') || '').trim();

  // Load once from the shared catalog cache (deduped with Cart/Favorites
  // contexts and any other section on the page).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');

    const load = isProduct ? getProducts : getServices;

    load()
      .then((data) => {
        if (cancelled) return;
        setItems(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error(`Error fetching ${labelPlural.toLowerCase()}:`, err);
        setItems([]);
        setError('We could not load the catalog right now.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, [isProduct, labelPlural, reloadKey]);

  // Category chips derived from the data
  const categories = useMemo(() => {
    const unique = new Set();
    items.forEach((item) => {
      if (item.category && String(item.category).trim()) {
        unique.add(String(item.category).trim());
      }
    });
    return ['All', ...Array.from(unique)];
  }, [items]);

  // If the selected category disappears (e.g. after a refresh), fall back to All
  useEffect(() => {
    if (category !== 'All' && !categories.includes(category)) {
      setCategory('All');
    }
  }, [categories, category]);

  const filteredItems = useMemo(() => {
    let list = [...items];

    if (category !== 'All') {
      list = list.filter((item) => String(item.category || '').trim() === category);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) =>
        [item.name, item.category, item.description].some(
          (value) => typeof value === 'string' && value.toLowerCase().includes(q)
        )
      );
    }

    const priceOf = (item) => {
      const value = parseFloat(item.price);
      return Number.isFinite(value) ? value : 0;
    };
    const nameOf = (item) => String(item.name || '').toLowerCase();

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => priceOf(a) - priceOf(b));
        break;
      case 'price-desc':
        list.sort((a, b) => priceOf(b) - priceOf(a));
        break;
      case 'name-asc':
        list.sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
        break;
      case 'name-desc':
        list.sort((a, b) => nameOf(b).localeCompare(nameOf(a)));
        break;
      case 'newest':
        list.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
        break;
      default:
        break;
    }

    return list;
  }, [items, category, searchQuery, sortBy]);

  // Reset pagination whenever the result set changes shape
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [category, searchQuery, sortBy, items]);

  const visibleItems = filteredItems.slice(0, visibleCount);
  const remaining = filteredItems.length - visibleItems.length;
  const hasActiveFilters = category !== 'All' || sortBy !== 'recommended' || Boolean(searchQuery);

  const resetFilters = () => {
    setCategory('All');
    setSortBy('recommended');
    if (searchQuery) {
      navigate(location.pathname, { replace: true });
    }
  };

  if (loading) {
    return (
      <div className="catalog-grid" aria-busy="true" aria-label={`Loading ${labelPlural.toLowerCase()}`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div className="skeleton-card" key={index}>
            <div className="sk sk-media" />
            <div className="sk-body">
              <div className="sk sk-line is-title" />
              <div className="sk sk-line" />
              <div className="sk sk-line is-short" />
              <div className="sk sk-line is-pill" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          <AlertCircle size={30} />
        </div>
        <h3>Something went wrong</h3>
        <p>{error} Please check your connection and try again.</p>
        <div className="empty-state-actions">
          <button type="button" className="btn btn-primary btn-small" onClick={() => setReloadKey((key) => key + 1)}>
            <RotateCcw size={15} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">
          {isProduct ? <PackageSearch size={30} /> : <SearchX size={30} />}
        </div>
        <h3>No {labelPlural.toLowerCase()} yet</h3>
        <p>New {labelPlural.toLowerCase()} will appear here as soon as they are added. Check back soon!</p>
      </div>
    );
  }

  return (
    <>
      <div className="catalog-toolbar">
        <div className="chip-row" role="group" aria-label={`Filter ${labelPlural.toLowerCase()} by category`}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-chip${category === cat ? ' is-active' : ''}`}
              onClick={() => setCategory(cat)}
              aria-pressed={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="catalog-tools">
          <span className="catalog-count" aria-live="polite">
            {filteredItems.length} {filteredItems.length === 1 ? label : labelPlural.toLowerCase()}
          </span>
          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label={`Sort ${labelPlural.toLowerCase()}`}
          >
            <option value="recommended">Recommended</option>
            <option value="newest">Newest first</option>
            {isProduct && <option value="price-asc">Price: Low to High</option>}
            {isProduct && <option value="price-desc">Price: High to Low</option>}
            <option value="name-asc">Name: A to Z</option>
            <option value="name-desc">Name: Z to A</option>
          </select>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <>
          <div className="catalog-grid">
            {visibleItems.map((item) =>
              isProduct
                ? <ProductCard key={item.id} product={item} />
                : <ServiceCard key={item.id} service={item} />
            )}
          </div>

          {remaining > 0 && (
            <div className="catalog-more">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
              >
                Show more
              </button>
              <small>Showing {visibleItems.length} of {filteredItems.length}</small>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">
            <SearchX size={30} />
          </div>
          <h3>No {labelPlural.toLowerCase()} match your search</h3>
          <p>
            {searchQuery
              ? `Nothing matched “${searchQuery}”. Try a different word or clear your filters.`
              : 'We could not find anything matching the selected filters. Try resetting them.'}
          </p>
          {hasActiveFilters && (
            <div className="empty-state-actions">
              <button type="button" className="btn btn-primary btn-small" onClick={resetFilters}>
                <RotateCcw size={15} />
                Reset filters
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};

export default CatalogBrowser;
