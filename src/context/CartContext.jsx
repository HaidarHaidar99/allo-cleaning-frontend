import React, { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { getServices, getProducts } from '../lib/api';

const CartContext = createContext();

const STORAGE_KEY = 'allo_cleaning_cart';

const readStored = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Storage may be unavailable (private mode / quota); the cart still works in memory.
    }
  }, [cart]);

  // Drop items that were removed from the catalog. Uses the shared catalog
  // client, so this costs no extra request when Favorites or the page
  // has already loaded the same lists.
  useEffect(() => {
    let cancelled = false;

    Promise.all([getServices().catch(() => null), getProducts().catch(() => null)])
      .then(([services, products]) => {
        if (cancelled || !Array.isArray(services) || !Array.isArray(products)) return;

        const validIds = new Set([
          ...services.map((item) => item.id),
          ...products.map((item) => item.id),
        ]);

        setCart((prev) => {
          const next = prev.filter((item) => validIds.has(item.id));
          return next.length === prev.length ? prev : next;
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const addToCart = useCallback((item) => {
    setCart((prevCart) => {
      if (prevCart.some((entry) => entry.id === item.id)) {
        return prevCart;
      }
      return [...prevCart, item];
    });
  }, []);

  const removeFromCart = useCallback((itemId) => {
    setCart((prevCart) => prevCart.filter((entry) => entry.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const isInCart = useCallback((itemId) => {
    return cart.some((entry) => entry.id === itemId);
  }, [cart]);

  const cartTotal = useMemo(() => {
    return cart.reduce((total, item) => total + (parseFloat(item.price) || 0), 0);
  }, [cart]);

  const value = useMemo(() => ({
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    isInCart,
    cartTotal,
  }), [cart, addToCart, removeFromCart, clearCart, isInCart, cartTotal]);

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
