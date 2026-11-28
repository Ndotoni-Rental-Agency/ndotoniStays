// Public Google Ads identifiers for Ndotoni Stays (802-468-2446).
export const GOOGLE_ADS_ID = 'AW-18513747269';
export const BOOKING_REQUEST_DESTINATION = `${GOOGLE_ADS_ID}/_pv2CPjytMEdEMW6hfxE`;
export const CONTACT_DESTINATION = `${GOOGLE_ADS_ID}/mXZZCJPi9JwdEMW6hfxE`;

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function adsEvent(name: string, parameters: Record<string, unknown>) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  try { window.gtag('event', name, parameters); } catch { /* Analytics must not interrupt booking. */ }
}

/** A saved booking request is a lead, not a paid booking or revenue. */
export function recordBookingRequest(bookingId: string) {
  if (!bookingId || typeof window === 'undefined') return;
  const key = `ads-booking-request:${bookingId}`;
  try { if (sessionStorage.getItem(key)) return; } catch { /* Storage can be disabled. */ }
  adsEvent('conversion', { send_to: BOOKING_REQUEST_DESTINATION, transaction_id: bookingId, value: 0, currency: 'USD' });
  try { sessionStorage.setItem(key, '1'); } catch { /* Measurement must never block booking. */ }
}

export function recordWhatsAppEnquiry() {
  if (typeof window === 'undefined') return;
  try { if (sessionStorage.getItem('ads-whatsapp-enquiry')) return; } catch { /* Optional storage. */ }
  adsEvent('conversion', { send_to: CONTACT_DESTINATION, value: 0, currency: 'USD' });
  try { sessionStorage.setItem('ads-whatsapp-enquiry', '1'); } catch { /* Optional storage. */ }
}
