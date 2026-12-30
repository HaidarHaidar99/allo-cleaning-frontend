import { ASSET_BASE_URL } from '../config';

export const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=900&auto=format&fit=crop';

// Resolves an item's image whether it is stored as Base64, a legacy relative
// upload path, or an external URL.
export function getItemImage(item) {
  if (item?.imageBase64) return item.imageBase64;
  if (item?.imageUrl) {
    return item.imageUrl.startsWith('http') || item.imageUrl.startsWith('data:')
      ? item.imageUrl
      : `${ASSET_BASE_URL}${item.imageUrl}`;
  }
  return FALLBACK_IMAGE;
}

// True when a hero media source points to a video file instead of an image.
export function isVideoSource(src) {
  if (typeof src !== 'string') return false;
  return src.startsWith('data:video/') || /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i.test(src);
}

export function hasPrice(item) {
  const value = parseFloat(item?.price);
  return Number.isFinite(value) && value > 0;
}

export function formatPrice(value) {
  return `$${parseFloat(value).toFixed(2)}`;
}

// Products always carry a category; services do not. Older favorites in
// localStorage therefore still resolve to the right card type.
export function isProductItem(item) {
  return Boolean(item) && (item.category !== undefined || 'price' in item);
}

export function getWhatsAppUrl(rawWhatsApp, message) {
  const raw = rawWhatsApp || '1234567890';
  const encoded = encodeURIComponent(message);

  if (raw.startsWith('http')) {
    return raw.includes('?') ? `${raw}&text=${encoded}` : `${raw}?text=${encoded}`;
  }
  return `https://wa.me/${raw.replace(/\D/g, '')}?text=${encoded}`;
}

export function openWhatsApp(rawWhatsApp, message) {
  window.open(getWhatsAppUrl(rawWhatsApp, message), '_blank', 'noopener,noreferrer');
}
