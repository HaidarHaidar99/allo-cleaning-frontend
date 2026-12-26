import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useSettings } from '../context/SettingsContext';
import { ShoppingCart, Menu, X, Search, Sun, Moon, Heart, ArrowRight, MessageCircle } from 'lucide-react';
import Logo from './Logo';
import { getWhatsAppUrl } from '../lib/item';
import '../styles/Navbar.css';

const Navbar = () => {
  const { cart } = useCart();
  const { favorites } = useFavorites();
  const { settings } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Dark mode state management
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  useEffect(() => {
    document.body.classList.toggle('dark-theme', darkMode);
    localStorage.setItem('theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  // Close menus whenever the route (or hash section) changes
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowMobileSearch(false);
  }, [location.pathname, location.hash]);

  // Lock page scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  const activePages = settings?.activePages || { home: true, products: true, services: true, contact: true };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    const encoded = encodeURIComponent(query);
    closeMobileMenu();
    setShowMobileSearch(false);
    navigate(`/?search=${encoded}`, { replace: location.pathname === '/' && !location.search });

    // Wait for the home sections to render, then bring services into view
    setTimeout(() => {
      const servicesEl = document.getElementById('services-section');
      if (servicesEl) {
        servicesEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 350);
  };

  const isHome = location.pathname === '/' && !location.hash;
  const isSection = (hash) => location.pathname === '/' && location.hash === hash;

  const handleNavClick = (sectionId, e) => {
    closeMobileMenu();
    if (location.pathname === '/') {
      e.preventDefault();
      // Keep the URL hash in sync so the active link state stays correct
      navigate({ pathname: '/', hash: `#${sectionId}` });
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const whatsappUrl = getWhatsAppUrl(
    settings?.whatsapp,
    "Hello Allo Cleaning! I'd like to book a cleaning service."
  );

  const navLinkClass = (active) => `nav-link${active ? ' is-active' : ''}`;

  const renderSectionLinks = () => (
    <>
      {activePages.services && (
        <li>
          <Link
            to="/#services-section"
            className={navLinkClass(isSection('#services-section'))}
            onClick={(e) => handleNavClick('services-section', e)}
          >
            Services
          </Link>
        </li>
      )}
      {activePages.products && (
        <li>
          <Link
            to="/#products-section"
            className={navLinkClass(isSection('#products-section'))}
            onClick={(e) => handleNavClick('products-section', e)}
          >
            Products
          </Link>
        </li>
      )}
      {activePages.contact && (
        <li>
          <Link
            to="/#contact-section"
            className={navLinkClass(isSection('#contact-section'))}
            onClick={(e) => handleNavClick('contact-section', e)}
          >
            Contact
          </Link>
        </li>
      )}
    </>
  );

  return (
    <nav className="navbar">
      <div className="container navbar-container">
        <div className="navbar-bar">
          {/* Mobile hamburger */}
          <button
            type="button"
            className="nav-burger"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Logo onClick={closeMobileMenu} />

          {/* Desktop links */}
          <ul className="nav-links">
            {activePages.home && (
              <li>
                <Link to="/" className={navLinkClass(isHome)}>Home</Link>
              </li>
            )}
            {renderSectionLinks()}
          </ul>

          {/* Desktop actions */}
          <div className="nav-actions">
            <form className="nav-search" onSubmit={handleSearchSubmit} role="search">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                placeholder="Search services, products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search services and products"
              />
              <button type="submit" aria-label="Search">
                <ArrowRight size={15} />
              </button>
            </form>

            <Link
              to="/favorites"
              className={`nav-icon-btn${location.pathname === '/favorites' ? ' is-active' : ''}`}
              aria-label={`Favorites (${favorites.length})`}
              title="Favorites"
            >
              <Heart size={19} />
              {favorites.length > 0 && <span className="nav-count nav-count--rose">{favorites.length}</span>}
            </Link>

            <Link
              to="/cart"
              className={`nav-icon-btn${location.pathname === '/cart' ? ' is-active' : ''}`}
              aria-label={`Cart (${cart.length})`}
              title="Cart"
            >
              <ShoppingCart size={19} />
              {cart.length > 0 && <span className="nav-count">{cart.length}</span>}
            </Link>

            <button
              type="button"
              className="nav-theme-btn"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              title={darkMode ? 'Light mode' : 'Dark mode'}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          {/* Mobile actions */}
          <div className="nav-mobile-actions">
            <button
              type="button"
              className="nav-icon-btn"
              onClick={() => setShowMobileSearch((open) => !open)}
              aria-label="Search"
            >
              <Search size={21} />
            </button>
            <Link
              to="/cart"
              className={`nav-icon-btn${location.pathname === '/cart' ? ' is-active' : ''}`}
              aria-label={`Cart (${cart.length})`}
              onClick={closeMobileMenu}
            >
              <ShoppingCart size={21} />
              {cart.length > 0 && <span className="nav-count">{cart.length}</span>}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={closeMobileMenu} aria-hidden="true" />
      )}
      <aside className={`mobile-drawer${mobileMenuOpen ? ' is-open' : ''}`} aria-hidden={!mobileMenuOpen}>
        <div className="drawer-head">
          <Logo onClick={closeMobileMenu} />
          <button type="button" className="drawer-close" onClick={closeMobileMenu} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <ul className="drawer-links">
          {activePages.home && (
            <li>
              <Link to="/" className={isHome ? 'is-active' : ''} onClick={closeMobileMenu}>Home</Link>
            </li>
          )}
          {renderSectionLinks()}
          <li>
            <Link to="/favorites" className={location.pathname === '/favorites' ? 'is-active' : ''} onClick={closeMobileMenu}>
              <span>Favorites</span>
              {favorites.length > 0 && <span className="nav-count nav-count--rose">{favorites.length}</span>}
            </Link>
          </li>
          <li>
            <Link to="/cart" className={location.pathname === '/cart' ? 'is-active' : ''} onClick={closeMobileMenu}>
              <span>Cart</span>
              {cart.length > 0 && <span className="nav-count">{cart.length}</span>}
            </Link>
          </li>
        </ul>

        <div className="drawer-foot">
          <button type="button" className="drawer-theme" onClick={toggleDarkMode}>
            <span>{darkMode ? 'Light mode' : 'Dark mode'}</span>
            <span className="drawer-theme-icon">{darkMode ? <Sun size={17} /> : <Moon size={17} />}</span>
          </button>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-whatsapp btn-block">
            <MessageCircle size={18} />
            Book on WhatsApp
          </a>
        </div>
      </aside>

      {/* Mobile search overlay */}
      {showMobileSearch && (
        <div
          className="mobile-search-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowMobileSearch(false);
          }}
        >
          <form className="mobile-search-box" onSubmit={handleSearchSubmit} role="search">
            <Search size={19} aria-hidden="true" />
            <input
              type="text"
              placeholder="Search services or products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus
              aria-label="Search services and products"
            />
            <button
              type="button"
              className="mobile-search-close"
              onClick={() => setShowMobileSearch(false)}
              aria-label="Close search"
            >
              <X size={18} />
            </button>
          </form>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
