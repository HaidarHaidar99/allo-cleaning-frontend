import React, { createContext, useState, useEffect, useContext, useCallback, useMemo } from 'react';
import { API_BASE_URL } from '../config';
import { getSettings, primeCache, url } from '../lib/api';

const SettingsContext = createContext();

const defaultSettings = {
  whatsapp: '15550192834',
  email: 'info@allocleaning.com',
  phone: '+1 (555) 019-2834',
  address: '123 Sparkle Way, Clean City',
  instagram: 'https://instagram.com/allocleaning',
  facebook: 'https://facebook.com/allocleaning',
  heroImageBase64: '',
  heroImage2: '',
  heroImage3: '',
  heroMode: 'single',
  offers: [],
  heroTag: 'Sparkling Clean, Guaranteed',
  heroTitle: 'Professional Cleaning Services for Home & Office',
  heroDescription: 'Experience the joy of a spotless environment. We deliver top-tier, reliable, and eco-friendly cleaning services tailored to your exact needs.',
  stat1Number: '5,000+',
  stat1Label: 'Happy Customers',
  stat2Number: '12,000+',
  stat2Label: 'Completed Jobs',
  stat3Number: '150+',
  stat3Label: 'Vetted Cleaners',
  stat4Number: '100%',
  stat4Label: 'Satisfaction Rate',
  contactTitle: 'Contact Our Support Team',
  contactDescription: 'Have questions about our packages or need a custom cleanup quote? Leave us a message below, and our team will reach out shortly!',
  activePages: {
    home: true,
    products: true,
    services: true,
    contact: true,
  },
};

export const SettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  const fetchSettings = useCallback(async ({ force = false } = {}) => {
    try {
      // Shares the in-memory request cache, so React StrictMode's double
      // mount (and any other consumer) does not refetch settings.
      const data = await getSettings({ force });
      if (data && typeof data === 'object') {
        setSettings((prev) => ({ ...prev, ...data }));
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const refreshSettings = useCallback(() => {
    fetchSettings({ force: true });
  }, [fetchSettings]);

  const updateGlobalSettings = useCallback(async (formData, token) => {
    try {
      const response = await fetch(url.settings, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text();
        return {
          success: false,
          error: `Server error (status ${response.status}): ${text.substring(0, 80)}... Please check if backend API server is running.`
        };
      }

      const data = await response.json();

      if (!response.ok) {
        return { success: false, error: data.message || 'Failed to update settings.' };
      }

      if (data.settings) {
        setSettings(data.settings);
        primeCache(url.settings, data.settings);
      } else {
        // Make sure the next read reflects the saved document.
        await fetchSettings({ force: true });
      }
      return { success: true };
    } catch (error) {
      console.error('Error updating settings:', error);
      return { success: false, error: `Connection failed: ${error.message}. Please check if backend API server is running on port ${API_BASE_URL}.` };
    }
  }, [fetchSettings]);

  const value = useMemo(() => ({
    settings,
    loading,
    refreshSettings,
    updateGlobalSettings
  }), [settings, loading, refreshSettings, updateGlobalSettings]);

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
