// Minimal GTM dataLayer helper. Safe during prerender (no window) and before gtm.js has loaded:
// the dataLayer array is created on demand and GTM replays queued events when it starts.
type Params = Record<string, string | number | boolean>;

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function track(event: string, params: Params = {}): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
