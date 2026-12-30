import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useFavorites } from '../context/FavoritesContext';
import { useSettings } from '../context/SettingsContext';
import {
  ShoppingCart, Menu, X, Search, Sun, Moon, Heart, ArrowRight, ArrowUpRight, MessageCircle,
  House, Sparkles, ShoppingBag, Phone,
} from 'lucide-react';
import Logo from './Logo';
import { getWhatsAppUrl } from '../lib/item';
import '../styles/Navbar.css';

const Navbar = () => {
  const { cartCount } = useCart();
  const { favorites } = useFavorites();
  const { settings } = useSettings();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cartBump, setCartBump] = useState(0);
  const prevCartCount = useRef(cartCount);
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

  // Play the cart "bump" animation whenever the number of items grows
  useEffect(() => {
    if (cartCount > prevCartCount.current) {
      setCartBump((n) => n + 1);
      const timer = setTimeout(() => setCartBump(0), 720);
      prevCartCount.current = cartCount;
      return () => clearTimeout(timer);
    }
    prevCartCount.current = cartCount;
    return undefined;
  }, [cartCount]);

  // Close the drawer whenever the route (or hash section) changes
  useEffect(() => {
    setMobileMenuOpen(false);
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
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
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
  const bumpClass = cartBump ? ' is-bumping' : '';

  const sectionLinks = [
    activePages.services && { to: '/#services-section', label: 'Services', icon: <Sparkles size={18} />, active: isSection('#services-section') },
    activePages.products && { to: '/#products-section', label: 'Products', icon: <ShoppingBag size={18} />, active: isSection('#products-section') },
    activePages.contact && { to: '/#contact-section', label: 'Contact', icon: <Phone size={18} />, active: isSection('#contact-section') },
  ].filter(Boolean);

  return (
    <nav className="navbar">
      <div className="navbar-bar">
        <div className="container navbar-container">
          <Logo onClick={closeMobileMenu} className="nav-logo" />

          {/* Desktop links */}
          <ul className="nav-links">
            {activePages.home && (
              <li>
                <Link to="/" className={navLinkClass(isHome)}>Home</Link>
              </li>
            )}
            {sectionLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={navLinkClass(link.active)}
                  onClick={(e) => handleNavClick(link.to.split('#')[1], e)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Desktop actions */}
          <div className="nav-actions">
            <form className="nav-search" onSubmit={handleSearchSubmit} role="search">
              <Search size={16} aria-hidden="true" />
              <input
                type="text"
                placeholder="Search catalog"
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
              className={`nav-icon-btn${location.pathname === '/cart' ? ' is-active' : ''}${bumpClass}`}
              aria-label={`Cart (${cartCount} items)`}
              title="Cart"
            >
              <span className="nav-icon-wrap" key={cartBump}>
                <ShoppingCart size={19} />
                {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
              </span>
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

            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="nav-cta">
              Book now
              <ArrowUpRight size={14} />
            </a>
          </div>

          {/* Mobile actions: cart + menu */}
          <div className="nav-mobile-actions">
            <Link
              to="/cart"
              className={`nav-icon-btn nav-cart-mobile${location.pathname === '/cart' ? ' is-active' : ''}${bumpClass}`}
              aria-label={`Cart (${cartCount} items)`}
              onClick={closeMobileMenu}
            >
              <span className="nav-icon-wrap" key={cartBump}>
                <ShoppingCart size={20} />
                {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
              </span>
            </Link>

            <button
              type="button"
              className={`nav-menu-btn${mobileMenuOpen ? ' is-open' : ''}`}
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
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

        <form className="drawer-search" onSubmit={handleSearchSubmit} role="search">
          <Search size={17} aria-hidden="true" />
          <input
            type="text"
            placeholder="Search services or products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search services and products"
          />
          <button type="submit" aria-label="Search">
            <ArrowRight size={15} />
          </button>
        </form>

        <ul className="drawer-links">
          {activePages.home && (
            <li>
              <Link to="/" className={isHome ? 'is-active' : ''} onClick={closeMobileMenu}>
                <span className="drawer-link-label"><House size={18} /> Home</span>
              </Link>
            </li>
          )}
          {sectionLinks.map((link) => (
            <li key={link.to}>
              <Link
                to={link.to}
                className={link.active ? 'is-active' : ''}
                onClick={(e) => handleNavClick(link.to.split('#')[1], e)}
              >
                <span className="drawer-link-label">{link.icon} {link.label}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link to="/favorites" className={location.pathname === '/favorites' ? 'is-active' : ''} onClick={closeMobileMenu}>
              <span className="drawer-link-label"><Heart size={18} /> Favorites</span>
              {favorites.length > 0 && <span className="nav-count nav-count--rose">{favorites.length}</span>}
            </Link>
          </li>
          <li>
            <Link to="/cart" className={location.pathname === '/cart' ? 'is-active' : ''} onClick={closeMobileMenu}>
              <span className="drawer-link-label"><ShoppingCart size={18} /> Cart</span>
              {cartCount > 0 && <span className="nav-count">{cartCount}</span>}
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
    </nav>
  );
};

export default Navbar;
