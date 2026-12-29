import React, { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { getServices, getProducts } from '../lib/api';

const CartContext = createContext();

const STORAGE_KEY = 'allo_cleaning_cart';

// Older carts stored plain items without a quantity — treat those as 1.
const normalizeItems = (items) => {
  if (!Array.isArray(items)) return [];
  return items.map((item) => {
    const qty = Number(item?.quantity);
    return {
      ...item,
      quantity: Number.isInteger(qty) && qty > 0 ? Math.min(qty, 99) : 1,
    };
  });
};

const readStored = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return normalizeItems(saved ? JSON.parse(saved) : []);
  } catch {
    return [];
  }
};

const clampQty = (value) => Math.min(Math.max(1, value), 99);

const quantityOf = (item) => (Number.isInteger(item?.quantity) && item.quantity > 0 ? item.quantity : 1);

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

  // Adds an item, or increases its quantity when it is already in the cart.
  const addToCart = useCallback((item, quantity = 1) => {
    const amount = clampQty(Number.parseInt(quantity, 10) || 1);

    setCart((prevCart) => {
      const existing = prevCart.find((entry) => entry.id === item.id);
      if (existing) {
        return prevCart.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: clampQty(quantityOf(entry) + amount) }
            : entry
        );
      }
      return [...prevCart, { ...item, quantity: amount }];
    });
  }, []);

  const incrementItem = useCallback((itemId) => {
    setCart((prevCart) =>
      prevCart.map((entry) =>
        entry.id === itemId
          ? { ...entry, quantity: clampQty(quantityOf(entry) + 1) }
          : entry
      )
    );
  }, []);

  // Decrementing the last unit removes the item from the cart.
  const decrementItem = useCallback((itemId) => {
    setCart((prevCart) =>
      prevCart.flatMap((entry) => {
        if (entry.id !== itemId) return [entry];
        const nextQty = quantityOf(entry) - 1;
        return nextQty >= 1 ? [{ ...entry, quantity: nextQty }] : [];
      })
    );
  }, []);

  const removeFromCart = useCallback((itemId) => {
    setCart((prevCart) => prevCart.filter((entry) => entry.id !== itemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  // Returns 0 for items that are not in the cart.
  const getQuantity = useCallback(
    (itemId) => {
      const entry = cart.find((cartItem) => cartItem.id === itemId);
      return entry ? quantityOf(entry) : 0;
    },
    [cart]
  );

  const isInCart = useCallback(
    (itemId) => cart.some((entry) => entry.id === itemId),
    [cart]
  );

  // Total number of units (used for the navbar badge)
  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + quantityOf(item), 0),
    [cart]
  );

  const cartTotal = useMemo(
    () => cart.reduce((total, item) => total + (parseFloat(item.price) || 0) * quantityOf(item), 0),
    [cart]
  );

  const value = useMemo(() => ({
    cart,
    addToCart,
    incrementItem,
    decrementItem,
    removeFromCart,
    clearCart,
    isInCart,
    getQuantity,
    cartCount,
    cartTotal,
  }), [cart, addToCart, incrementItem, decrementItem, removeFromCart, clearCart, isInCart, getQuantity, cartCount, cartTotal]);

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
