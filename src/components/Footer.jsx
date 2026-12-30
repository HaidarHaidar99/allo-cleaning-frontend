import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, ArrowUpRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import Logo from './Logo';
import { getWhatsAppUrl } from '../lib/item';
import '../styles/Footer.css';

const FacebookIcon = ({ size = 20, ...props }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const InstagramIcon = ({ size = 20, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm3.98-10.181a1.44 1.44 0 11-2.88 0 1.44 1.44 0 012.88 0z" />
  </svg>
);

const WhatsAppIcon = ({ size = 20, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a5.8 5.8 0 00-.571-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.271 1.263.433 1.694.555.712.202 1.36.173 1.871.105.574-.077 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { settings } = useSettings();
  const activePages = settings?.activePages || { home: true, products: true, services: true, contact: true };

  const socials = [
    settings.instagram && { href: settings.instagram, label: 'Instagram', icon: <InstagramIcon /> },
    settings.whatsapp && { href: getWhatsAppUrl(settings.whatsapp, 'Hello Allo Cleaning!'), label: 'WhatsApp', icon: <WhatsAppIcon /> },
    settings.facebook && { href: settings.facebook, label: 'Facebook', icon: <FacebookIcon /> },
    settings.email && { href: `mailto:${settings.email}`, label: 'Email', icon: <Mail size={19} /> },
  ].filter(Boolean);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-card">
          <div className="footer-glow" aria-hidden="true" />

          <div className="footer-top">
            <div className="footer-brand">
              <Logo light />
              <p className="footer-desc">
                Premium residential and commercial cleaning. Spotless, sanitized, and fresh
                environments for your home and office — booked in seconds on WhatsApp.
              </p>

              {socials.length > 0 && (
                <div className="footer-socials">
                  {socials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="social-btn"
                      aria-label={social.label}
                      title={social.label}
                    >
                      {social.icon}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="footer-col">
              <h3>Explore</h3>
              <ul>
                {activePages.home && <li><Link to="/">Home</Link></li>}
                {activePages.services && <li><Link to="/#services-section">Services</Link></li>}
                {activePages.products && <li><Link to="/#products-section">Products</Link></li>}
                {activePages.contact && <li><Link to="/#contact-section">Contact</Link></li>}
              </ul>
            </div>

            <div className="footer-col">
              <h3>Your space</h3>
              <ul>
                <li><Link to="/favorites">Favorites</Link></li>
                <li><Link to="/cart">Cart &amp; bookings</Link></li>
                <li><Link to="/services">All services</Link></li>
                <li><Link to="/products">All products</Link></li>
                <li><Link to="/contact">Get a quote</Link></li>
              </ul>
            </div>

            <div className="footer-col footer-contact">
              <h3>Get in touch</h3>
              <ul>
                {settings.phone && (
                  <li>
                    <span className="footer-contact-icon"><Phone size={16} /></span>
                    <a href={`tel:${String(settings.phone).replace(/[^\d+]/g, '')}`}>{settings.phone}</a>
                  </li>
                )}
                {settings.email && (
                  <li>
                    <span className="footer-contact-icon"><Mail size={16} /></span>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </li>
                )}
                {settings.address && (
                  <li>
                    <span className="footer-contact-icon"><MapPin size={16} /></span>
                    <span>{settings.address}</span>
                  </li>
                )}
              </ul>
              {settings.whatsapp && (
                <a
                  href={getWhatsAppUrl(settings.whatsapp, 'Hello Allo Cleaning!')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-cta"
                >
                  Book a cleaning
                  <ArrowUpRight size={15} />
                </a>
              )}
            </div>
          </div>

          <div className="footer-bottom">
            <p>&copy; {currentYear} Allo Cleaning. All rights reserved.</p>
            <p className="footer-tagline">Clean spaces. Clear minds.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
