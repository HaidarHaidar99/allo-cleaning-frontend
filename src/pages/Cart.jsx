import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import {
  Trash2, ShoppingBag, MessageCircle, ArrowLeft, ShieldCheck, Sparkles,
  PackagePlus, Send, CalendarCheck, Minus, Plus, ReceiptText,
} from 'lucide-react';
import {
  FALLBACK_IMAGE, formatPrice, getItemImage, getWhatsAppUrl, hasPrice, isProductItem,
} from '../lib/item';
import '../styles/Cart.css';

const STEPS = [
  {
    icon: <PackagePlus size={20} />,
    title: 'Pick what you need',
    text: 'Add products to your cart and set the quantity you want.',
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
  const { cart, incrementItem, decrementItem, removeFromCart, cartTotal, cartCount, clearCart } = useCart();
  const { settings } = useSettings();

  const lineTotal = (item) => (parseFloat(item.price) || 0) * (item.quantity || 1);

  // Whole-cart checkout message, sent through WhatsApp
  const handleCheckout = () => {
    if (cart.length === 0) return;

    let itemsText = '';
    cart.forEach((item, index) => {
      const qty = item.quantity || 1;
      const priced = hasPrice(item);
      const priceText = priced ? formatPrice(item.price) : 'Contact us';
      const totalText = priced ? formatPrice(lineTotal(item)) : 'Contact us';
      itemsText += `\n${index + 1}. ${item.name}
   Category: ${item.category || 'Service'}
   Quantity: ${qty}
   Unit price: ${priceText}
   Line total: ${totalText}
   Description: ${item.description}\n`;
    });

    const totalText = cartTotal > 0 ? formatPrice(cartTotal) : 'Contact us / To be confirmed';

    const message = `Hello Allo Cleaning,

I would like to request the following items:
${itemsText}
Total (${cartCount} ${cartCount === 1 ? 'item' : 'items'}): ${totalText}

Thank you.`;

    window.open(getWhatsAppUrl(settings.whatsapp, message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="cart-page animate-fade-in">
      <div className="container">
        <header className="cart-head">
          <div className="cart-head-copy">
            <span className="eyebrow">
              <ShoppingBag size={13} />
              Your bag
            </span>
            <h1 className="page-title">
              Shopping cart
              {cartCount > 0 && (
                <span className="cart-title-count">{cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
              )}
            </h1>
            <p className="page-sub">
              Adjust quantities, check your total, then send the whole list over on
              WhatsApp — we confirm the details and schedule together.
            </p>
          </div>

          {cart.length > 0 && (
            <Link to="/#products-section" className="btn btn-outline btn-small cart-continue">
              <ArrowLeft size={16} />
              Continue shopping
            </Link>
          )}
        </header>

        {cart.length > 0 ? (
          <div className="cart-layout">
            {/* Items */}
            <div className="cart-main">
              <ul className="cart-list">
                {cart.map((item) => {
                  const qty = item.quantity || 1;
                  const priced = hasPrice(item);
                  const canStep = isProductItem(item);

                  return (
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
                        <span className="cart-item-unit">
                          {priced ? `${formatPrice(item.price)} each` : 'Quote on request'}
                        </span>
                      </div>

                      <div className="cart-item-controls">
                        {canStep ? (
                          <div className="qty-stepper qty-stepper--lg" role="group" aria-label={`Quantity of ${item.name}`}>
                            <button
                              type="button"
                              className="qty-btn"
                              onClick={() => decrementItem(item.id)}
                              aria-label={qty === 1 ? `Remove ${item.name} from cart` : `Decrease quantity of ${item.name}`}
                              title={qty === 1 ? 'Remove item' : 'Decrease quantity'}
                            >
                              <Minus size={16} strokeWidth={2.6} />
                            </button>
                            <span className="qty-value" key={qty}>{qty}</span>
                            <button
                              type="button"
                              className="qty-btn qty-btn--plus"
                              onClick={() => incrementItem(item.id)}
                              aria-label={`Increase quantity of ${item.name}`}
                              title="Increase quantity"
                            >
                              <Plus size={16} strokeWidth={2.6} />
                            </button>
                          </div>
                        ) : (
                          <span className="cart-qty-static">Qty: {qty}</span>
                        )}

                        <div className="cart-item-total">
                          <small>Line total</small>
                          <strong>{priced ? formatPrice(lineTotal(item)) : 'On request'}</strong>
                        </div>

                        <button
                          type="button"
                          className="cart-remove"
                          onClick={() => removeFromCart(item.id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <Trash2 size={15} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              <div className="cart-list-actions">
                <span className="cart-list-note">
                  <Sparkles size={15} />
                  Quantities can be changed any time before you send the message.
                </span>
                <button type="button" className="cart-clear" onClick={clearCart}>
                  <Trash2 size={15} />
                  Clear cart
                </button>
              </div>
            </div>

            {/* Summary */}
            <aside className="cart-summary">
              <div className="cart-summary-head">
                <span className="cart-summary-eyebrow">
                  <ReceiptText size={13} />
                  Order summary
                </span>
                <h2>
                  {cart.length} {cart.length === 1 ? 'product' : 'products'} · {cartCount} {cartCount === 1 ? 'unit' : 'units'}
                </h2>
              </div>

              <div className="cart-summary-rows">
                <div className="cart-summary-row">
                  <span>Items</span>
                  <span>{cartCount}</span>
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
