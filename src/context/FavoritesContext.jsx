import React, { createContext, useState, useEffect, useContext, useMemo, useCallback } from 'react';
import { getServices, getProducts } from '../lib/api';

const FavoritesContext = createContext();

const STORAGE_KEY = 'allo_cleaning_favorites';

const readStored = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const FavoritesProvider = ({ children }) => {
  const [favorites, setFavorites] = useState(readStored);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Storage may be unavailable (private mode / quota); favorites still work in memory.
    }
  }, [favorites]);

  // Remove saved items that no longer exist in the catalog. Shares the
  // in-memory catalog cache with CartProvider and the page components, so
  // this does not trigger another full download.
  useEffect(() => {
    let cancelled = false;

    Promise.all([getServices().catch(() => null), getProducts().catch(() => null)])
      .then(([services, products]) => {
        if (cancelled || !Array.isArray(services) || !Array.isArray(products)) return;

        const validIds = new Set([
          ...services.map((item) => item.id),
          ...products.map((item) => item.id),
        ]);

        setFavorites((prev) => {
          const next = prev.filter((item) => validIds.has(item.id));
          return next.length === prev.length ? prev : next;
        });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const addToFavorites = useCallback((item) => {
    setFavorites((prev) => {
      if (prev.some((entry) => entry.id === item.id)) {
        return prev;
      }
      return [...prev, item];
    });
  }, []);

  const removeFromFavorites = useCallback((itemId) => {
    setFavorites((prev) => prev.filter((entry) => entry.id !== itemId));
  }, []);

  const toggleFavorite = useCallback((item) => {
    setFavorites((prev) => {
      if (prev.some((entry) => entry.id === item.id)) {
        return prev.filter((entry) => entry.id !== item.id);
      }
      return [...prev, item];
    });
  }, []);

  const isFavorite = useCallback((itemId) => {
    return favorites.some((entry) => entry.id === itemId);
  }, [favorites]);

  const value = useMemo(() => ({
    favorites,
    addToFavorites,
    removeFromFavorites,
    toggleFavorite,
    isFavorite,
  }), [favorites, addToFavorites, removeFromFavorites, toggleFavorite, isFavorite]);

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};
