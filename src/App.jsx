import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { Sparkles } from 'lucide-react';

const WhatsAppSVG = ({ size = 24, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a5.8 5.8 0 00-.571-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.271 1.263.433 1.694.555.712.202 1.36.173 1.871.105.574-.077 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

// Context Providers
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';

// Public Pages
import Home from './pages/Home';
import Services from './pages/Services';
import ServiceDetail from './pages/ServiceDetail';
import Products from './pages/Products';
import Favorites from './pages/Favorites';
import Cart from './pages/Cart';
import Contact from './pages/Contact';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboardLayout from './pages/admin/AdminDashboardLayout';
import DashboardHome from './pages/admin/DashboardHome';
import ManageServices from './pages/admin/ManageServices';
import ManageProducts from './pages/admin/ManageProducts';
import ManageForms from './pages/admin/ManageForms';
import ManageAdmins from './pages/admin/ManageAdmins';
import ManageSettings from './pages/admin/ManageSettings';
import Profile from './pages/admin/Profile';

// Import CSS
import './styles/global.css';

// Scroll to top helper that handles route changes and hash navigation
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      // Small timeout to allow DOM rendering before scroll
      const timer = setTimeout(() => {
        const element = document.getElementById(hash.substring(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
      return () => clearTimeout(timer);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
};

// Public Layout wrapper containing Navbar and Footer
const PublicLayout = () => {
  const { settings } = useSettings();

  const whatsappHref = settings?.whatsapp
    ? (settings.whatsapp.startsWith('http')
      ? settings.whatsapp
      : `https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`)
    : null;

  return (
    <div className="public-layout">
      <Navbar />
      <div className="main-content">
        <Outlet />
      </div>
      <Footer />

      {/* Floating WhatsApp chat button */}
      {whatsappHref && (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="whatsapp-float"
          aria-label="Chat with us on WhatsApp"
          title="Chat on WhatsApp"
        >
          <WhatsAppSVG size={26} />
          <span>Chat with us</span>
        </a>
      )}
    </div>
  );
};

// Guard to prevent access to standalone routes if they are deactivated in settings
const PageVisibilityGuard = ({ pageKey, children }) => {
  const { settings } = useSettings();
  const activePages = settings?.activePages || { home: true, products: true, services: true, contact: true };

  if (activePages[pageKey] === false) {
    return (
      <div className="container">
        <div className="empty-state" style={{ marginTop: '90px' }}>
          <div className="empty-state-icon">
            <Sparkles size={28} />
          </div>
          <h3>Page Unavailable</h3>
          <p>This page is currently deactivated by the administrator. Explore what else we have for you in the meantime.</p>
          <div className="empty-state-actions">
            <a href="/" className="btn btn-primary btn-small">Back to Home</a>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AdminAuthProvider>
        <SettingsProvider>
          <FavoritesProvider>
            <CartProvider>
              <Routes>
                {/* Public Customer Routes */}
                <Route path="/" element={<PublicLayout />}>
                  <Route index element={
                    <PageVisibilityGuard pageKey="home">
                      <Home />
                    </PageVisibilityGuard>
                  } />
                  <Route path="services" element={
                    <PageVisibilityGuard pageKey="services">
                      <Services />
                    </PageVisibilityGuard>
                  } />
                  <Route path="services/:serviceId" element={
                    <PageVisibilityGuard pageKey="services">
                      <ServiceDetail />
                    </PageVisibilityGuard>
                  } />
                  <Route path="products" element={
                    <PageVisibilityGuard pageKey="products">
                      <Products />
                    </PageVisibilityGuard>
                  } />
                  <Route path="favorites" element={<Favorites />} />
                  <Route path="cart" element={<Cart />} />
                  <Route path="contact" element={
                    <PageVisibilityGuard pageKey="contact">
                      <Contact />
                    </PageVisibilityGuard>
                  } />
                </Route>

                {/* Admin Login (Completely alone, no customer navbar/footer/whatsapp float) */}
                <Route path="/admin" element={<AdminLogin />} />

                {/* Admin Dashboard Protected Routes */}
                <Route path="/admin/dashboard" element={<AdminDashboardLayout />}>
                  <Route index element={<DashboardHome />} />
                  <Route path="services" element={<ManageServices />} />
                  <Route path="products" element={<ManageProducts />} />
                  <Route path="forms" element={<ManageForms />} />
                  <Route path="admins" element={<ManageAdmins />} />
                  <Route path="settings" element={<ManageSettings />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* Fallback route */}
                <Route path="*" element={
                  <div className="container">
                    <div className="empty-state" style={{ marginTop: '90px' }}>
                      <div className="empty-state-icon">
                        <Sparkles size={28} />
                      </div>
                      <h3>404 — Page not found</h3>
                      <p>The page you are looking for does not exist or has been moved.</p>
                      <div className="empty-state-actions">
                        <a href="/" className="btn btn-primary btn-small">Go Home</a>
                      </div>
                    </div>
                  </div>
                } />
              </Routes>
            </CartProvider>
          </FavoritesProvider>
        </SettingsProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}

export default App;
