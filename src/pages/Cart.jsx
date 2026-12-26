import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import { Trash2, ShoppingBag, MessageCircle, ArrowLeft, ShieldCheck, Sparkles, PackagePlus, Send, CalendarCheck } from 'lucide-react';
import { FALLBACK_IMAGE, formatPrice, getItemImage, getWhatsAppUrl, hasPrice } from '../lib/item';
import '../styles/Cart.css';

const STEPS = [
  {
    icon: <PackagePlus size={20} />,
    title: 'Pick what you need',
    text: 'Add products to your cart, or simply remember the services you like.',
  },
  {
    icon: <Send size={20} />,
    title: 'Send it on WhatsApp',
    text: 'Your list opens in a ready-made message — one tap and it is on its way.',
  },
  {
    icon: <CalendarCheck size={20} />,
    title: 'We confirm & clean',
    text: 'We reply with availability and price, then show up and make it shine.',
  },
];

const Cart = () => {
  const { cart, removeFromCart, cartTotal, clearCart } = useCart();
  const { settings } = useSettings();

  // Whole-cart checkout message, sent through WhatsApp
  const handleCheckout = () => {
    if (cart.length === 0) return;

    let itemsText = '';
    cart.forEach((item, index) => {
      const priceText = hasPrice(item) ? formatPrice(item.price) : 'Contact us';
      itemsText += `\n${index + 1}. ${item.name}
   Category: ${item.category || 'Service'}
   Price: ${priceText}
   Description: ${item.description}\n`;
    });

    const totalText = cartTotal > 0 ? formatPrice(cartTotal) : 'Contact us / To be confirmed';

    const message = `Hello Allo Cleaning,

I would like to request the following items:
${itemsText}
Total: ${totalText}

Thank you.`;

    window.open(getWhatsAppUrl(settings.whatsapp, message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="cart-page animate-fade-in">
      <div className="container">
        <header className="cart-head">
          <span className="eyebrow">
            <ShoppingBag size={13} />
            Your bag
          </span>
          <h1 className="page-title">
            Your cart
            {cart.length > 0 && (
              <span className="cart-title-count">{cart.length} {cart.length === 1 ? 'item' : 'items'}</span>
            )}
          </h1>
          <p className="page-sub">
            Review what you picked, then send it over on WhatsApp — we confirm the details
            and schedule together.
          </p>
        </header>

        {cart.length > 0 ? (
          <div className="cart-layout">
            {/* Items */}
            <div className="cart-main">
              <ul className="cart-list">
                {cart.map((item) => (
                  <li key={item.id} className="cart-item">
                    <div className="cart-item-media">
                      <img
                        src={getItemImage(item)}
                        alt={item.name}
                        loading="lazy"
                        decoding="async"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }}
                      />
                    </div>

                    <div className="cart-item-info">
                      <span className="cart-item-cat">{item.category || 'Service'}</span>
                      <h3>{item.name}</h3>
                      <p>{item.description}</p>

                      <div className="cart-item-bottom">
                        <span className="cart-item-price">
                          {hasPrice(item) ? formatPrice(item.price) : <em>Quote on request</em>}
                        </span>
                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 size={15} />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="cart-list-actions">
                <Link to="/" className="btn btn-ghost btn-small">
                  <ArrowLeft size={16} />
                  Keep browsing
                </Link>
                <button type="button" className="cart-clear" onClick={clearCart}>
                  <Trash2 size={15} />
                  Clear cart
                </button>
              </div>
            </div>

            {/* Summary */}
            <aside className="cart-summary">
              <div className="cart-summary-head">
                <span className="cart-summary-eyebrow">Order summary</span>
                <h2>
                  {cart.length} {cart.length === 1 ? 'item' : 'items'} ready to book
                </h2>
              </div>

              <div className="cart-summary-rows">
                <div className="cart-summary-row">
                  <span>Items</span>
                  <span>{cart.length}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Visit / delivery</span>
                  <span>Confirmed on WhatsApp</span>
                </div>
                <div className="cart-summary-row is-total">
                  <span>Total</span>
                  <span>{cartTotal > 0 ? formatPrice(cartTotal) : 'On request'}</span>
                </div>
              </div>

              <button type="button" className="btn btn-whatsapp btn-lg btn-block cart-checkout" onClick={handleCheckout}>
                <MessageCircle size={19} />
                Book via WhatsApp
              </button>

              <ul className="cart-perks">
                <li>
                  <ShieldCheck size={16} />
                  No payment online — you pay after we confirm
                </li>
                <li>
                  <Sparkles size={16} />
                  Satisfaction guarantee on every visit
                </li>
              </ul>
            </aside>
          </div>
        ) : (
          <div className="empty-state cart-empty">
            <div className="empty-state-icon">
              <ShoppingBag size={30} />
            </div>
            <h3>Your cart is empty</h3>
            <p>
              Add a few products from the shop, or browse our services and message us on
              WhatsApp for a tailored quote.
            </p>
            <div className="empty-state-actions">
              <Link to="/#products-section" className="btn btn-primary btn-small">
                Browse products
              </Link>
              <Link to="/#services-section" className="btn btn-outline btn-small">
                Explore services
              </Link>
            </div>
          </div>
        )}

        {/* How booking works */}
        <section className="cart-steps" aria-label="How booking works">
          {STEPS.map((step, index) => (
            <div className="cart-step" key={step.title}>
              <div className="cart-step-top">
                <span className="cart-step-icon">{step.icon}</span>
                <span className="cart-step-num">0{index + 1}</span>
              </div>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};

export default Cart;
