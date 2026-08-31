/**
 * Zentor Marketplace Telemetry & Visitor Tracking Client
 * Tracks page visits, product clicks, category views, cart events, and WhatsApp conversions.
 * Dispatches events to /api/analytics/track and triggers automated digest alerts to admin email.
 */

// Helper to determine device type
function getDeviceType(): 'Mobile' | 'Tablet' | 'Desktop' {
  if (typeof window === 'undefined') return 'Desktop';
  const ua = navigator.userAgent;
  if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
    return 'Tablet';
  }
  if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
    return 'Mobile';
  }
  return 'Desktop';
}

export function sendTelemetryEvent(
  type: 'page_view' | 'product_click' | 'category_click' | 'cart_action' | 'checkout_start' | 'whatsapp_click' | 'search_query',
  data: any = {},
  userCity: string = 'Pakistan'
) {
  try {
    const payload = {
      type,
      data,
      userCity,
      device: getDeviceType(),
      timestamp: new Date().toISOString(),
      url: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : ''
    };

    // Use fetch with keepalive or standard POST
    fetch('/api/analytics/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true
    }).catch(() => {
      // Silently catch network errors in background
    });
  } catch (err) {
    // Non-blocking telemetry
  }
}

export const telemetry = {
  pageView: (pageName: string, userCity?: string) => {
    sendTelemetryEvent('page_view', { page: pageName }, userCity);
  },
  productClick: (product: { id: string; name: string; category?: string; price?: number }, source: string = 'catalog', userCity?: string) => {
    sendTelemetryEvent('product_click', { productId: product.id, name: product.name, category: product.category, price: product.price, source }, userCity);
  },
  categoryClick: (categoryName: string, userCity?: string) => {
    sendTelemetryEvent('category_click', { categoryName }, userCity);
  },
  cartAction: (action: 'add' | 'remove', product: { id: string; name: string; price?: number }, quantity: number = 1, userCity?: string) => {
    sendTelemetryEvent('cart_action', { action, productId: product.id, name: product.name, price: product.price, quantity }, userCity);
  },
  checkoutStart: (totalAmount: number, itemsCount: number, userCity?: string) => {
    sendTelemetryEvent('checkout_start', { totalAmount, itemsCount }, userCity);
  },
  whatsAppClick: (source: string, extraNote?: string, userCity?: string) => {
    sendTelemetryEvent('whatsapp_click', { source, note: extraNote }, userCity);
  },
  search: (query: string, resultsCount: number = 0, userCity?: string) => {
    if (!query || query.trim().length === 0) return;
    sendTelemetryEvent('search_query', { query: query.trim(), resultsCount }, userCity);
  }
};
