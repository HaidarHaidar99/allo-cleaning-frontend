import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { PackageSearch, RotateCcw, AlertCircle, SearchX, X, ArrowRight } from 'lucide-react';
import ServiceCard from './ServiceCard';
import ProductCard from './ProductCard';
import { getProducts, getServices } from '../lib/api';
import { useMediaQuery } from '../lib/useMediaQuery';

// Home preview limits: 3 products / 2 services on desktop, 1 of each on mobile.
// When there are more items than the limit, a "View all" button links to the
// full listing page (/products or /services), which shows everything.
const PRODUCT_DESKTOP_LIMIT = 3;
const SERVICE_DESKTOP_LIMIT = 2;
const MOBILE_LIMIT = 1;

const CatalogBrowser = ({ kind = 'service', preview = false }) => {
  const isProduct = kind === 'product';
  const label = isProduct ? 'product' : 'service';
  const labelPlural = isProduct ? 'Products' : 'Services';
  const isMobile = useMediaQuery('(max-width: 760px)');

  const previewLimit = isProduct
    ? (isMobile ? MOBILE_LIMIT : PRODUCT_DESKTOP_LIMIT)
    : (isMobile ? MOBILE_LIMIT : SERVICE_DESKTOP_LIMIT);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');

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

  // Category chips (products only)
  const categories = useMemo(() => {
    if (!isProduct) return ['All'];
    const unique = new Set();
    items.forEach((item) => {
      if (item.category && String(item.category).trim()) {
        unique.add(String(item.category).trim());
      }
    });
    return ['All', ...Array.from(unique)];
  }, [items, isProduct]);

  // If the selected category disappears (e.g. after a refresh), fall back to All
  useEffect(() => {
    if (category !== 'All' && !categories.includes(category)) {
      setCategory('All');
    }
  }, [categories, category]);

  const filteredItems = useMemo(() => {
    let list = [...items];

    if (isProduct && category !== 'All') {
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

    if (isProduct) {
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
    }

    return list;
  }, [items, isProduct, category, searchQuery, sortBy]);

  const visibleItems = preview ? filteredItems.slice(0, previewLimit) : filteredItems;
  const previewHasMore = preview && filteredItems.length > previewLimit;

  const viewAllHref = `/${isProduct ? 'products' : 'services'}${
    searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''
  }`;

  const skeletonCount = preview ? previewLimit : 6;

  const clearSearch = () => {
    navigate(location.pathname, { replace: true });
  };

  const resetFilters = () => {
    setCategory('All');
    setSortBy('recommended');
    if (searchQuery) clearSearch();
  };

  if (loading) {
    return (
      <div
        className={`catalog-grid${isProduct ? '' : ' catalog-grid--services'}`}
        aria-busy="true"
        aria-label={`Loading ${labelPlural.toLowerCase()}`}
      >
        {Array.from({ length: skeletonCount }).map((_, index) => (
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
      {isProduct && (
        <div className="catalog-toolbar">
          <div className="chip-row" role="group" aria-label="Filter products by category">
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
              aria-label="Sort products"
            >
              <option value="recommended">Recommended</option>
              <option value="newest">Newest first</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
            </select>
          </div>
        </div>
      )}

      {searchQuery && (
        <div className="catalog-search-note">
          <span>
            {filteredItems.length} {filteredItems.length === 1 ? 'result' : 'results'} for “{searchQuery}”
          </span>
          <button type="button" onClick={clearSearch}>
            <X size={14} />
            Clear search
          </button>
        </div>
      )}

      {filteredItems.length > 0 ? (
        <>
          <div className={`catalog-grid${isProduct ? '' : ' catalog-grid--services'}`}>
            {visibleItems.map((item) =>
              isProduct
                ? <ProductCard key={item.id} product={item} />
                : <ServiceCard key={item.id} service={item} />
            )}
          </div>

          {previewHasMore && (
            <div className="catalog-view-all">
              <Link to={viewAllHref} className="btn btn-outline">
                View all {labelPlural.toLowerCase()}
                <ArrowRight size={17} />
              </Link>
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
              ? `Nothing matched “${searchQuery}”. Try a different word or clear the search.`
              : 'We could not find anything matching the selected filters. Try resetting them.'}
          </p>
          <div className="empty-state-actions">
            <button type="button" className="btn btn-primary btn-small" onClick={resetFilters}>
              <RotateCcw size={15} />
              {searchQuery ? 'Clear search' : 'Reset filters'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default CatalogBrowser;
