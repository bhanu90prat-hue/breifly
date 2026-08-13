import { GA4_ID, CONSENT_KEY, CONSENT_VERSION } from "./config.js";

const READY = "briefly:consent-ready";

export function getConsent() {
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setConsent(preferences) {
  const value = { version: CONSENT_VERSION, ...preferences };
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify(value));
  } catch {
    // storage unavailable; keep consent for this session only
  }
  window.dispatchEvent(new Event(READY));
  return value;
}

function loadGtag() {
  if (typeof window === "undefined" || window.gtag || !GA4_ID) return;
  const first = document.getElementsByTagName("script")[0];
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  first?.parentNode?.insertBefore(s, first);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID, { anonymize_ip: true });
}

export function initAnalytics() {
  if (getConsent()?.analytics) loadGtag();
}

export function track(eventName, params) {
  if (typeof window === "undefined" || !window.gtag) return;
  if (!getConsent()?.analytics) return;
  window.gtag("event", eventName, params);
}
