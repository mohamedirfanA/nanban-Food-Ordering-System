const PROD_API_BASE = 'https://nanban-backend.onrender.com/api';
const PROD_BACKEND_ORIGIN = 'https://nanban-backend.onrender.com';
const DEV_API_BASE = 'http://localhost:5000/api';
const DEV_BACKEND_ORIGIN = 'http://localhost:5000';

const PRIVATE_LAN_IP_REGEX =
  /^(localhost|127\.0\.0\.1|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}|192\.168\.\d{1,3}\.\d{1,3})$/;

function resolveLanUrl(rawUrl) {
  if (typeof window === 'undefined' || !rawUrl) return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    if (PRIVATE_LAN_IP_REGEX.test(parsed.hostname) && window.location.hostname) {
      parsed.hostname = window.location.hostname;
      return parsed.toString().replace(/\/+$/, '');
    }
  } catch {
    // Keep original value if URL parsing fails
  }
  return rawUrl;
}

export function getApiBaseUrl() {
  const defaultBase = import.meta.env.DEV ? DEV_API_BASE : PROD_API_BASE;
  const configured = import.meta.env.VITE_API_BASE || defaultBase;
  return resolveLanUrl(configured);
}

export function getBackendOrigin() {
  const defaultOrigin = import.meta.env.DEV ? DEV_BACKEND_ORIGIN : PROD_BACKEND_ORIGIN;
  const configured =
    import.meta.env.VITE_API_BASE ||
    import.meta.env.VITE_API_URL ||
    defaultOrigin;
  return resolveLanUrl(configured).replace(/\/api\/?$/, '').replace(/\/+$/, '');
}
